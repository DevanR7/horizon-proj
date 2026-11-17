import React from "react";
import { LoadingSkeleton, SkeletonStat } from "@/components/ui/Loading";

export default function AdminLoading() {
  return (
    <div className="space-y-8 animate-fadeIn select-none">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-2">
          <LoadingSkeleton className="h-8 w-64 rounded-xl" />
          <LoadingSkeleton className="h-4 w-96 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-32 rounded-xl" />
        </div>
      </div>

      {/* KPI Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <SkeletonStat key={idx} />
        ))}
      </div>

      {/* Main Content Skeleton (Card & Table Placeholder) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
          <div className="space-y-2">
            <LoadingSkeleton className="h-5 w-48 rounded-lg" />
            <LoadingSkeleton className="h-3.5 w-72 rounded-md" />
          </div>
          <LoadingSkeleton className="h-8 w-24 rounded-lg" />
        </div>

        {/* Rows Shimmer */}
        <div className="space-y-3.5 pt-2">
          {Array.from({ length: 4 }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b]/70 border border-zinc-100 dark:border-[#27272a] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 flex-1">
                <LoadingSkeleton variant="rounded" className="w-10 h-10 rounded-lg shrink-0" />
                <div className="space-y-1.5 flex-1 max-w-md">
                  <LoadingSkeleton className="h-4 w-2/3 rounded-md" />
                  <LoadingSkeleton className="h-3 w-1/2 rounded-md" />
                </div>
              </div>
              <LoadingSkeleton className="h-6 w-20 rounded-full" />
              <div className="flex items-center gap-2">
                <LoadingSkeleton className="h-7 w-7 rounded-lg" />
                <LoadingSkeleton className="h-7 w-7 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
