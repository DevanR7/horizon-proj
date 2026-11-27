import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface CacheEntry {
  username: string;
  payload: Record<string, unknown>;
  expiresAt: number;
}

// In-memory cache per username (maksimal 5 entri) untuk efisiensi kuota GitHub API
const statsCache = new Map<string, CacheEntry>();
const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 menit

const LEVEL_MAP: Record<string, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function buildGitHubHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent": "Horizon-Portfolio-Engine",
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGraphQlContributions(
  username: string,
  token: string
): Promise<{ contributions: ContributionDay[]; totalContributions: number } | null> {
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...buildGitHubHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `
          query($login: String!) {
            user(login: $login) {
              contributionsCollection {
                contributionCalendar {
                  totalContributions
                  weeks {
                    contributionDays {
                      date
                      contributionCount
                      contributionLevel
                    }
                  }
                }
              }
            }
          }
        `,
        variables: { login: username },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const calendar =
      json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar || !Array.isArray(calendar.weeks)) {
      return null;
    }

    const contributions: ContributionDay[] = [];
    for (const week of calendar.weeks) {
      if (!Array.isArray(week?.contributionDays)) continue;
      for (const day of week.contributionDays) {
        if (!day?.date) continue;
        contributions.push({
          date: String(day.date),
          count: Number(day.contributionCount) || 0,
          level: LEVEL_MAP[String(day.contributionLevel)] ?? 0,
        });
      }
    }

    return {
      contributions,
      totalContributions:
        typeof calendar.totalContributions === "number"
          ? calendar.totalContributions
          : contributions.reduce((acc, curr) => acc + curr.count, 0),
    };
  } catch {
    return null;
  }
}

async function fetchFallbackContributions(
  username: string
): Promise<{ contributions: ContributionDay[]; totalContributions: number } | null> {
  try {
    const contribRes = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!contribRes.ok) return null;
    const contribData = await contribRes.json().catch(() => null);
    if (!contribData) return null;

    const contributions: ContributionDay[] = Array.isArray(contribData.contributions)
      ? contribData.contributions
      : [];
    const totalContributions =
      contribData.total?.lastYear ??
      contribData.total?.[new Date().getFullYear()] ??
      contributions.reduce((acc, curr) => acc + (curr.count || 0), 0);

    return { contributions, totalContributions };
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  let cacheKey = "devanr7";

  try {
    const { searchParams } = new URL(req.url);
    const requestedUsername = searchParams.get("username")?.trim();

    const profile = await prisma.profile.findFirst().catch(() => null);
    const configuredUsername =
      (profile as { githubUsername?: string | null } | null)?.githubUsername?.trim() ||
      "DevanR7";

    // Hanya izinkan override ?username=... yang berbeda dari profil publik apabila pemanggil adalah ADMIN
    // agar pengunjung luar tidak menyalahgunakan kuota GITHUB_TOKEN pemilik situs.
    let rawUsername = configuredUsername;
    if (
      requestedUsername &&
      requestedUsername.toLowerCase() !== configuredUsername.toLowerCase()
    ) {
      const adminSession = await getSession().catch(() => null);
      if (adminSession?.role === "ADMIN") {
        rawUsername = requestedUsername;
      }
    } else if (requestedUsername) {
      rawUsername = requestedUsername;
    }

    const username = /^[a-zA-Z0-9-]{1,39}$/.test(rawUsername)
      ? rawUsername
      : "DevanR7";
    cacheKey = username.toLowerCase();

    const now = Date.now();
    const cached = statsCache.get(cacheKey);
    if (cached && now < cached.expiresAt) {
      return NextResponse.json(cached.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
          "X-Cache": "HIT",
        },
      });
    }

    const githubToken = (
      process.env.GITHUB_TOKEN ||
      process.env.GITHUB_PERSONAL_ACCESS_TOKEN ||
      ""
    ).trim();

    const fetchRestPair = (token?: string) =>
      Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          headers: buildGitHubHeaders(token),
          cache: token ? "no-store" : "force-cache",
          next: token ? undefined : { revalidate: 3600 },
          signal: AbortSignal.timeout(6000),
        }).catch(() => null),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100`,
          {
            headers: buildGitHubHeaders(token),
            cache: token ? "no-store" : "force-cache",
            next: token ? undefined : { revalidate: 3600 },
            signal: AbortSignal.timeout(6000),
          }
        ).catch(() => null),
      ]);

    let tokenRejected = false;
    let [userRes, reposRes, graphQlContrib] = await Promise.all([
      ...(() => {
        const pairPromise = fetchRestPair(githubToken || undefined);
        return [
          pairPromise.then((r) => r[0]),
          pairPromise.then((r) => r[1]),
        ] as const;
      })(),
      githubToken
        ? fetchGraphQlContributions(username, githubToken)
        : Promise.resolve(null),
    ]);

    // Jika token kedaluwarsa atau dicabut di masa depan (401), otomatis fallback ke mode publik tanpa token
    if (githubToken && userRes?.status === 401) {
      console.warn(
        "[GitHub API] GITHUB_TOKEN ditolak (401). Beralih otomatis ke mode publik tanpa token."
      );
      tokenRejected = true;
      [userRes, reposRes] = await fetchRestPair(undefined);
    }

    if (userRes && (userRes.status === 403 || userRes.status === 429) && cached) {
      console.warn("[GitHub API] Rate limit hit. Serving stale cache.");
      return NextResponse.json(cached.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          "X-Cache": "STALE",
        },
      });
    }

    const contribResult =
      graphQlContrib ?? (await fetchFallbackContributions(username));

    const userData =
      userRes && userRes.ok ? await userRes.json().catch(() => null) : null;
    const reposRaw =
      reposRes && reposRes.ok ? await reposRes.json().catch(() => []) : [];
    const reposData: Array<Record<string, any>> = Array.isArray(reposRaw)
      ? reposRaw
      : [];

    let totalStars = 0;
    const languageCounts: Record<string, number> = {};

    for (const repo of reposData) {
      totalStars += repo.stargazers_count || 0;
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      }
    }

    const totalRepoCount = Object.values(languageCounts).reduce(
      (a, b) => a + b,
      0
    );
    const topLanguages = Object.entries(languageCounts)
      .map(([lang, count]) => ({
        name: lang,
        count,
        percentage:
          totalRepoCount > 0 ? Math.round((count / totalRepoCount) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const contributions = contribResult?.contributions || [];
    const totalContributions = contribResult?.totalContributions || 0;

    const recentRepos = reposData.slice(0, 4).map((r) => ({
      name: r.name,
      description: r.description || "No description provided.",
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      url: r.html_url,
      updatedAt: r.pushed_at || r.updated_at,
    }));

    const responsePayload = {
      success: true,
      username,
      authenticated: Boolean(githubToken && !tokenRejected),
      profile: {
        name: userData?.name || username,
        bio: userData?.bio || "",
        avatarUrl: userData?.avatar_url || `https://github.com/${username}.png`,
        publicRepos: userData?.public_repos ?? reposData.length,
        followers: userData?.followers || 0,
        url: userData?.html_url || `https://github.com/${username}`,
      },
      stats: {
        totalContributions,
        totalStars,
        publicRepos: userData?.public_repos ?? reposData.length,
        topLanguages,
      },
      contributions,
      recentRepos,
    };

    if (statsCache.size >= 5 && !statsCache.has(cacheKey)) {
      const oldestKey = statsCache.keys().next().value;
      if (oldestKey) statsCache.delete(oldestKey);
    }
    statsCache.set(cacheKey, {
      username,
      payload: responsePayload,
      expiresAt: now + CACHE_DURATION_MS,
    });

    return NextResponse.json(responsePayload, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Cache": "MISS",
      },
    });
  } catch (error: unknown) {
    console.error("GitHub stats API error:", error);
    const fallbackCached = statsCache.get(cacheKey);
    if (fallbackCached) {
      return NextResponse.json(fallbackCached.payload, {
        headers: { "X-Cache": "FALLBACK" },
      });
    }
    return NextResponse.json(
      {
        success: false,
        error: "Gagal mengambil data GitHub. Silakan coba beberapa saat lagi.",
      },
      { status: 500 }
    );
  }
}
