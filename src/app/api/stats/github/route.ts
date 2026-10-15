import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let username = searchParams.get("username");

    // Ambil default dari database jika tidak ada parameter
    if (!username) {
      const profile = await prisma.profile.findFirst().catch(() => null);
      username = (profile as any)?.githubUsername || "DevanR7";
    }

    if (!username) {
      username = "DevanR7";
    }

    // Fetch profil, repos, dan kontribusi secara paralel dengan timeout pengaman
    const [userRes, reposRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, {
        headers: {
          "User-Agent": "Horizon-Portfolio-Engine",
          Accept: "application/vnd.github.v3+json",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
      }).catch(() => null),

      fetch(
        `https://api.github.com/users/${username}/repos?sort=pushed&per_page=30`,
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
        `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
        {
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(6000),
        }
      ).catch(() => null),
    ]);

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

    return NextResponse.json(
      {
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
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error: any) {
    console.error("GitHub stats API error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data GitHub: " + error.message },
      { status: 500 }
    );
  }
}
