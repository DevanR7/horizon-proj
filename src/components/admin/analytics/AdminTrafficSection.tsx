"use client";

import { useState } from "react";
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
}

export function AdminTrafficSection({ initialData }: AdminTrafficSectionProps) {
  const [data, setData] = useState<AnalyticsTimeframeData>(initialData);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* 1. Primary Traffic KPIs */}
      <AdminKpiCards kpis={data.kpis} />

      {/* 2. Dedicated Shadcn Statistics Graph Component */}
      <AdminTrafficChart
        initialData={initialData}
        onDataChange={(newData) => setData(newData)}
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
