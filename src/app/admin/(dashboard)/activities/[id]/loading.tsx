import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ActivityDetailLoading() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto select-none animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <LoadingSkeleton className="h-6 w-32 rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <LoadingSkeleton className="h-9 w-9 rounded-xl" />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <div className="flex items-center gap-4">
              <LoadingSkeleton className="w-14 h-14 rounded-2xl shrink-0" />
              <div className="space-y-2 flex-1">
                <LoadingSkeleton className="h-7 w-2/3 rounded-lg" />
                <LoadingSkeleton className="h-4 w-1/3 rounded-md" />
              </div>
            </div>
            <div className="space-y-2 pt-4 border-t border-zinc-100 dark:border-[#27272a]">
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-5/6 rounded-md" />
              <LoadingSkeleton className="h-4 w-4/6 rounded-md" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-28 rounded-md" />
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-[#27272a]">
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
              </div>
              <div className="flex justify-between items-center py-2">
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
