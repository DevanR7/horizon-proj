import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function AdminLoading() {
  return (
    <div className="space-y-6 select-none animate-fadeIn w-full">
      {/* Universal Page Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-2">
          <LoadingSkeleton className="h-8 w-56 rounded-xl" />
          <LoadingSkeleton className="h-4 w-80 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-32 rounded-xl" />
        </div>
      </div>

      {/* Main Content Area: Responsive Card Shimmer */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-6">
        {/* Toolbar Placeholder */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-[#27272a]">
          <div className="space-y-2">
            <LoadingSkeleton className="h-5 w-48 rounded-lg" />
            <LoadingSkeleton className="h-3.5 w-64 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <LoadingSkeleton className="h-9 w-32 rounded-lg" />
            <LoadingSkeleton className="h-9 w-24 rounded-lg" />
          </div>
        </div>

        {/* Content Rows Placeholder */}
        <div className="space-y-3 pt-2">
          {Array.from({ length: 5 }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b]/70 border border-zinc-100 dark:border-[#27272a] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <LoadingSkeleton variant="rounded" className="w-10 h-10 rounded-lg shrink-0" />
                <div className="space-y-1.5 flex-1 max-w-md">
                  <LoadingSkeleton className="h-4 w-2/3 rounded-md" />
                  <LoadingSkeleton className="h-3 w-1/2 rounded-md" />
                </div>
              </div>
              <LoadingSkeleton className="h-6 w-20 rounded-full shrink-0" />
              <div className="flex items-center gap-2 shrink-0">
                <LoadingSkeleton className="h-8 w-8 rounded-lg" />
                <LoadingSkeleton className="h-8 w-8 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
