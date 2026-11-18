import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProfileOverviewLoading() {
  return (
    <div className="flex flex-col gap-6 font-sans pb-24 select-none animate-fadeIn">
      {/* 1. Header Bar */}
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
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      {/* 2. Connected Public Headers Section */}
      <div className="space-y-3">
        <LoadingSkeleton className="h-5 w-48 rounded-md" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] space-y-3">
            <div className="flex items-center gap-3">
              <LoadingSkeleton className="w-9 h-9 rounded-xl shrink-0" />
              <div className="space-y-1.5 flex-1">
                <LoadingSkeleton className="h-4 w-32 rounded-md" />
                <LoadingSkeleton className="h-3.5 w-48 rounded-md" />
              </div>
            </div>
            <LoadingSkeleton className="h-10 w-full rounded-xl mt-2" />
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] space-y-3">
            <div className="flex items-center gap-3">
              <LoadingSkeleton className="w-9 h-9 rounded-xl shrink-0" />
              <div className="space-y-1.5 flex-1">
                <LoadingSkeleton className="h-4 w-36 rounded-md" />
                <LoadingSkeleton className="h-3.5 w-52 rounded-md" />
              </div>
            </div>
            <LoadingSkeleton className="h-10 w-full rounded-xl mt-2" />
          </div>
        </div>
      </div>

      {/* 3. Hero Identity & Contact Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Hero Identity & Bio */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-zinc-100 dark:border-[#27272a]">
              <LoadingSkeleton className="w-16 h-16 rounded-full shrink-0" />
              <div className="space-y-2 flex-1">
                <LoadingSkeleton className="h-5 w-44 rounded-md" />
                <LoadingSkeleton className="h-4 w-60 rounded-md" />
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-5/6 rounded-md" />
              <LoadingSkeleton className="h-4 w-2/3 rounded-md" />
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Security & Status */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-36 rounded-md" />
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
              <LoadingSkeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
