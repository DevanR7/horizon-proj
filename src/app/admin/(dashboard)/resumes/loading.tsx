import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ResumesLoading() {
  return (
    <div className="flex flex-col gap-6 font-sans pb-32 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-36 rounded-md" />
          <LoadingSkeleton className="h-8 w-60 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-96 max-w-full rounded-md" />
        </div>
        <LoadingSkeleton className="h-9 w-36 rounded-xl" />
      </div>

      {/* 2. Security & Active Primary Info Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-center gap-3.5">
          <LoadingSkeleton className="w-10 h-10 rounded-xl shrink-0" />
          <div className="space-y-1.5 flex-1 min-w-0">
            <LoadingSkeleton className="h-4 w-36 rounded-md" />
            <LoadingSkeleton className="h-3 w-56 rounded-md" />
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <LoadingSkeleton className="w-10 h-10 rounded-xl shrink-0" />
            <div className="space-y-1.5">
              <LoadingSkeleton className="h-3 w-28 rounded-md" />
              <LoadingSkeleton className="h-4 w-48 rounded-md" />
            </div>
          </div>
          <LoadingSkeleton className="h-4 w-20 rounded-md shrink-0" />
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <LoadingSkeleton className="h-10 w-72 rounded-xl" />
        <div className="flex items-center gap-2">
          <LoadingSkeleton className="h-8 w-24 rounded-full" />
          <LoadingSkeleton className="h-8 w-20 rounded-full" />
          <LoadingSkeleton className="h-8 w-20 rounded-full" />
        </div>
      </div>

      {/* 4. Grid of Resume Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-4"
          >
            {/* Card Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <LoadingSkeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="space-y-1">
                  <LoadingSkeleton className="h-4 w-32 rounded-md" />
                  <LoadingSkeleton className="h-3 w-20 rounded-md" />
                </div>
              </div>
              <LoadingSkeleton className="h-6 w-16 rounded-full" />
            </div>

            {/* Preview Frame Placeholder */}
            <LoadingSkeleton className="h-40 w-full rounded-xl" />

            {/* Card Footer Actions */}
            <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between">
              <LoadingSkeleton className="h-4 w-24 rounded-md" />
              <div className="flex items-center gap-1.5">
                <LoadingSkeleton className="h-8 w-8 rounded-lg" />
                <LoadingSkeleton className="h-8 w-8 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
