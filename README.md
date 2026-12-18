# AI Resume-to-Job Matcher

Full-stack web application that evaluates how well a resume matches a job description using a Python ML inference backend (`lgbm-minilm-v1.0`), highlights matched and missing skills, generates copyable resume bullet rewrite suggestions, and stores past analyses for review and tracking.

**Live Demo:** https://ai-resume-matcher-navy.vercel.app

## Features

- **Resume-to-Job Matching (`/matcher`):** Computes an Overall Match Score (0–100) with a fit label (e.g., *Potential Fit*), Model Confidence (%), and Semantic Similarity (%).
- **Skill Coverage Summary:** Extracts and separates matched skills from missing skills based on the target job description.
- **AI Resume Bullet Rewrite Suggestions:** Provides actionable, copyable rewrite suggestions tailored to missing skills and role requirements.
- **Prediction Feedback:** Allows users to rate whether each prediction was accurate (*Yes, Accurate* / *Not Accurate*).
- **Analysis History (`/history`):** Saves match records to MongoDB with search (by job title, company, skill, or fit label), view, and delete options.
- **Dashboard, Applications & Profile:** Unified navigation for managing user accounts, tracking applications, and revisiting saved analyses.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Web App / Frontend** | Next.js (deployed on Vercel) |
| **Database** | MongoDB |
| **ML Inference Service** | Python, FastAPI, Uvicorn (`lgbm-minilm-v1.0` — LightGBM + MiniLM embeddings) |
| **AI Suggestions** | Configurable LLM API via `AI_API_KEY` and `AI_MODEL` |
| **Containerization** | Docker (`ml-service/Dockerfile`) |

## Project Structure

```text
ai-resume-matcher/
├── ml-service/
│   ├── models/            # Trained ML model artifacts
│   ├── app.py             # FastAPI inference server
│   ├── Dockerfile         # Container config for backend deployment
│   └── requirements.txt   # Python dependencies
├── notebook/              # Model training and experimentation notebooks
└── web-app/               # Next.js frontend and API routes
```

## Environment Variables (Web App / Vercel)

Configure these variables in your Vercel project settings (avoid committing real secrets to GitHub):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string for users, history, and applications |
| `JWT_SECRET` | Secret key used for authentication tokens |
| `ML_API_URL` | Base URL of the running FastAPI ML service (without trailing `/` or `/health`) |
| `AI_API_KEY` | API key for resume bullet rewrite suggestions |
| `AI_MODEL` | Model name used for AI-generated suggestions |

## Running the ML Service Locally

```bash
git clone [https://github.com/naveedeman54-create/ai-resume-matcher.git](https://github.com/naveedeman54-create/ai-resume-matcher.git)
cd ai-resume-matcher/ml-service
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

Verify the service health endpoint:

```text
GET [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
```

Expected response:

```json
{"status":"ok","model":"lgbm-minilm-v1.0"}
```

## Deployment Notes

- **Frontend (`web-app/`):** Hosted on Vercel and auto-deployed from the `main` branch.
- **ML Backend (`ml-service/`):** Can be deployed as a Docker container using `ml-service/Dockerfile` or run temporarily via Google Colab + a public HTTPS tunnel (such as `cloudflared`) for live demos.
- **Updating the Backend URL:** Whenever `ML_API_URL` changes (for example, after restarting a temporary tunnel session), update `ML_API_URL` in Vercel → **Settings → Environment Variables** and trigger a **Redeploy**.
