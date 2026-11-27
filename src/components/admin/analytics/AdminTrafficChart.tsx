"use client";

import { useState, useTransition, useEffect } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  LineChart,
  RefreshCw,
  Globe,
  TrendingUp,
} from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { TabSwitcher } from "@/components/ui/Tabs";
import { Tooltip } from "@/components/ui";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminTrafficChartProps {
  initialData: AnalyticsTimeframeData;
  currentTimeframe?: "24h" | "7d" | "30d" | "all";
  onDataChange?: (newData: AnalyticsTimeframeData) => void;
  onLoadingChange?: (isLoading: boolean) => void;
  className?: string;
}

const chartConfig = {
  pageviews: {
    label: "Total Pageviews",
    color: "#800020",
  },
  uniqueVisitors: {
    label: "Unique Visitors",
    color: "#6366f1",
  },
} satisfies ChartConfig;

export function AdminTrafficChart({
  initialData,
  currentTimeframe,
  onDataChange,
  onLoadingChange,
  className = "",
}: AdminTrafficChartProps) {
  const { t } = useLanguage();
  const [data, setData] = useState<AnalyticsTimeframeData>(initialData);
  const [timeframe, setTimeframe] = useState<"24h" | "7d" | "30d" | "all">(
    currentTimeframe || initialData.timeframe || "7d"
  );
  const [chartType, setChartType] = useState<"area" | "bar">("area");
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Synchronize when initialData or currentTimeframe changes
  useEffect(() => {
    setData(initialData);
    if (initialData.timeframe) {
      setTimeframe(initialData.timeframe);
    }
  }, [initialData]);

  useEffect(() => {
    if (currentTimeframe && currentTimeframe !== timeframe) {
      setTimeframe(currentTimeframe);
    }
  }, [currentTimeframe, timeframe]);

  const updateUrlParam = (tf: "24h" | "7d" | "30d" | "all") => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tf === "7d") {
        url.searchParams.delete("range");
      } else {
        url.searchParams.set("range", tf);
      }
      window.history.replaceState(null, "", url.toString());
    }
  };

  const fetchTimeframe = (tf: "24h" | "7d" | "30d" | "all") => {
    setTimeframe(tf);
    updateUrlParam(tf);
    onLoadingChange?.(true);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/analytics?range=${tf}`);
        if (res.ok) {
          const json: AnalyticsTimeframeData = await res.json();
          setData(json);
          onDataChange?.(json);
        }
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        onLoadingChange?.(false);
      }
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    onLoadingChange?.(true);
    try {
      const res = await fetch(`/api/admin/analytics?range=${timeframe}`);
      if (res.ok) {
        const json: AnalyticsTimeframeData = await res.json();
        setData(json);
        onDataChange?.(json);
      }
    } catch (err) {
      console.error("Failed to refresh analytics:", err);
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
        onLoadingChange?.(false);
      }, 500);
    }
  };

  const chartData = data.timeSeries || [];

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md transition-all ${className}`}
    >
      {/* Chart Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-[#27272a]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 dark:bg-[#6b081e]/40 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40">
              <BarChart3 className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">
              <Trans>{t.admin.overview.chartTitle}</Trans>
            </h3>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <Trans>{t.admin.overview.liveTelemetryActive}</Trans>
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-1">
            <Trans>{t.admin.overview.chartDesc}</Trans>{" "}
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {timeframe === "24h"
                ? t.admin.overview.last24Hours
                : timeframe === "7d"
                ? t.admin.overview.last7Days
                : timeframe === "30d"
                ? t.admin.overview.last30Days
                : t.admin.overview.allTime}
            </span>
          </p>
        </div>

        {/* Timeframe Controls & View Toggle Toolbar */}
        <div className="flex items-center flex-wrap sm:flex-nowrap gap-2 self-start xl:self-center">
          {/* Timeframe Selector */}
          <TabSwitcher<"24h" | "7d" | "30d" | "all">
            activeTab={timeframe}
            onChange={(val) => fetchTimeframe(val)}
            size="sm"
            tabs={[
              { id: "24h", label: t.admin.overview.tab24h, disabled: isPending },
              { id: "7d", label: t.admin.overview.tab7d, disabled: isPending },
              { id: "30d", label: t.admin.overview.tab30d, disabled: isPending },
              { id: "all", label: t.admin.overview.tabAll, disabled: isPending },
            ]}
          />

          <div className="hidden sm:block h-6 w-px bg-zinc-200 dark:bg-[#27272a] mx-0.5" />

          {/* Chart Type Toggle & Refresh in one inseparable inline group */}
          <div className="flex items-center gap-2 shrink-0">
            <TabSwitcher<"area" | "bar">
              activeTab={chartType}
              onChange={setChartType}
              size="sm"
              tabs={[
                { id: "area", label: t.admin.overview.chartArea, icon: <LineChart className="w-3.5 h-3.5" /> },
                { id: "bar", label: t.admin.overview.chartBar, icon: <BarChart3 className="w-3.5 h-3.5" /> },
              ]}
            />

            {/* Refresh Button */}
            <Tooltip content={t.admin.overview.refresh || "Segarkan Data"} side="top">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                aria-label={t.admin.overview.refresh || "Segarkan Data"}
                className="h-8 px-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-[#121216] dark:hover:bg-[#1f1f24] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-600 hover:text-zinc-900 dark:text-[#a1a1aa] dark:hover:text-white transition-all shadow-xs flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isRefreshing ? "animate-spin text-[#800020] dark:text-[#ffb2b6]" : ""
                  }`}
                />
                <span className="text-[11px] hidden md:inline">
                  <Trans>{t.admin.overview.refresh}</Trans>
                </span>
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Legend Indicator */}
      <div className="flex items-center gap-4 text-xs mt-4 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#800020] dark:bg-[#ffb2b6]" />
          <span className="text-zinc-600 dark:text-[#a1a1aa] font-medium text-xs">
            <Trans>{t.admin.overview.legendPageviews}</Trans>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" />
          <span className="text-zinc-600 dark:text-[#a1a1aa] font-medium text-xs">
            <Trans>{t.admin.overview.legendVisitors}</Trans>
          </span>
        </div>
      </div>

      {/* Shadcn Chart Container */}
      <div className="w-full pt-2">
        <ChartContainer
          config={chartConfig}
          className="h-[280px] w-full aspect-auto"
        >
          {chartType === "area" ? (
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="fillPageviews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#800020" stopOpacity={0.65} />
                  <stop offset="95%" stopColor="#800020" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="fillUnique" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                className="stroke-zinc-200 dark:stroke-[#27272a]/60"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={20}
                className="text-[10px] font-geist fill-zinc-400 dark:fill-[#71717a]"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-[10px] font-geist fill-zinc-400 dark:fill-[#71717a]"
              />
              <ChartTooltip
                cursor={{
                  stroke: "rgba(128, 0, 32, 0.4)",
                  strokeWidth: 1.5,
                  strokeDasharray: "4 4",
                }}
                content={
                  <ChartTooltipContent
                    labelClassName="font-semibold text-zinc-900 dark:text-white"
                  />
                }
              />
              <Area
                type="monotone"
                dataKey="pageviews"
                stroke="#800020"
                strokeWidth={2.5}
                fill="url(#fillPageviews)"
                fillOpacity={1}
                activeDot={{
                  r: 6,
                  className: "fill-[#800020] dark:fill-[#ffb2b6] stroke-white dark:stroke-[#151518]",
                  strokeWidth: 2,
                }}
              />
              <Area
                type="monotone"
                dataKey="uniqueVisitors"
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="4 3"
                fill="url(#fillUnique)"
                fillOpacity={1}
                activeDot={{
                  r: 5,
                  className: "fill-[#6366f1] stroke-white dark:stroke-[#151518]",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                className="stroke-zinc-200 dark:stroke-[#27272a]/60"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={20}
                className="text-[10px] font-geist fill-zinc-400 dark:fill-[#71717a]"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className="text-[10px] font-geist fill-zinc-400 dark:fill-[#71717a]"
              />
              <ChartTooltip
                cursor={{ fill: "rgba(128, 0, 32, 0.08)" }}
                content={
                  <ChartTooltipContent
                    labelClassName="font-semibold text-zinc-900 dark:text-white"
                  />
                }
              />
              <Bar
                dataKey="pageviews"
                fill="#800020"
                radius={[4, 4, 0, 0]}
                className="fill-[#800020] dark:fill-[#ffb2b6]"
              />
              <Bar
                dataKey="uniqueVisitors"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
                className="fill-[#6366f1]"
              />
            </BarChart>
          )}
        </ChartContainer>
      </div>
    </div>
  );
}
