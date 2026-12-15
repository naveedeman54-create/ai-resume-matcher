from __future__ import annotations

import logging
import os
import re
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Literal

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sentence_transformers import SentenceTransformer

# ---------------------------------------------------------------------------
# Configuration & Constants
# ---------------------------------------------------------------------------
MODEL_VERSION = "lgbm-minilm-v1.0"
EMBEDDER_NAME = "sentence-transformers/all-MiniLM-L6-v2"
BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "model.joblib"
TFIDF_PATH = MODELS_DIR / "tfidf.joblib"

INV_LABEL_MAP: dict[int, Literal["No Fit", "Potential Fit", "Good Fit"]] = {
    0: "No Fit",
    1: "Potential Fit",
    2: "Good Fit",
}

SKILLS_DB: list[str] = [
    "python", "java", "c++", "c#", "javascript", "typescript", "sql", "r", "verilog",
    "html", "css", "react", "next.js", "node.js", "express", "fastapi", "django", "flask",
    "mongodb", "postgresql", "mysql", "firebase", "redis", "prisma", "mongoose",
    "aws", "azure", "gcp", "docker", "kubernetes", "git", "github", "linux", "vercel",
    "machine learning", "deep learning", "nlp", "computer vision", "pytorch", "tensorflow",
    "scikit-learn", "lightgbm", "pandas", "numpy", "opencv", "hugging face", "langchain",
    "robotics", "ros", "ros 2", "arduino", "esp32", "fpga", "matlab", "embedded systems",
    "rest api", "graphql", "tailwind", "figma", "agile", "scrum", "ci/cd", "testing",
    "data analysis", "power bi", "tableau", "excel", "communication", "leadership",
]

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("ml-service")

# Loaded ML artifacts populated during FastAPI lifespan startup
loaded_model: Any = None
loaded_tfidf: Any = None
embedder: SentenceTransformer | None = None


# ---------------------------------------------------------------------------
# Exact Preprocessing & Feature Engineering Logic (from Training Notebook)
# ---------------------------------------------------------------------------
def clean_text(text: Any) -> str:
    if not isinstance(text, str):
        return ""
    return re.sub(r"\s+", " ", text.lower()).strip()


def extract_skills(text: str) -> set[str]:
    found: set[str] = set()
    for skill in SKILLS_DB:
        pattern = r"(?<!\w)" + re.escape(skill) + r"(?!\w)"
        if re.search(pattern, text):
            found.add(skill)
    return found


def compute_skill_metrics(resume_text: str, jd_text: str) -> tuple[float, int, int, float]:
    res_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)
    matched = res_skills.intersection(jd_skills)
    overlap_ratio = len(matched) / len(jd_skills) if len(jd_skills) > 0 else 0.0
    len_ratio = min(len(resume_text.split()) / max(len(jd_text.split()), 1), 5.0)
    return overlap_ratio, len(matched), len(jd_skills), len_ratio


def cosine_sim(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    denom = (np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1)) + 1e-8
    return np.sum(a * b, axis=1) / denom


def predict_match(resume_text: str, jd_text: str) -> dict[str, Any]:
    if loaded_model is None or loaded_tfidf is None or embedder is None:
        raise RuntimeError("Inference models are not loaded.")

    res_clean = clean_text(resume_text)
    jd_clean = clean_text(jd_text)

    # Semantic similarity
    res_e = embedder.encode([res_clean], normalize_embeddings=True)
    jd_e = embedder.encode([jd_clean], normalize_embeddings=True)
    sem = float(cosine_sim(res_e, jd_e)[0])

    # TF-IDF similarity
    res_v = loaded_tfidf.transform([res_clean])
    jd_v = loaded_tfidf.transform([jd_clean])
    tf = float(res_v.multiply(jd_v).sum())

    # Skill overlap & missing skills
    res_skills = extract_skills(res_clean)
    jd_skills = extract_skills(jd_clean)
    matched = sorted(res_skills.intersection(jd_skills))
    missing = sorted(jd_skills.difference(res_skills))
    overlap, m_count, jd_count, l_ratio = compute_skill_metrics(res_clean, jd_clean)

    X_sample = np.array([[sem, tf, overlap, m_count, jd_count, l_ratio]])
    probs = loaded_model.predict_proba(X_sample)[0]
    pred_idx = int(np.argmax(probs))

    # Convert probabilities into a 0-100 match score
    match_score = int(round(probs[1] * 55 + probs[2] * 100))

    return {
        "matchScore": match_score,
        "fitLabel": INV_LABEL_MAP[pred_idx],
        "confidence": round(float(probs[pred_idx]), 4),
        "semanticSimilarity": round(sem, 4),
        "matchedSkills": matched,
        "missingSkills": missing,
        "modelVersion": MODEL_VERSION,
    }


# ---------------------------------------------------------------------------
# FastAPI Lifespan & App Initialization
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(_app: FastAPI):
    global loaded_model, loaded_tfidf, embedder

    if not MODEL_PATH.is_file():
        raise FileNotFoundError(f"Trained model not found at {MODEL_PATH}")
    if not TFIDF_PATH.is_file():
        raise FileNotFoundError(f"TF-IDF vectorizer not found at {TFIDF_PATH}")

    logger.info("Loading LightGBM model from %s", MODEL_PATH)
    loaded_model = joblib.load(MODEL_PATH)

    logger.info("Loading TF-IDF vectorizer from %s", TFIDF_PATH)
    loaded_tfidf = joblib.load(TFIDF_PATH)

    logger.info("Loading SentenceTransformer model: %s", EMBEDDER_NAME)
    embedder = SentenceTransformer(EMBEDDER_NAME)

    logger.info("ML inference service ready (model=%s)", MODEL_VERSION)
    yield

    loaded_model = None
    loaded_tfidf = None
    embedder = None


app = FastAPI(
    title="AI Resume-to-Job Matcher ML Service",
    description="FastAPI inference service for resume-to-job-description fit scoring.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS middleware
cors_origins_env = os.getenv("CORS_ORIGINS", "*").strip()
allowed_origins = (
    ["*"]
    if cors_origins_env == "*"
    else [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allowed_origins != ["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class HealthResponse(BaseModel):
    status: str = Field(..., examples=["ok"])
    model: str = Field(..., examples=[MODEL_VERSION])


class PredictRequest(BaseModel):
    resumeText: str = Field(..., min_length=1, description="Candidate resume text")
    jobDescriptionText: str = Field(..., min_length=1, description="Job description text")

    @field_validator("resumeText", "jobDescriptionText")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Field must not be empty or whitespace only.")
        return value


class PredictResponse(BaseModel):
    matchScore: int = Field(..., ge=0, le=100)
    fitLabel: Literal["No Fit", "Potential Fit", "Good Fit"]
    confidence: float = Field(..., ge=0.0, le=1.0)
    semanticSimilarity: float
    matchedSkills: list[str]
    missingSkills: list[str]
    modelVersion: str


# ---------------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------------
@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    if loaded_model is None or loaded_tfidf is None or embedder is None:
        raise HTTPException(status_code=503, detail="Models are not loaded yet.")
    return HealthResponse(status="ok", model=MODEL_VERSION)


@app.post("/predict", response_model=PredictResponse, tags=["Inference"])
def predict(payload: PredictRequest) -> PredictResponse:
    if loaded_model is None or loaded_tfidf is None or embedder is None:
        raise HTTPException(status_code=503, detail="Models are not loaded yet.")
    try:
        result = predict_match(payload.resumeText, payload.jobDescriptionText)
        return PredictResponse(**result)
    except Exception as exc:
        logger.exception("Prediction failed")
        raise HTTPException(status_code=500, detail=f"Inference error: {exc}") from exc


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "7860"))
    uvicorn.run("app:app", host="0.0.0.0", port=port)
