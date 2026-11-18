import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProjectDetailLoading() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto select-none animate-fadeIn">
      {/* Top Navigation & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <LoadingSkeleton className="h-6 w-32 rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-9 rounded-xl" />
        </div>
      </div>

      {/* Hero Banner / Cover Placeholder */}
      <div className="w-full h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden border border-zinc-200 dark:border-[#27272a]">
        <LoadingSkeleton className="w-full h-full rounded-2xl" />
      </div>

      {/* Main Grid: Left Content (2 Cols) & Right Metadata (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Title & Descriptions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-8 w-3/4 rounded-xl" />
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-5/6 rounded-md" />
              <LoadingSkeleton className="h-4 w-4/6 rounded-md" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-6 w-40 rounded-lg" />
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-3/4 rounded-md" />
              <LoadingSkeleton className="h-4 w-2/3 rounded-md" />
            </div>
          </div>
        </div>

        {/* Right Column: Metadata & Tech Stacks */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-32 rounded-lg" />
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-[#27272a]">
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
              </div>
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-[#27272a]">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
              </div>
              <div className="flex justify-between items-center py-2">
                <LoadingSkeleton className="h-4 w-16 rounded-md" />
                <LoadingSkeleton className="h-4 w-32 rounded-md" />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-[#27272a] space-y-3">
              <LoadingSkeleton className="h-4 w-24 rounded-md" />
              <div className="flex flex-wrap gap-2">
                <LoadingSkeleton className="h-6 w-16 rounded-full" />
                <LoadingSkeleton className="h-6 w-20 rounded-full" />
                <LoadingSkeleton className="h-6 w-14 rounded-full" />
                <LoadingSkeleton className="h-6 w-18 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
