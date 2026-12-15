import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Analysis from "@/models/Analysis";
import Application, { APPLICATION_STATUSES } from "@/models/Application";

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const userObjectId = new mongoose.Types.ObjectId(user.id);

    const [
      summaryAgg,
      fitAgg,
      missingSkillsAgg,
      recentAnalyses,
      appStatusAgg,
    ] = await Promise.all([
      Analysis.aggregate([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: null,
            totalAnalyses: { $sum: 1 },
            averageMatchScore: { $avg: "$matchScore" },
          },
        },
      ]),
      Analysis.aggregate([
        { $match: { userId: userObjectId } },
        { $group: { _id: "$fitLabel", count: { $sum: 1 } } },
      ]),
      Analysis.aggregate([
        { $match: { userId: userObjectId } },
        { $unwind: "$missingSkills" },
        { $group: { _id: "$missingSkills", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 6 },
        { $project: { _id: 0, skill: "$_id", count: 1 } },
      ]),
      Analysis.find({ userId: userObjectId })
        .sort({ createdAt: -1 })
        .limit(10)
        .select("jobTitle company matchScore fitLabel createdAt")
        .lean(),
      Application.aggregate([
        { $match: { userId: userObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const totalAnalyses = summaryAgg[0]?.totalAnalyses || 0;
    const averageMatchScore =
      totalAnalyses > 0
        ? Math.round((summaryAgg[0].averageMatchScore || 0) * 10) / 10
        : 0;

    const fitDistribution = {
      "Good Fit": 0,
      "Potential Fit": 0,
      "No Fit": 0,
    };
    for (const item of fitAgg) {
      if (item._id in fitDistribution) {
        fitDistribution[item._id] = item.count;
      }
    }

    const applicationStatusCounts = Object.fromEntries(
      APPLICATION_STATUSES.map((status) => [status, 0])
    );
    for (const item of appStatusAgg) {
      if (item._id in applicationStatusCounts) {
        applicationStatusCounts[item._id] = item.count;
      }
    }

    const recentScoreTrend = recentAnalyses.reverse().map((item) => ({
      id: item._id.toString(),
      jobTitle: item.jobTitle,
      company: item.company || "",
      matchScore: item.matchScore,
      fitLabel: item.fitLabel,
      createdAt: item.createdAt,
    }));

    return NextResponse.json(
      {
        totalAnalyses,
        averageMatchScore,
        fitDistribution,
        topMissingSkills: missingSkillsAgg,
        recentScoreTrend,
        applicationStatusCounts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json(
      { error: "Failed to compute dashboard statistics." },
      { status: 500 }
    );
  }
}
