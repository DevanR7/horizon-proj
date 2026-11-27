import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function FaqLoading() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto pb-12 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-32 rounded-md" />
          <LoadingSkeleton className="h-8 w-64 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-96 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        </div>
      </div>

      {/* 2. Section Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-[#27272a] pb-3">
        <LoadingSkeleton className="h-9 w-52 rounded-xl" />
        <LoadingSkeleton className="h-9 w-52 rounded-xl" />
      </div>

      {/* 3. Search & Category Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <LoadingSkeleton className="h-9 w-80 max-w-full rounded-xl" />
        <div className="flex items-center gap-2">
          <LoadingSkeleton className="h-8 w-24 rounded-lg" />
          <LoadingSkeleton className="h-8 w-24 rounded-lg" />
          <LoadingSkeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>

      {/* 4. Accordion List Items */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <LoadingSkeleton className="w-5 h-5 rounded-md shrink-0" />
                <LoadingSkeleton className="h-5 w-2/3 rounded-md" />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <LoadingSkeleton className="h-6 w-20 rounded-full" />
                <LoadingSkeleton className="h-7 w-7 rounded-lg" />
                <LoadingSkeleton className="h-7 w-7 rounded-lg" />
              </div>
            </div>
            <LoadingSkeleton className="h-3.5 w-full rounded-md" />
            <LoadingSkeleton className="h-3.5 w-4/5 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
