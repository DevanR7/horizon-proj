"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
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
  RotateCw,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FloatingTooltip } from "@/components/ui/Tooltip";
import { useLanguage } from "@/context/LanguageContext";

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
  JavaScript: "#ca8a04",
  PHP: "#4F5D95",
  Blade: "#dc2626",
  Python: "#3572A5",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Vue: "#059669",
  Go: "#0284c7",
  Rust: "#c2410c",
  Shell: "#15803d",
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
  const { language } = useLanguage();
  const isId = language === "id";
  const localeCode = isId ? "id-ID" : "en-US";

  const [data, setData] = useState<GitHubStatsResponse | null>(null);
  const [discord, setDiscord] = useState<DiscordPresenceResponse | null>(null);
  const [wakatime, setWakatime] = useState<{
    connected: boolean;
    humanReadableTotal?: string;
    dailyAverage?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    count: number;
    x: number;
    y: number;
  } | null>(null);
  const [selectedDay, setSelectedDay] = useState<ContributionDay | null>(null);

  // Fetch WakaTime Activity
  useEffect(() => {
    if (!wakatimeUser) return;
    let isMounted = true;
    const controller = new AbortController();

    async function fetchWakatime() {
      try {
        const res = await fetch(
          `/api/stats/wakatime?username=${encodeURIComponent(wakatimeUser!)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = await res.json();
          if (isMounted) setWakatime(json);
        }
      } catch {
        // Non-blocking optional integration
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
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`/api/stats/github?username=${encodeURIComponent(username)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = await res.json();
        if (json.success && isMounted) {
          setData(json);
        } else if (isMounted) {
          throw new Error(json.error || "Invalid response");
        }
      } catch (err: any) {
        if (!isMounted || err?.name === "AbortError") return;
        setErrorMsg(
          isId
            ? "Gagal memuat data aktivitas GitHub saat ini."
            : "Could not load GitHub activity right now."
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchStats();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [username, retryToken, isId]);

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
        const res = await fetch(
          `/api/stats/discord?userId=${encodeURIComponent(targetUserId)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const json = await res.json();
        if (json.success && isMounted) {
          setDiscord(json);
        }
      } catch {
        // Non-blocking optional integration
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

  const handleRetry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  // Real active days & longest streak computed strictly from API data
  const { activeDays, longestStreak } = useMemo(() => {
    const days = data?.contributions || [];
    let active = 0;
    let maxStreak = 0;
    let currentStreak = 0;
    for (const day of days) {
      if (day.count > 0) {
        active += 1;
        currentStreak += 1;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }
    return { activeDays: active, longestStreak: maxStreak };
  }, [data]);

  // Group contributions into weekly columns (7 days each)
  const weeks = useMemo(() => {
    if (!data?.contributions || data.contributions.length === 0) return [];

    const days = [...data.contributions];
    const grouped: ContributionDay[][] = [];
    let currentWeek: ContributionDay[] = [];

    days.forEach((day, index) => {
      currentWeek.push(day);
      if (currentWeek.length === 7 || index === days.length - 1) {
        grouped.push(currentWeek);
        currentWeek = [];
      }
    });

    return grouped;
  }, [data]);

  // Month labels aligned to week column indices (skip cramped partial edge months)
  const monthLabels = useMemo(() => {
    if (weeks.length === 0) return [];
    const rawLabels: { label: string; weekIndex: number }[] = [];
    let lastMonth = "";

    weeks.forEach((week, wIdx) => {
      const firstDay = week[0];
      if (firstDay) {
        const d = new Date(`${firstDay.date}T00:00:00`);
        const m = d.toLocaleString(localeCode, { month: "short" });
        if (m !== lastMonth) {
          rawLabels.push({ label: m, weekIndex: wIdx });
          lastMonth = m;
        }
      }
    });

    return rawLabels.filter((curr, idx) => {
      const next = rawLabels[idx + 1];
      if (idx === 0 && next && next.weekIndex - curr.weekIndex < 3) {
        return false;
      }
      if (idx === rawLabels.length - 1 && weeks.length - curr.weekIndex < 2) {
        return false;
      }
      return true;
    });
  }, [weeks, localeCode]);

  const getLevelColorClass = (level: number) => {
    switch (level) {
      case 1:
        return "bg-sky-500/20 border-sky-500/35 hover:border-sky-600 dark:hover:border-sky-400";
      case 2:
        return "bg-sky-500/45 border-sky-500/60 hover:border-sky-700 dark:hover:border-sky-300";
      case 3:
        return "bg-sky-600/80 dark:bg-sky-500/80 border-sky-600 dark:border-sky-500 hover:border-slate-900 dark:hover:border-white";
      case 4:
        return "bg-sky-700 dark:bg-sky-400 border-sky-800 dark:border-sky-300 hover:border-slate-950 dark:hover:border-white";
      default:
        return "bg-slate-200/80 dark:bg-slate-800/80 border-slate-300/80 dark:border-slate-700/80 hover:border-slate-500 dark:hover:border-slate-500";
    }
  };

  const formatDayLabel = (day: { date: string; count: number }) => {
    const formattedDate = new Date(`${day.date}T00:00:00`).toLocaleDateString(localeCode, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const countLabel =
      day.count === 0
        ? isId
          ? "Tidak ada kontribusi"
          : "No contributions"
        : isId
        ? `${day.count} kontribusi`
        : `${day.count} contribution${day.count === 1 ? "" : "s"}`;
    return { formattedDate, countLabel };
  };

  const totalContributions = data?.stats?.totalContributions ?? 0;
  const publicReposCount = data?.stats?.publicRepos ?? 0;
  const totalStarsCount = data?.stats?.totalStars ?? 0;

  return (
    <div className="w-full rounded-2xl bg-mono-surface border border-mono-border-subtle p-5 sm:p-8 shadow-xs relative overflow-hidden">
      {/* Top Header & Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-mono-border-subtle">
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <img
              src={data?.profile?.avatarUrl || `https://github.com/${username}.png`}
              alt={data?.profile?.name || username}
              width={48}
              height={48}
              className="w-12 h-12 rounded-xl border border-mono-border-subtle object-cover bg-slate-100 dark:bg-slate-800"
            />
            {discord?.connected && discord.status && (
              <span
                className={cn(
                  "absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900",
                  discord.status === "online"
                    ? "bg-emerald-500"
                    : discord.status === "idle"
                    ? "bg-amber-500"
                    : discord.status === "dnd"
                    ? "bg-rose-500"
                    : "bg-slate-400"
                )}
                title={`Discord: ${discord.status}`}
              />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-geist text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                {data?.profile?.name || username}
              </h3>
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 min-h-[32px] px-1 -mx-1 text-xs font-geist font-medium text-slate-600 dark:text-slate-400 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
              >
                <span>@{username}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-center gap-2 mt-0.5">
              {discord?.isCoding ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/25 text-sky-700 dark:text-sky-300 text-xs font-geist font-medium">
                  <Terminal className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-xs">
                    {isId ? "Aktif" : "Active"}: {discord.codingActivity?.details || discord.codingActivity?.name || "Writing Code"}
                  </span>
                </span>
              ) : discord?.isListeningSpotify ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-geist font-medium truncate max-w-xs">
                  <Music2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>
                    {discord.spotify?.song} · {discord.spotify?.artist}
                  </span>
                </span>
              ) : (
                <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-sans truncate">
                  {data?.profile?.bio ||
                    (isId
                      ? "Rekam jejak repositori dan kontribusi GitHub"
                      : "GitHub repositories and contribution activity")}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Status Tags */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {wakatime?.connected && wakatime.humanReadableTotal && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-800 dark:text-cyan-300 text-xs font-geist font-medium">
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WakaTime: {wakatime.humanReadableTotal}</span>
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500/10 border border-sky-500/25 text-sky-800 dark:text-sky-300 text-xs font-geist font-medium">
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isId ? "Sinkronisasi GitHub" : "GitHub Sync"}</span>
          </div>
        </div>
      </div>

      {/* Explicit Error State (R-27) */}
      {errorMsg && !isLoading ? (
        <div
          role="alert"
          className="my-6 p-5 rounded-xl bg-mono-surface-muted border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{errorMsg}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isId
                  ? "API GitHub mungkin sedang mengalami batas kuota sementara. Silakan coba muat ulang."
                  : "GitHub API may be temporarily unavailable or rate-limited. Try reloading."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isId ? "Coba Lagi" : "Retry"}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Metric Counters Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6">
            <div className="p-4 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex flex-col justify-between">
              <span className="text-xs font-sans font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span>{isId ? "Kontribusi 1 Tahun" : "1-Year Contributions"}</span>
              </span>
              <span className="text-2xl sm:text-3xl font-geist font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                {isLoading ? "—" : totalContributions.toLocaleString(localeCode)}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-sans mt-0.5">
                {isId ? "commit & pull request" : "commits & pull requests"}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex flex-col justify-between">
              <span className="text-xs font-sans font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span>{isId ? "Repositori Publik" : "Public Repositories"}</span>
              </span>
              <span className="text-2xl sm:text-3xl font-geist font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                {isLoading ? "—" : publicReposCount.toLocaleString(localeCode)}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-sans mt-0.5">
                {isId ? "repositori terbuka" : "open-source repos"}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex flex-col justify-between">
              <span className="text-xs font-sans font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                <span>{isId ? "Total Bintang" : "Stars Earned"}</span>
              </span>
              <span className="text-2xl sm:text-3xl font-geist font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                {isLoading ? "—" : totalStarsCount.toLocaleString(localeCode)}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-sans mt-0.5">
                {isId ? "apresiasi komunitas" : "community stargazers"}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex flex-col justify-between">
              <span className="text-xs font-sans font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>{isId ? "Hari Aktif (365h)" : "Active Days (365d)"}</span>
              </span>
              <span className="text-2xl sm:text-3xl font-geist font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                {isLoading ? "—" : activeDays.toLocaleString(localeCode)}
              </span>
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-sans font-medium mt-0.5">
                {isLoading
                  ? isId
                    ? "Menghitung..."
                    : "Calculating..."
                  : isId
                  ? `Streak terpanjang: ${longestStreak} hari`
                  : `Longest streak: ${longestStreak} days`}
              </span>
            </div>
          </div>

          {/* HEATMAP CALENDAR VISUALIZATION */}
          <div className="p-4 sm:p-5 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <GitCommit className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                <span>
                  {isId ? "Peta Aktivitas Commit (365 Hari)" : "Commit Activity Grid (Past 365 Days)"}
                </span>
              </span>
              <span className="text-xs font-sans text-slate-600 dark:text-slate-400">
                {isLoading
                  ? isId
                    ? "Memuat linimasa kontribusi..."
                    : "Loading contribution timeline..."
                  : isId
                  ? `${totalContributions.toLocaleString(localeCode)} kontribusi dalam 12 bulan terakhir`
                  : `${totalContributions.toLocaleString(localeCode)} contributions in the last 12 months`}
              </span>
            </div>

            {isLoading ? (
              <div className="h-[132px] w-full rounded-lg bg-slate-200/60 dark:bg-slate-800/50 animate-pulse flex items-center justify-center">
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {isId ? "Mengambil data kontribusi GitHub..." : "Fetching GitHub contribution grid..."}
                </span>
              </div>
            ) : weeks.length === 0 ? (
              <div className="py-8 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {isId
                  ? "Belum ada data kontribusi harian yang tersedia untuk ditampilkan."
                  : "No daily contribution data available to display yet."}
              </div>
            ) : (
              <div className="table-scrollbar pb-2">
                <div className="w-full min-w-[740px] flex flex-col gap-1.5 relative px-0.5 pt-0.5">
                  {/* Month Labels Row */}
                  <div
                    className="grid gap-[3px] sm:gap-1 h-4 text-[11px] font-sans font-medium text-slate-600 dark:text-slate-400 select-none"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {monthLabels.map((m) => (
                      <span
                        key={`${m.label}-${m.weekIndex}`}
                        style={{ gridColumnStart: m.weekIndex + 1 }}
                        className="row-start-1 whitespace-nowrap leading-4"
                      >
                        {m.label}
                      </span>
                    ))}
                  </div>

                  {/* Heatmap Columns Grid */}
                  <div
                    className="grid gap-[3px] sm:gap-1 py-0.5"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                    role="grid"
                    aria-label={isId ? "Kalender kontribusi harian" : "Daily contribution calendar"}
                  >
                    {weeks.map((week, wIdx) => (
                      <div key={`w-${wIdx}`} className="flex flex-col gap-[3px] sm:gap-1" role="row">
                        {week.map((day, dIdx) => {
                          const { formattedDate, countLabel } = formatDayLabel(day);
                          const isSelected = selectedDay?.date === day.date;
                          return (
                            <button
                              key={`d-${day.date}-${dIdx}`}
                              type="button"
                              role="gridcell"
                              aria-label={`${countLabel} (${formattedDate})`}
                              aria-pressed={isSelected}
                              onClick={() => setSelectedDay(day)}
                              onFocus={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setSelectedDay(day);
                                setHoveredDay({
                                  date: day.date,
                                  count: day.count,
                                  x: rect.left + rect.width / 2,
                                  y: rect.top,
                                });
                              }}
                              onBlur={() => setHoveredDay(null)}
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
                                "w-full aspect-square rounded-[2px] sm:rounded-[3px] border transition-transform hover:scale-125 focus-visible:scale-125 focus-visible:z-20 cursor-pointer p-0",
                                isSelected && "ring-2 ring-sky-600 dark:ring-sky-400",
                                getLevelColorClass(day.level)
                              )}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Selected Day Readout (Touch/Keyboard Friendly) + Legend Scale */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-mono-border-subtle/70 text-xs">
              <div className="text-slate-600 dark:text-slate-300 font-sans">
                {selectedDay ? (
                  <span>
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      {formatDayLabel(selectedDay).countLabel}
                    </strong>{" "}
                    · {formatDayLabel(selectedDay).formattedDate}
                  </span>
                ) : (
                  <span>
                    {isId
                      ? "Ketuk atau arahkan kursor ke kotak untuk detail harian"
                      : "Tap, focus, or hover a day cell to inspect commits"}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-geist font-medium text-slate-600 dark:text-slate-400 self-end sm:self-auto">
                <span>{isId ? "Kurang" : "Less"}</span>
                <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-500/20 border border-sky-500/35" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-500/45 border border-sky-500/60" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-600/80 border border-sky-600" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-700 dark:bg-sky-400 border border-sky-800 dark:border-sky-300" aria-hidden="true" />
                <span>{isId ? "Sering" : "More"}</span>
              </div>
            </div>

            <FloatingTooltip
              isOpen={Boolean(hoveredDay)}
              x={hoveredDay?.x || 0}
              y={hoveredDay?.y || 0}
              side="top"
              content={
                hoveredDay ? (
                  <div className="flex flex-col items-center gap-0.5 text-center font-geist">
                    <span className="font-bold text-white text-[11px]">
                      {formatDayLabel(hoveredDay).countLabel}
                    </span>
                    <span className="text-[10px] text-slate-300">
                      {formatDayLabel(hoveredDay).formattedDate}
                    </span>
                  </div>
                ) : null
              }
            />
          </div>

          {/* TOP LANGUAGES BREAKDOWN BAR */}
          {data?.stats?.topLanguages && data.stats.topLanguages.length > 0 && (
            <div className="mt-6 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  {isId ? "Distribusi Bahasa Pemrograman" : "Top Repository Languages"}
                </span>
                <span className="text-xs font-sans text-slate-600 dark:text-slate-400">
                  {isId ? "Berdasarkan repositori aktif" : "Across active public repositories"}
                </span>
              </div>

              <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800 p-0.5 gap-0.5">
                {data.stats.topLanguages.map((lang) => (
                  <div
                    key={lang.name}
                    style={{
                      width: `${lang.percentage}%`,
                      backgroundColor: LANGUAGE_COLORS[lang.name] || "#0284c7",
                    }}
                    className="h-full rounded-xs transition-opacity hover:opacity-80"
                    title={`${lang.name}: ${lang.percentage}%`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-sans">
                {data.stats.topLanguages.map((lang) => (
                  <div key={lang.name} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: LANGUAGE_COLORS[lang.name] || "#0284c7",
                      }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {lang.name}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400 text-xs">
                      ({lang.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RECENT PUBLIC REPOSITORIES */}
          {data?.recentRepos && data.recentRepos.length > 0 && (
            <div className="mt-6 pt-6 border-t border-mono-border-subtle flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  {isId ? "Repositori Publik Terbaru" : "Recent Public Repositories"}
                </span>
                <a
                  href={`https://github.com/${username}?tab=repositories`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 min-h-[40px] px-2 -mr-2 text-xs font-sans font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4"
                >
                  <span>{isId ? "Lihat Semua Repositori" : "View All Repositories"}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.recentRepos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-4 rounded-xl bg-mono-surface-muted border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors font-geist truncate">
                          {repo.name}
                        </h4>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0" aria-hidden="true" />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1 font-sans leading-relaxed">
                        {repo.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 mt-3 text-xs font-geist font-medium text-slate-600 dark:text-slate-400">
                      {repo.language && (
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: LANGUAGE_COLORS[repo.language] || "#0284c7",
                            }}
                            aria-hidden="true"
                          />
                          <span>{repo.language}</span>
                        </span>
                      )}
                      {repo.stars > 0 && (
                        <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                          <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>{repo.stars}</span>
                        </span>
                      )}
                      {repo.forks > 0 && (
                        <span className="flex items-center gap-1">
                          <GitFork className="w-3 h-3" aria-hidden="true" />
                          <span>{repo.forks}</span>
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
