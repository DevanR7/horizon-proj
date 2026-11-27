import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function SocialLoading() {
  return (
    <div className="flex flex-col gap-6 font-sans pb-32 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-36 rounded-md" />
          <LoadingSkeleton className="h-8 w-60 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-96 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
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

      {/* 3. Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-[#27272a] pb-3">
        <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        <LoadingSkeleton className="h-9 w-36 rounded-xl" />
      </div>

      {/* 4. Tab Content Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-5">
        <div className="space-y-1.5 pb-4 border-b border-zinc-100 dark:border-[#27272a]">
          <LoadingSkeleton className="h-5 w-44 rounded-md" />
          <LoadingSkeleton className="h-3.5 w-72 rounded-md" />
        </div>

        {/* Input Rows Placeholder */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b]/60 border border-zinc-100 dark:border-[#27272a] space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LoadingSkeleton className="w-5 h-5 rounded-md" />
                  <LoadingSkeleton className="h-4 w-24 rounded-md" />
                </div>
                <LoadingSkeleton className="h-5 w-10 rounded-full" />
              </div>
              <LoadingSkeleton className="h-9 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
