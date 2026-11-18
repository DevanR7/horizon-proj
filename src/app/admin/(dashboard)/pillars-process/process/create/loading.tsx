import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProcessStepFormLoading() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 select-none animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <div className="space-y-1">
            <LoadingSkeleton className="h-6 w-48 rounded-lg" />
            <LoadingSkeleton className="h-3.5 w-64 rounded-md" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-32 rounded-xl" />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Identity & Step Number */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-40 rounded-md" />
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

          {/* Narrative & Practices Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-44 rounded-md" />
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <LoadingSkeleton className="h-24 w-full rounded-xl" />
            </div>
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-36 rounded-md" />
              <LoadingSkeleton className="h-16 w-full rounded-xl" />
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-32 rounded-md" />
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-32 w-full rounded-xl" />
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
