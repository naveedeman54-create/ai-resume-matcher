import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { isValidObjectId } from "@/lib/validators";
import Analysis from "@/models/Analysis";

export async function GET(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Analysis not found." },
        { status: 404 }
      );
    }

    await connectDB();

    const analysis = await Analysis.findOne({
      _id: id,
      userId: user.id,
    }).lean();

    if (!analysis) {
      return NextResponse.json(
        { error: "Analysis not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ analysis }, { status: 200 });
  } catch (error) {
    console.error("GET /api/analyses/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analysis." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Analysis not found." },
        { status: 404 }
      );
    }

    await connectDB();

    const deleted = await Analysis.findOneAndDelete({
      _id: id,
      userId: user.id,
    }).lean();

    if (!deleted) {
      return NextResponse.json(
        { error: "Analysis not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Analysis deleted successfully.", id },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/analyses/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete analysis." },
      { status: 500 }
    );
  }
}
