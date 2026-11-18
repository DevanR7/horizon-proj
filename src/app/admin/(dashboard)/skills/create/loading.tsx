import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function SkillFormLoading() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto select-none animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <div className="space-y-1">
            <LoadingSkeleton className="h-6 w-44 rounded-lg" />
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
        {/* Main Form Fields (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Identity & Icon */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-36 rounded-md" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>

          {/* Proficiency & Order */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-40 rounded-md" />
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <LoadingSkeleton className="h-8 w-full rounded-lg" />
            </div>
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-24 rounded-md" />
              <LoadingSkeleton className="h-24 w-full rounded-xl" />
            </div>
          </div>
        </div>

        {/* Sidebar Settings (1 Col) */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-32 rounded-md" />
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-28 w-full rounded-xl" />
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
            </div>
            <div className="pt-4 border-t border-zinc-100 dark:border-[#27272a] space-y-3">
              <div className="flex justify-between items-center">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-6 w-11 rounded-full" />
              </div>
              <div className="flex justify-between items-center">
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
                <LoadingSkeleton className="h-6 w-16 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
