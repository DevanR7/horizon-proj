import { NextRequest, NextResponse } from "next/server";
import { getAnalyticsData } from "@/lib/analytics-service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rangeParam = searchParams.get("range") || "7d";
    const validRange = ["24h", "7d", "30d", "all"].includes(rangeParam)
      ? (rangeParam as "24h" | "7d" | "30d" | "all")
      : "7d";

    const data = await getAnalyticsData(validRange);
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Admin Analytics API Error]:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    );
  }
}
