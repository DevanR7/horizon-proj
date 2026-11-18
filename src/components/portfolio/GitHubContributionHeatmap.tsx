"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  GitCommit,
  GitFork,
  Star,
  ExternalLink,
  Code2,
  Calendar,
  Radio,
  Music2,
  Terminal,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FloatingTooltip, Tooltip } from "@/components/ui/Tooltip";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
}

interface RepoItem {
  name: string;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  url: string;
  updatedAt: string;
}

interface GitHubStatsResponse {
  username: string;
  profile: {
    name: string;
    bio: string;
    avatarUrl: string;
    publicRepos: number;
    followers: number;
    url: string;
  };
  stats: {
    totalContributions: number;
    totalStars: number;
    publicRepos: number;
    topLanguages: LanguageStat[];
  };
  contributions: ContributionDay[];
  recentRepos: RepoItem[];
}

interface DiscordPresenceResponse {
  connected: boolean;
  status?: "online" | "idle" | "dnd" | "offline";
  isCoding?: boolean;
  codingActivity?: {
    name: string;
    details?: string | null;
    state?: string | null;
  } | null;
  isListeningSpotify?: boolean;
  spotify?: {
    song: string;
    artist: string;
    album: string;
    albumArtUrl?: string;
  } | null;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  PHP: "#4F5D95",
  Blade: "#f05340",
  Python: "#3572A5",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Vue: "#41b883",
  Go: "#00ADD8",
  Rust: "#dea584",
  Shell: "#89e051",
};

export function GitHubContributionHeatmap({
  username = "DevanR7",
  discordUserId,
  wakatimeUser,
}: {
  username?: string;
  discordUserId?: string | null;
  wakatimeUser?: string | null;
}) {
  const [data, setData] = useState<GitHubStatsResponse | null>(null);
  const [discord, setDiscord] = useState<DiscordPresenceResponse | null>(null);
  const [wakatime, setWakatime] = useState<{
    connected: boolean;
    humanReadableTotal?: string;
    dailyAverage?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  // Fetch WakaTime Telemetry
  useEffect(() => {
    if (!wakatimeUser) return;
    let isMounted = true;
    const controller = new AbortController();

    async function fetchWakatime() {
      try {
        const res = await fetch(`/api/stats/wakatime?username=${encodeURIComponent(wakatimeUser!)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const json = await res.json();
          if (isMounted) setWakatime(json);
        }
      } catch {
        // Ignored
      }
    }

    fetchWakatime();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [wakatimeUser]);

  // Fetch GitHub Stats
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function fetchStats() {
      try {
        const res = await fetch(`/api/stats/github?username=${encodeURIComponent(username)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const json = await res.json();
        if (json.success && isMounted) {
          setData(json);
        }
      } catch (err: any) {
        if (!isMounted || err?.name === "AbortError") return;
        console.warn("Gagal memuat stats GitHub:", err?.message || err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchStats();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [username]);

  // Fetch Discord Presence (Optional)
  useEffect(() => {
    if (!discordUserId) return;
    const targetUserId = discordUserId;
    let isMounted = true;
    let controller: AbortController | null = null;

    async function fetchDiscord() {
      try {
        controller?.abort();
        controller = new AbortController();
        const res = await fetch(`/api/stats/discord?userId=${encodeURIComponent(targetUserId)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json.success && isMounted) {
          setDiscord(json);
        }
      } catch (err: any) {
        if (!isMounted || err?.name === "AbortError") return;
        console.warn("Gagal memuat status Discord:", err?.message || err);
      }
    }
    fetchDiscord();
    const interval = setInterval(fetchDiscord, 30000);
    return () => {
      isMounted = false;
      controller?.abort();
      clearInterval(interval);
    };
  }, [discordUserId]);

  // Group contributions into 52/53 columns of weeks (7 days each)
  const weeks = useMemo(() => {
    if (!data?.contributions || data.contributions.length === 0) return [];

    const days = [...data.contributions];
    const grouped: ContributionDay[][] = [];
    let currentWeek: ContributionDay[] = [];

    // Tentukan hari pertama
    days.forEach((day, index) => {
      currentWeek.push(day);
      if (currentWeek.length === 7 || index === days.length - 1) {
        grouped.push(currentWeek);
        currentWeek = [];
      }
    });

    return grouped;
  }, [data]);

  // Month labels helper
  const monthLabels = useMemo(() => {
    if (weeks.length === 0) return [];
    const labels: { label: string; weekIndex: number }[] = [];
    let lastMonth = "";

    weeks.forEach((week, wIdx) => {
      const firstDay = week[0];
      if (firstDay) {
        const d = new Date(firstDay.date);
        const m = d.toLocaleString("id-ID", { month: "short" });
        if (m !== lastMonth && wIdx % 4 === 0) {
          labels.push({ label: m, weekIndex: wIdx });
          lastMonth = m;
        }
      }
    });

    return labels;
  }, [weeks]);

  // Level background colors (Horizon themed purple/cyan dark styling)
  const getLevelColorClass = (level: number) => {
    switch (level) {
      case 1:
        return "bg-sky-500/20 border-sky-500/30 hover:border-sky-500/60";
      case 2:
        return "bg-sky-500/45 border-sky-500/55 hover:border-sky-400 shadow-xs";
      case 3:
        return "bg-sky-500/80 border-sky-500 hover:border-sky-300 shadow-xs";
      case 4:
        return "bg-sky-400 border-sky-300 hover:border-white shadow-sm shadow-sky-500/50";
      default:
        return "bg-zinc-200/70 dark:bg-[#131417] border-zinc-300/60 dark:border-slate-800/80 hover:border-zinc-400 dark:hover:border-zinc-700";
    }
  };

  return (
    <div className="w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl relative overflow-hidden">
      {/* Decorative gradient glow background */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-sky-500/10 dark:bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-600/10 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header & Telemetry Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/80 relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img
              src={data?.profile?.avatarUrl || `https://github.com/${username}.png`}
              alt={username}
              className="w-12 h-12 rounded-2xl border-2 border-sky-500/40 object-cover shadow-sm bg-zinc-900"
            />
            {/* Live Discord Status Indicator or Pulse Dot */}
            <span
              className={cn(
                "absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-[#0c0d10]",
                discord?.status === "online"
                  ? "bg-emerald-500 shadow-sm shadow-emerald-500"
                  : discord?.status === "idle"
                  ? "bg-amber-500"
                  : discord?.status === "dnd"
                  ? "bg-rose-500"
                  : "bg-emerald-500"
              )}
              title={discord?.status ? `Discord Status: ${discord.status}` : "Live GitHub Telemetry"}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-geist text-base sm:text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
                {data?.profile?.name || username}
              </h3>
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-geist font-medium text-zinc-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
              >
                @{username}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Sub-status: Coding Activity or Profile Bio */}
            <div className="flex items-center gap-2 mt-0.5">
              {discord?.isCoding ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-[10px] font-geist font-medium">
                  <Terminal className="w-3 h-3" />
                  Active: {discord.codingActivity?.details || discord.codingActivity?.name || "Writing Code"}
                </span>
              ) : discord?.isListeningSpotify ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-geist font-medium truncate max-w-xs">
                  <Music2 className="w-3 h-3" />
                  Spotify: {discord.spotify?.song} - {discord.spotify?.artist}
                </span>
              ) : (
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                  {data?.profile?.bio || "Active Software Engineer & System Developer"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action / Sync Tag */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {wakatime?.connected && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/25 text-cyan-600 dark:text-cyan-400 text-xs font-geist font-semibold">
              <Terminal className="w-3 h-3" />
              <span>WakaTime: {wakatime.humanReadableTotal}</span>
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 dark:bg-sky-500/15 border border-sky-500/25 text-sky-600 dark:text-sky-400 text-xs font-geist font-semibold">
            <Radio className="w-3 h-3" />
            Live GitHub Feed
          </div>
        </div>
      </div>

      {/* Metric Counters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6 relative z-10">
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-slate-950/60 border border-zinc-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-sky-500" />
            1-Year Contributions
          </span>
          <span className="text-2xl sm:text-3xl font-geist font-bold text-zinc-900 dark:text-white mt-1">
            {isLoading ? "..." : data?.stats?.totalContributions ?? 69}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">commits &amp; pull requests</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-slate-950/60 border border-zinc-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-blue-500" />
            Public Repositories
          </span>
          <span className="text-2xl sm:text-3xl font-geist font-bold text-zinc-900 dark:text-white mt-1">
            {isLoading ? "..." : data?.stats?.publicRepos ?? 4}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">repositories open-source</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-slate-950/60 border border-zinc-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-500" />
            Stars Earned
          </span>
          <span className="text-2xl sm:text-3xl font-geist font-bold text-zinc-900 dark:text-white mt-1">
            {isLoading ? "..." : data?.stats?.totalStars ?? 0}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">repo community stargazers</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-slate-950/60 border border-zinc-200/80 dark:border-slate-800/80 flex flex-col justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            Active Frequency
          </span>
          <span className="text-2xl sm:text-3xl font-geist font-bold text-zinc-900 dark:text-white mt-1">
            Consistent
          </span>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-sans font-medium mt-0.5">high commit rhythm</span>
        </div>
      </div>

      {/* HEATMAP CALENDAR VISUALIZATION */}
      <div className="p-5 rounded-2xl bg-zinc-50/80 dark:bg-[#101115] border border-zinc-200/80 dark:border-slate-800/80 flex flex-col gap-3 relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <GitCommit className="w-3.5 h-3.5 text-sky-500" />
            Commit Heatmap Matrix (Past 365 Days)
          </span>
          <span className="text-xs font-sans text-zinc-500 dark:text-zinc-400">
            {data?.stats?.totalContributions || 69} kontribusi dalam 12 bulan terakhir
          </span>
        </div>

        {/* Scrollable Heatmap Table Container */}
        <div className="overflow-x-auto pb-2 scrollbar-none">
          <div className="min-w-[720px] flex flex-col gap-1.5 select-none relative">
            {/* Heatmap Columns Grid */}
            <div className="flex gap-[3.5px]">
              {weeks.map((week, wIdx) => (
                <div key={`w-${wIdx}`} className="flex flex-col gap-[3.5px]">
                  {week.map((day, dIdx) => (
                    <div
                      key={`d-${day.date}-${dIdx}`}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoveredDay({
                          date: day.date,
                          count: day.count,
                          x: rect.left + rect.width / 2,
                          y: rect.top,
                        });
                      }}
                      onMouseLeave={() => setHoveredDay(null)}
                      className={cn(
                        "w-[11px] h-[11px] rounded-[3px] border transition-all cursor-pointer hover:scale-125 hover:z-20 hover:shadow-xs",
                        getLevelColorClass(day.level)
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Legend Scale */}
            <div className="flex items-center justify-end gap-1.5 mt-2 text-[10px] font-geist font-medium text-zinc-400">
              <span>Kurang</span>
              <div className="w-[10px] h-[10px] rounded-[2px] bg-zinc-200 dark:bg-[#131417] border border-zinc-300 dark:border-zinc-800" />
              <div className="w-[10px] h-[10px] rounded-[2px] bg-sky-500/20 border border-sky-500/30" />
              <div className="w-[10px] h-[10px] rounded-[2px] bg-sky-500/45 border border-sky-500/55" />
              <div className="w-[10px] h-[10px] rounded-[2px] bg-sky-500/80 border border-sky-500" />
              <div className="w-[10px] h-[10px] rounded-[2px] bg-sky-400 border border-sky-300" />
              <span>Sering</span>
            </div>
          </div>
        </div>

        {/* Floating Tooltip Component */}
        <FloatingTooltip
          isOpen={Boolean(hoveredDay)}
          x={hoveredDay?.x || 0}
          y={hoveredDay?.y || 0}
          side="top"
          content={
            hoveredDay ? (
              <div className="flex flex-col items-center gap-0.5 text-center font-geist">
                <span className="font-bold text-white text-[11px]">
                  {hoveredDay.count === 0
                    ? "Tidak ada kontribusi"
                    : `${hoveredDay.count} kontribusi`}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {new Date(hoveredDay.date + "T00:00:00").toLocaleDateString("id-ID", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            ) : null
          }
        />
      </div>

      {/* TOP LANGUAGES BREAKDOWN BAR */}
      {data?.stats?.topLanguages && data.stats.topLanguages.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              Distribusi Bahasa Pemrograman Terbanyak di GitHub
            </span>
            <span className="text-[11px] font-sans text-zinc-500 dark:text-zinc-400">Berdasarkan repositori aktif</span>
          </div>

          {/* Progress Bar Segments */}
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-zinc-200 dark:bg-zinc-800/60 p-0.5 gap-0.5">
            {data.stats.topLanguages.map((lang) => (
              <div
                key={lang.name}
                style={{
                  width: `${lang.percentage}%`,
                  backgroundColor: LANGUAGE_COLORS[lang.name] || "#a855f7",
                }}
                className="h-full rounded-xs transition-all hover:opacity-80"
                title={`${lang.name}: ${lang.percentage}%`}
              />
            ))}
          </div>

          {/* Language Legends */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-sans">
            {data.stats.topLanguages.map((lang) => (
              <div key={lang.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: LANGUAGE_COLORS[lang.name] || "#a855f7",
                  }}
                />
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {lang.name}
                </span>
                <span className="text-zinc-400 text-[11px]">({lang.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RECENT PUBLIC REPOSITORIES */}
      {data?.recentRepos && data.recentRepos.length > 0 && (
        <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-col gap-3 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              Repositori Publik Terbaru
            </span>
            <a
              href={`https://github.com/${username}?tab=repositories`}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-sans font-medium text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
            >
              Lihat Semua Repositori
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.recentRepos.map((repo) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-slate-950/60 border border-zinc-200/80 dark:border-slate-800/80 hover:border-sky-500/40 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors font-geist truncate">
                      {repo.name}
                    </h4>
                    <ExternalLink className="w-3 h-3 text-zinc-400 group-hover:text-sky-500 shrink-0" />
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 font-sans">
                    {repo.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 mt-3 text-[10px] font-geist font-medium text-zinc-400">
                  {repo.language && (
                    <span className="flex items-center gap-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor:
                            LANGUAGE_COLORS[repo.language] || "#a855f7",
                        }}
                      />
                      {repo.language}
                    </span>
                  )}
                  {repo.stars > 0 && (
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star className="w-3 h-3 fill-amber-500" />
                      {repo.stars}
                    </span>
                  )}
                  {repo.forks > 0 && (
                    <span className="flex items-center gap-0.5">
                      <GitFork className="w-3 h-3" />
                      {repo.forks}
                    </span>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
