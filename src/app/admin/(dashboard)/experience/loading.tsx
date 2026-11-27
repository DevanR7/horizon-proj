import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ExperienceLoading() {
  return (
    <div className="flex flex-col gap-6 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-32 rounded-md" />
          <LoadingSkeleton className="h-8 w-60 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-96 max-w-full rounded-md" />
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

      {/* 3. Main Experience Table Skeleton */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-[#27272a]">
          <LoadingSkeleton className="h-9 w-72 max-w-full rounded-xl" />
          <div className="flex items-center gap-2">
            <LoadingSkeleton className="h-8 w-20 rounded-lg" />
            <LoadingSkeleton className="h-8 w-20 rounded-lg" />
            <LoadingSkeleton className="h-8 w-20 rounded-lg" />
          </div>
        </div>

        {/* Rows */}
        <div className="space-y-3 pt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#151518] border border-zinc-100 dark:border-[#27272a] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <LoadingSkeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1 max-w-md">
                  <LoadingSkeleton className="h-4 w-3/5 rounded-md" />
                  <LoadingSkeleton className="h-3 w-2/5 rounded-md" />
                </div>
              </div>
              <LoadingSkeleton className="h-6 w-20 rounded-full shrink-0" />
              <LoadingSkeleton className="h-6 w-24 rounded-md shrink-0" />
              <div className="flex items-center gap-2 shrink-0">
                <LoadingSkeleton className="h-8 w-8 rounded-lg" />
                <LoadingSkeleton className="h-8 w-8 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
