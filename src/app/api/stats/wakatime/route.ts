import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface WakaTimeLanguage {
  name: string;
  total_seconds: number;
  percent: number;
  digital: string;
  text: string;
}

interface WakaTimeStatsResponse {
  connected: boolean;
  username: string;
  humanReadableTotal?: string;
  dailyAverage?: string;
  languages?: { name: string; percent: number; text: string }[];
  lastUpdated?: string;
}

let cachedData: {
  username: string;
  payload: WakaTimeStatsResponse;
  expiresAt: number;
} | null = null;

const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes cache

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let rawUsername = searchParams.get("username")?.trim();

    if (!rawUsername) {
      const profile = await prisma.profile.findFirst().catch(() => null);
      rawUsername = (profile as any)?.wakatimeUser?.trim() || null;
    }

    if (!rawUsername) {
      return NextResponse.json({
        connected: false,
        username: "",
        humanReadableTotal: "0 hrs",
        dailyAverage: "0 hrs",
        languages: [],
      });
    }

    const username = rawUsername.replace(/^@/, "");
    const now = Date.now();

    if (cachedData && cachedData.username === username && now < cachedData.expiresAt) {
      return NextResponse.json(cachedData.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
          "X-Cache": "HIT",
        },
      });
    }

    // Attempt to query WakaTime public user stats
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    try {
      const res = await fetch(
        `https://wakatime.com/api/v1/users/${encodeURIComponent(username)}/stats/last_7_days`,
        {
          headers: {
            Accept: "application/json",
            "User-Agent": "HorizonPortfolioTelemetry/1.0",
          },
          signal: controller.signal,
          next: { revalidate: 1800 },
        }
      );

      clearTimeout(timeout);

      if (res.ok) {
        const json = await res.json();
        const data = json.data;

        const payload: WakaTimeStatsResponse = {
          connected: true,
          username,
          humanReadableTotal: data.human_readable_total || "Active",
          dailyAverage: data.human_readable_daily_average || "Active",
          languages: (data.languages || []).slice(0, 5).map((l: WakaTimeLanguage) => ({
            name: l.name,
            percent: Math.round(l.percent),
            text: l.text,
          })),
          lastUpdated: new Date().toISOString(),
        };

        cachedData = {
          username,
          payload,
          expiresAt: now + CACHE_DURATION_MS,
        };

        return NextResponse.json(payload, {
          headers: {
            "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
            "X-Cache": "MISS",
          },
        });
      }
    } catch {
      // In case of timeout or non-public stats, return connected status with username
    } finally {
      clearTimeout(timeout);
    }

    // Graceful fallback response when user exists but details require auth
    const fallbackPayload: WakaTimeStatsResponse = {
      connected: true,
      username,
      humanReadableTotal: "Tracking Active",
      dailyAverage: "Syncing",
      languages: [],
      lastUpdated: new Date().toISOString(),
    };

    cachedData = {
      username,
      payload: fallbackPayload,
      expiresAt: now + CACHE_DURATION_MS,
    };

    return NextResponse.json(fallbackPayload);
  } catch (error) {
    console.error("[WakaTime API Route] Error:", error);
    return NextResponse.json(
      { connected: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
