import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function UsersLoading() {
  return (
    <div className="flex flex-col gap-6 font-sans pb-24 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-36 rounded-md" />
          <LoadingSkeleton className="h-8 w-64 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-96 max-w-full rounded-md" />
        </div>
        <LoadingSkeleton className="h-9 w-40 rounded-xl" />
      </div>

      {/* 2. Stats KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <LoadingSkeleton className="h-4 w-28 rounded-md" />
              <LoadingSkeleton className="w-8 h-8 rounded-xl" />
            </div>
            <LoadingSkeleton className="h-8 w-14 rounded-lg" />
            <LoadingSkeleton className="h-3 w-36 rounded-md" />
          </div>
        ))}
      </div>

      {/* 3. Section Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-[#27272a] pb-3">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-48 rounded-xl" />
          <LoadingSkeleton className="h-9 w-48 rounded-xl" />
        </div>
      </div>

      {/* 4. Active 2FA & Recovery Status Cards */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <LoadingSkeleton className="w-10 h-10 rounded-xl shrink-0" />
          <div className="space-y-1.5">
            <LoadingSkeleton className="h-4 w-40 rounded-md" />
            <LoadingSkeleton className="h-3 w-64 rounded-md" />
          </div>
        </div>
        <LoadingSkeleton className="h-9 w-28 rounded-xl shrink-0" />
      </div>

      {/* 5. Table Search & Records Placeholder */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-[#27272a]">
          <LoadingSkeleton className="h-9 w-72 rounded-xl" />
          <LoadingSkeleton className="h-7 w-24 rounded-md" />
        </div>

        {/* Table Rows */}
        <div className="space-y-3 pt-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b]/60 border border-zinc-100 dark:border-[#27272a] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <LoadingSkeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="space-y-1">
                  <LoadingSkeleton className="h-4 w-36 rounded-md" />
                  <LoadingSkeleton className="h-3 w-48 rounded-md" />
                </div>
              </div>
              <LoadingSkeleton className="h-6 w-24 rounded-full" />
              <LoadingSkeleton className="h-6 w-20 rounded-full" />
              <div className="flex items-center gap-2">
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
