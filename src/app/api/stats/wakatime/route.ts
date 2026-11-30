import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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

interface CacheEntry {
  username: string;
  payload: WakaTimeStatsResponse;
  expiresAt: number;
}

const wakatimeCache = new Map<string, CacheEntry>();
const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes cache

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const requestedUsername = searchParams.get("username")?.trim();

    const profile = await prisma.profile.findFirst().catch(() => null);
    const configuredUsername =
      (profile as { wakatimeUser?: string | null } | null)?.wakatimeUser?.trim() ||
      null;

    // Hanya izinkan override ?username=... yang berbeda dari profil publik apabila pemanggil adalah ADMIN
    let rawUsername = configuredUsername;
    if (
      requestedUsername &&
      requestedUsername.toLowerCase() !== (configuredUsername || "").toLowerCase()
    ) {
      const adminSession = await getSession().catch(() => null);
      if (adminSession?.role === "ADMIN") {
        rawUsername = requestedUsername;
      }
    } else if (requestedUsername) {
      rawUsername = requestedUsername;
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
    if (!/^[a-zA-Z0-9._-]{1,60}$/.test(username)) {
      return NextResponse.json(
        { connected: false, error: "Format username WakaTime tidak valid." },
        { status: 400 }
      );
    }

    const cacheKey = username.toLowerCase();
    const now = Date.now();
    const cached = wakatimeCache.get(cacheKey);

    if (cached && now < cached.expiresAt) {
      return NextResponse.json(cached.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
          "X-Cache": "HIT",
        },
      });
    }

    const storeCache = (payload: WakaTimeStatsResponse) => {
      if (wakatimeCache.size >= 5 && !wakatimeCache.has(cacheKey)) {
        const oldestKey = wakatimeCache.keys().next().value;
        if (oldestKey) wakatimeCache.delete(oldestKey);
      }
      wakatimeCache.set(cacheKey, {
        username,
        payload,
        expiresAt: now + CACHE_DURATION_MS,
      });
    };

    try {
      const res = await fetch(
        `https://wakatime.com/api/v1/users/${encodeURIComponent(username)}/stats/last_7_days`,
        {
          headers: {
            Accept: "application/json",
            "User-Agent": "HorizonPortfolioTelemetry/1.0",
          },
          signal: AbortSignal.timeout(6000),
          next: { revalidate: 1800 },
        }
      );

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

        storeCache(payload);

        return NextResponse.json(payload, {
          headers: {
            "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
            "X-Cache": "MISS",
          },
        });
      }
    } catch {
      // In case of timeout or non-public stats, return connected status with username
    }

    const fallbackPayload: WakaTimeStatsResponse = {
      connected: true,
      username,
      humanReadableTotal: "Tracking Active",
      dailyAverage: "Syncing",
      languages: [],
      lastUpdated: new Date().toISOString(),
    };

    storeCache(fallbackPayload);

    return NextResponse.json(fallbackPayload);
  } catch (error) {
    console.error("[WakaTime API Route] Error:", error);
    return NextResponse.json(
      { connected: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
