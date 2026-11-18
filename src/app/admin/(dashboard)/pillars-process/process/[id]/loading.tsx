import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProcessStepDetailLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl">
          <div className="flex items-center gap-2">
            <LoadingSkeleton className="h-6 w-24 rounded-lg" />
            <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
            <LoadingSkeleton className="h-4 w-36 rounded-md" />
          </div>
          <LoadingSkeleton className="h-9 w-2/3 rounded-xl mt-1" />
          <LoadingSkeleton className="h-4 w-1/2 rounded-md" />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
        </div>
      </div>

      {/* 2. Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Identity & Phase Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
              <div className="flex items-center gap-3">
                <LoadingSkeleton className="w-12 h-12 rounded-xl shrink-0" />
                <div className="space-y-1.5">
                  <LoadingSkeleton className="h-5 w-44 rounded-md" />
                  <LoadingSkeleton className="h-3.5 w-24 rounded-md" />
                </div>
              </div>
              <LoadingSkeleton className="h-6 w-20 rounded-full" />
            </div>

            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-5/6 rounded-md" />
            </div>

            {/* Deliverables / Practices */}
            <div className="pt-2 space-y-2">
              <LoadingSkeleton className="h-4 w-36 rounded-md" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <LoadingSkeleton className="h-16 w-full rounded-xl" />
                <LoadingSkeleton className="h-16 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-36 rounded-md" />
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-4 w-12 rounded-md" />
              </div>
              <div className="flex justify-between items-center">
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
