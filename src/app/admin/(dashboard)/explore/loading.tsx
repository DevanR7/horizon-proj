import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ExploreLoading() {
  return (
    <div className="flex flex-col gap-6 font-sans pb-32 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-32 rounded-md" />
          <LoadingSkeleton className="h-8 w-56 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-96 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
          <LoadingSkeleton className="h-9 w-32 rounded-xl" />
        </div>
      </div>

      {/* 2. Stats KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <LoadingSkeleton className="h-4 w-28 rounded-md" />
              <LoadingSkeleton className="w-8 h-8 rounded-xl" />
            </div>
            <LoadingSkeleton className="h-8 w-14 rounded-lg" />
            <LoadingSkeleton className="h-3 w-36 rounded-md" />
          </div>
        ))}
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <LoadingSkeleton className="h-9 w-72 max-w-full rounded-xl" />
        <div className="flex items-center gap-2">
          <LoadingSkeleton className="h-8 w-20 rounded-lg" />
          <LoadingSkeleton className="h-8 w-20 rounded-lg" />
          <LoadingSkeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>

      {/* 4. Grid of Explore Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <LoadingSkeleton className="w-9 h-9 rounded-xl shrink-0" />
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
              </div>
              <LoadingSkeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="space-y-2">
              <LoadingSkeleton className="h-5 w-3/4 rounded-md" />
              <LoadingSkeleton className="h-3.5 w-full rounded-md" />
              <LoadingSkeleton className="h-3.5 w-5/6 rounded-md" />
            </div>
            <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between">
              <LoadingSkeleton className="h-4 w-20 rounded-md" />
              <div className="flex items-center gap-1.5">
                <LoadingSkeleton className="h-7 w-7 rounded-lg" />
                <LoadingSkeleton className="h-7 w-7 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
