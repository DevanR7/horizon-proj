import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function BackupLoading() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <div className="space-y-1">
            <LoadingSkeleton className="h-6 w-52 rounded-lg" />
            <LoadingSkeleton className="h-3.5 w-72 rounded-md" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-32 rounded-xl" />
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        </div>
      </div>

      {/* 2. Entity Matrix Grid (Summary Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-2"
          >
            <div className="flex items-center justify-between">
              <LoadingSkeleton className="w-8 h-8 rounded-lg" />
              <LoadingSkeleton className="h-5 w-8 rounded-md" />
            </div>
            <LoadingSkeleton className="h-4 w-24 rounded-md" />
          </div>
        ))}
      </div>

      {/* 3. Action Panels (Export & Restore) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Export Panel */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
          <LoadingSkeleton className="h-6 w-40 rounded-md" />
          <LoadingSkeleton className="h-4 w-full rounded-md" />
          <div className="space-y-3 pt-3">
            <LoadingSkeleton className="h-20 w-full rounded-xl" />
            <LoadingSkeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>

        {/* Restore Panel */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
          <LoadingSkeleton className="h-6 w-44 rounded-md" />
          <LoadingSkeleton className="h-4 w-full rounded-md" />
          <div className="space-y-3 pt-3">
            <LoadingSkeleton className="h-36 w-full rounded-xl" />
            <LoadingSkeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
