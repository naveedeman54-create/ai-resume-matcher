import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { createApplicationSchema, formatZodError } from "@/lib/validators";
import Analysis from "@/models/Analysis";
import Application, { APPLICATION_STATUSES } from "@/models/Application";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = (searchParams.get("status") || "").trim();
    const search = (searchParams.get("search") || "").trim();

    await connectDB();

    const filter = { userId: user.id };
    if (status && APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ jobTitle: regex }, { company: regex }, { notes: regex }];
    }

    const applications = await Application.find(filter)
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({ applications }, { status: 200 });
  } catch (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = createApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    await connectDB();

    let analysisId = null;
    if (parsed.data.analysisId) {
      const ownedAnalysis = await Analysis.findOne({
        _id: parsed.data.analysisId,
        userId: user.id,
      })
        .select("_id")
        .lean();

      if (!ownedAnalysis) {
        return NextResponse.json(
          { error: "Referenced analysis not found." },
          { status: 404 }
        );
      }
      analysisId = ownedAnalysis._id;
    }

    const application = await Application.create({
      userId: user.id,
      analysisId,
      jobTitle: parsed.data.jobTitle,
      company: parsed.data.company,
      status: parsed.data.status,
      notes: parsed.data.notes,
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    console.error("POST /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to create application." },
      { status: 500 }
    );
  }
}
