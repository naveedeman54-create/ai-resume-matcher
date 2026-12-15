import {
  mlPredictionSchema,
  rewriteSuggestionsSchema,
} from "@/lib/validators";
import {
  REWRITE_SYSTEM_PROMPT,
  buildRewriteUserPrompt,
} from "@/lib/prompts";

const ML_TIMEOUT_MS = 30000;
const GEMINI_TIMEOUT_MS = 15000;

function buildFallbackRewrites({ jobTitle, missingSkills = [] }) {
  const role = jobTitle || "the target role";

  if (missingSkills.length >= 3) {
    return [
      `Built and deployed hands-on projects using ${missingSkills[0]} and ${missingSkills[1]} to directly align technical experience with ${role} requirements.`,
      `Integrated ${missingSkills[2]} into existing workflows, documenting architecture decisions and measurable improvements in reliability and performance.`,
      `Quantified project outcomes across technical deliverables—highlighting latency, accuracy, or efficiency gains relevant to ${role}.`,
    ];
  }

  if (missingSkills.length > 0) {
    const skillsList = missingSkills.join(" and ");
    return [
      `Highlighted practical experience with ${skillsList} by detailing concrete implementation steps and measurable project outcomes for ${role}.`,
      `Reframed existing technical bullets to mirror key terminology from the job description while emphasizing end-to-end ownership and problem solving.`,
      `Added clear metrics (e.g., performance gains, user impact, or delivery speed) to core project bullets to strengthen ATS and recruiter readability.`,
    ];
  }

  return [
    `Quantified the impact of your top technical projects for ${role} using concrete metrics such as latency reduction, model accuracy, or throughput improvements.`,
    `Aligned resume summary and bullet phrasing with the primary keywords and responsibilities emphasized in the target job description.`,
    `Highlighted end-to-end engineering ownership—from design and implementation to testing and deployment—in your most relevant experience bullets.`,
  ];
}

function extractJsonString(rawText) {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

/**
 * Function 1: Call the FastAPI LightGBM + MiniLM inference service.
 */
export async function predictWithML({ resumeText, jobDescriptionText }) {
  const baseUrl = process.env.ML_API_URL?.trim();
  if (!baseUrl) {
    throw new Error(
      "ML_API_URL is not configured. Please set it in .env.local."
    );
  }

  const endpoint = `${baseUrl.replace(/\/+$/, "")}/predict`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ML_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resumeText,
        jobDescriptionText,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(
        `ML service returned HTTP ${response.status}: ${errorText || response.statusText}`
      );
    }

    const data = await response.json();
    const parsed = mlPredictionSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(
        `ML service returned an unexpected payload: ${parsed.error.issues[0]?.message || "invalid schema"}`
      );
    }

    return parsed.data;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("ML inference service timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Function 2: Call Gemini API to generate 3 tailored resume bullet-point rewrites.
 * Validates the JSON output with Zod and always returns a safe fallback array on failure.
 */
export async function generateRewrites({
  jobTitle,
  resumeText,
  jobDescriptionText,
  matchedSkills = [],
  missingSkills = [],
}) {
  const fallback = buildFallbackRewrites({ jobTitle, missingSkills });
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim() || "gemini-2.0-flash";

  if (!apiKey) {
    console.warn("AI_API_KEY is not set; using fallback rewrite suggestions.");
    return fallback;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: REWRITE_SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: buildRewriteUserPrompt({
                  jobTitle,
                  resumeText,
                  jobDescriptionText,
                  matchedSkills,
                  missingSkills,
                }),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(
        `Gemini API returned HTTP ${response.status}; using fallback rewrite suggestions.`
      );
      return fallback;
    }

    const data = await response.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || "")
        .join("") || "";

    if (!rawText) {
      console.warn(
        "Gemini API returned empty content; using fallback rewrite suggestions."
      );
      return fallback;
    }

    const jsonString = extractJsonString(rawText);
    const parsedJson = JSON.parse(jsonString);
    const validated = rewriteSuggestionsSchema.safeParse(parsedJson);

    if (!validated.success) {
      console.warn(
        "Gemini rewrite JSON failed Zod validation; using fallback rewrite suggestions."
      );
      return fallback;
    }

    return validated.data.rewriteSuggestions;
  } catch (error) {
    console.warn(
      "generateRewrites failed or timed out; using fallback rewrite suggestions:",
      error?.message || error
    );
    return fallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
