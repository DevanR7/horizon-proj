"use client";

import { useState, useEffect } from "react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { AdminKpiCards } from "./AdminKpiCards";
import dynamic from "next/dynamic";

const AdminTrafficChart = dynamic(
  () => import("./AdminTrafficChart").then((m) => m.AdminTrafficChart),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] animate-pulse flex items-center justify-center">
        <span className="text-xs text-zinc-400 font-mono">Loading telemetry graph...</span>
      </div>
    ),
  }
);
import { AdminCountryDistribution } from "./AdminCountryDistribution";
import { AdminDeviceBreakdown } from "./AdminDeviceBreakdown";
import { AdminTopPages } from "./AdminTopPages";
import { AdminLiveActivityStream } from "./AdminLiveActivityStream";

interface AdminTrafficSectionProps {
  initialData: AnalyticsTimeframeData;
  initialRange?: "24h" | "7d" | "30d" | "all";
}

export function AdminTrafficSection({
  initialData,
  initialRange = "7d",
}: AdminTrafficSectionProps) {
  const [data, setData] = useState<AnalyticsTimeframeData>(initialData);
  const [timeframe, setTimeframe] = useState<"24h" | "7d" | "30d" | "all">(
    initialRange || initialData.timeframe || "7d"
  );
  const [isUpdating, setIsUpdating] = useState(false);

  // Synchronize internal state when server props update
  useEffect(() => {
    setData(initialData);
    if (initialData.timeframe) {
      setTimeframe(initialData.timeframe);
    }
  }, [initialData]);

  useEffect(() => {
    if (initialRange && initialRange !== timeframe) {
      setTimeframe(initialRange);
    }
  }, [initialRange, timeframe]);

  const handleDataChange = (newData: AnalyticsTimeframeData) => {
    setData(newData);
    if (newData.timeframe) {
      setTimeframe(newData.timeframe);
    }
  };

  return (
    <div
      className={`flex flex-col gap-6 w-full transition-opacity duration-200 ${
        isUpdating ? "opacity-75" : "opacity-100"
      }`}
    >
      {/* 1. Primary Traffic KPIs with active timeframe display */}
      <AdminKpiCards kpis={data.kpis} timeframe={timeframe} />

      {/* 2. Dedicated Statistics Graph Component with Timeframe Selector */}
      <AdminTrafficChart
        initialData={data}
        currentTimeframe={timeframe}
        onDataChange={handleDataChange}
        onLoadingChange={setIsUpdating}
      />

      {/* 3. Global Country Distribution & Hardware Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6">
          <AdminCountryDistribution countries={data.topCountries} />
        </div>
        <div className="lg:col-span-6">
          <AdminDeviceBreakdown
            devices={data.devices}
            browsers={data.browsers}
            operatingSystems={data.operatingSystems}
          />
        </div>
      </div>

      {/* 4. Top Content & Traffic Referrers */}
      <AdminTopPages
        topPages={data.topPages}
        topReferrers={data.topReferrers}
      />

      {/* 5. Live Activity Stream */}
      <AdminLiveActivityStream recentActivity={data.recentActivity} />
    </div>
  );
}
