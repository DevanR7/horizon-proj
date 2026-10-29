import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

// In-memory cache untuk melindungi dari batas 60 req/jam GitHub API
let cachedData: {
  username: string;
  payload: any;
  expiresAt: number;
} | null = null;

const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 menit

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let rawUsername = searchParams.get("username")?.trim();

    // Ambil default dari database jika tidak ada parameter
    if (!rawUsername) {
      const profile = await prisma.profile.findFirst().catch(() => null);
      rawUsername = (profile as any)?.githubUsername || "DevanR7";
    }

    // Validasi format username GitHub untuk mencegah parameter injection / SSRF
    const username = /^[a-zA-Z0-9-]{1,39}$/.test(rawUsername || "")
      ? rawUsername!
      : "DevanR7";

    const now = Date.now();
    // Gunakan in-memory cache jika masih valid
    if (cachedData && cachedData.username === username && now < cachedData.expiresAt) {
      return NextResponse.json(cachedData.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
          "X-Cache": "HIT",
        },
      });
    }

    // Fetch profil, repos, dan kontribusi secara paralel dengan timeout pengaman
    const [userRes, reposRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers: {
          "User-Agent": "Horizon-Portfolio-Engine",
          Accept: "application/vnd.github.v3+json",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
      }).catch(() => null),

      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=30`,
        {
          headers: {
            "User-Agent": "Horizon-Portfolio-Engine",
            Accept: "application/vnd.github.v3+json",
          },
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(6000),
        }
      ).catch(() => null),

      fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
        {
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(6000),
        }
      ).catch(() => null),
    ]);

    // Jika GitHub terkena rate limit (403), gunakan cache lama jika tersedia
    if (userRes && userRes.status === 403 && cachedData) {
      console.warn("[GitHub API] Rate limit hit (403). Serving stale cache.");
      return NextResponse.json(cachedData.payload, {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          "X-Cache": "STALE",
        },
      });
    }

    const userData = userRes && userRes.ok ? await userRes.json().catch(() => null) : null;
    const reposData: any[] = reposRes && reposRes.ok ? await reposRes.json().catch(() => []) : [];

    // Hitung total stars & distribusi bahasa
    let totalStars = 0;
    const languageCounts: Record<string, number> = {};

    reposData.forEach((repo) => {
      totalStars += repo.stargazers_count || 0;
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      }
    });

    const totalRepoCount = Object.values(languageCounts).reduce((a, b) => a + b, 0);
    const topLanguages = Object.entries(languageCounts)
      .map(([lang, count]) => ({
        name: lang,
        count,
        percentage: totalRepoCount > 0 ? Math.round((count / totalRepoCount) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Parse kontribusi kalender (Heatmap)
    let contributions: ContributionDay[] = [];
    let totalContributions = 0;

    if (contribRes && contribRes.ok) {
      const contribData = await contribRes.json().catch(() => null);
      if (contribData) {
        contributions = contribData.contributions || [];
        totalContributions =
          contribData.total?.lastYear ??
          contribData.total?.[new Date().getFullYear()] ??
          contributions.reduce((acc, curr) => acc + (curr.count || 0), 0);
      }
    }

    // Ambil repositori unggulan terbaru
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
      profile: {
        name: userData?.name || username,
        bio: userData?.bio || "",
        avatarUrl: userData?.avatar_url || `https://github.com/${username}.png`,
        publicRepos: userData?.public_repos || reposData.length,
        followers: userData?.followers || 0,
        url: userData?.html_url || `https://github.com/${username}`,
      },
      stats: {
        totalContributions,
        totalStars,
        publicRepos: userData?.public_repos || reposData.length,
        topLanguages,
      },
      contributions,
      recentRepos,
    };

    // Simpan ke in-memory cache
    cachedData = {
      username,
      payload: responsePayload,
      expiresAt: now + CACHE_DURATION_MS,
    };

    return NextResponse.json(responsePayload, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Cache": "MISS",
      },
    });
  } catch (error: any) {
    console.error("GitHub stats API error:", error);
    if (cachedData) {
      return NextResponse.json(cachedData.payload, {
        headers: { "X-Cache": "FALLBACK" },
      });
    }
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data GitHub. Silakan coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}
