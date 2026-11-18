import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ExperienceFormLoading() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto select-none animate-fadeIn pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <div className="space-y-1">
            <LoadingSkeleton className="h-6 w-48 rounded-lg" />
            <LoadingSkeleton className="h-3.5 w-60 rounded-md" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <LoadingSkeleton className="h-9 w-32 rounded-xl" />
        </div>
      </div>

      {/* Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Basic Info */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-40 rounded-md" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>

          {/* Card 2: Period & Status */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-36 rounded-md" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
          </div>

          {/* Card 3: Narrative */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-48 rounded-md" />
            <LoadingSkeleton className="h-32 w-full rounded-xl" />
          </div>
        </div>

        {/* Right Column (1 Col): Publishing Sidebar */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-32 rounded-md" />
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-16 w-full rounded-xl" />
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
