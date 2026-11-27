import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProjectsLoading() {
  return (
    <div className="flex flex-col gap-6 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-8 w-56 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-80 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        </div>
      </div>

      {/* Page Header Card Skeleton */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <LoadingSkeleton className="w-9 h-9 rounded-xl shrink-0" />
          <div className="space-y-1.5">
            <LoadingSkeleton className="h-4 w-44 rounded-md" />
            <LoadingSkeleton className="h-3 w-64 rounded-md" />
          </div>
        </div>
        <LoadingSkeleton className="h-8 w-24 rounded-lg shrink-0" />
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <LoadingSkeleton className="h-4 w-24 rounded-md" />
              <LoadingSkeleton className="w-8 h-8 rounded-xl" />
            </div>
            <LoadingSkeleton className="h-8 w-14 rounded-lg" />
            <LoadingSkeleton className="h-3 w-32 rounded-md" />
          </div>
        ))}
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <LoadingSkeleton className="h-9 w-72 max-w-full rounded-xl" />
        <div className="flex items-center gap-2">
          <LoadingSkeleton className="h-8 w-24 rounded-lg" />
          <LoadingSkeleton className="h-8 w-24 rounded-lg" />
          <LoadingSkeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>

      {/* 4. Table Rows Placeholder */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b]/60 border border-zinc-100 dark:border-[#27272a] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
              <LoadingSkeleton className="w-14 h-12 rounded-xl shrink-0" />
              <div className="space-y-1.5 flex-1 max-w-md">
                <LoadingSkeleton className="h-4 w-3/4 rounded-md" />
                <LoadingSkeleton className="h-3 w-1/2 rounded-md" />
              </div>
            </div>
            <LoadingSkeleton className="h-6 w-20 rounded-full shrink-0" />
            <LoadingSkeleton className="h-6 w-16 rounded-full shrink-0" />
            <div className="flex items-center gap-2 shrink-0">
              <LoadingSkeleton className="h-8 w-8 rounded-lg" />
              <LoadingSkeleton className="h-8 w-8 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
