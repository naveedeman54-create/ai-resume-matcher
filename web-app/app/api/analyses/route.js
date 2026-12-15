import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { predictWithML, generateRewrites } from "@/lib/ai";
import {
  createAnalysisSchema,
  formatZodError,
  mlPredictionSchema,
  rewriteSuggestionsSchema,
} from "@/lib/validators";
import Analysis from "@/models/Analysis";

const DAILY_ANALYSIS_LIMIT = 20;

function cleanInputText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getStartOfUtcDay() {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
}

/**
 * POST /api/analyses
 * 7-step AI pipeline:
 * 1. Check auth (401)
 * 2. Validate input with Zod (min 50 chars, 400)
 * 3. Enforce per-user daily limit of 20 analyses/day (429)
 * 4. Clean/trim text
 * 5. Call predictWithML + generateRewrites
 * 6. Verify output with Zod
 * 7. Save to MongoDB Analysis collection and return 201
 */
export async function POST(request) {
  try {
    // Step 1: Check authentication
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Step 2: Parse & validate input with Zod
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsedInput = createAnalysisSchema.safeParse(body);
    if (!parsedInput.success) {
      return NextResponse.json(formatZodError(parsedInput.error), {
        status: 400,
      });
    }

    await connectDB();

    // Step 3: Enforce per-user daily limit (20 analyses/day)
    const startOfDay = getStartOfUtcDay();
    const todayCount = await Analysis.countDocuments({
      userId: user.id,
      createdAt: { $gte: startOfDay },
    });

    if (todayCount >= DAILY_ANALYSIS_LIMIT) {
      return NextResponse.json(
        {
          error: `Daily limit reached (${DAILY_ANALYSIS_LIMIT} analyses per day). Please try again tomorrow.`,
        },
        { status: 429 }
      );
    }

    // Step 4: Clean and trim text
    const jobTitle = parsedInput.data.jobTitle.trim();
    const company = parsedInput.data.company.trim();
    const cleanedResume = cleanInputText(parsedInput.data.resumeText);
    const cleanedJD = cleanInputText(parsedInput.data.jobDescriptionText);

    // Step 5: Call ML inference service + Gemini rewrite generator
    const mlResult = await predictWithML({
      resumeText: cleanedResume,
      jobDescriptionText: cleanedJD,
    });

    const rewriteSuggestions = await generateRewrites({
      jobTitle,
      resumeText: cleanedResume,
      jobDescriptionText: cleanedJD,
      matchedSkills: mlResult.matchedSkills,
      missingSkills: mlResult.missingSkills,
    });

    // Step 6: Verify AI outputs before persistence
    const verifiedML = mlPredictionSchema.safeParse(mlResult);
    const verifiedRewrites = rewriteSuggestionsSchema.safeParse({
      rewriteSuggestions,
    });

    if (!verifiedML.success || !verifiedRewrites.success) {
      return NextResponse.json(
        { error: "AI inference produced an invalid response format." },
        { status: 502 }
      );
    }

    // Step 7: Save to MongoDB Analysis collection and return 201
    const analysis = await Analysis.create({
      userId: user.id,
      jobTitle,
      company,
      resumeText: cleanedResume,
      jobDescriptionText: cleanedJD,
      matchScore: verifiedML.data.matchScore,
      fitLabel: verifiedML.data.fitLabel,
      confidence: verifiedML.data.confidence,
      semanticSimilarity: verifiedML.data.semanticSimilarity,
      matchedSkills: verifiedML.data.matchedSkills,
      missingSkills: verifiedML.data.missingSkills,
      rewriteSuggestions: verifiedRewrites.data.rewriteSuggestions,
      modelVersion: verifiedML.data.modelVersion,
      feedback: { wasHelpful: null },
    });

    return NextResponse.json({ analysis }, { status: 201 });
  } catch (error) {
    console.error("POST /api/analyses error:", error);
    const isUpstreamError =
      error?.message?.includes("ML service") ||
      error?.message?.includes("ML_API_URL") ||
      error?.message?.includes("timed out");

    return NextResponse.json(
      {
        error: isUpstreamError
          ? error.message
          : "Failed to run resume analysis.",
      },
      { status: isUpstreamError ? 502 : 500 }
    );
  }
}

/**
 * GET /api/analyses?search=&page=1&limit=10
 * Return paginated, searchable history of the logged-in user's analyses.
 */
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = parseInt(searchParams.get("limit") || "10", 10);

    const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
    const limit =
      Number.isNaN(rawLimit) || rawLimit < 1 ? 10 : Math.min(rawLimit, 50);
    const skip = (page - 1) * limit;

    await connectDB();

    const filter = { userId: user.id };
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { jobTitle: regex },
        { company: regex },
        { fitLabel: regex },
        { matchedSkills: regex },
        { missingSkills: regex },
      ];
    }

    const [analyses, total] = await Promise.all([
      Analysis.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Analysis.countDocuments(filter),
    ]);

    return NextResponse.json(
      {
        analyses,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/analyses error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analyses." },
      { status: 500 }
    );
  }
}
