import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function MessagesLoading() {
  return (
    <div className="flex flex-col gap-7 font-sans pb-24 select-none animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-1.5">
          <LoadingSkeleton className="h-4 w-32 rounded-md" />
          <LoadingSkeleton className="h-8 w-56 rounded-xl" />
          <LoadingSkeleton className="h-3.5 w-80 max-w-full rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-36 rounded-xl" />
        </div>
      </div>

      {/* 2. Contact Page Public Header Management Skeleton */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <LoadingSkeleton className="w-9 h-9 rounded-xl shrink-0" />
          <div className="space-y-1.5">
            <LoadingSkeleton className="h-4 w-44 rounded-md" />
            <LoadingSkeleton className="h-3 w-64 rounded-md" />
          </div>
        </div>
        <LoadingSkeleton className="h-8 w-24 rounded-lg shrink-0" />
      </div>

      {/* 3. Stats KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <LoadingSkeleton className="h-4 w-28 rounded-md" />
              <LoadingSkeleton className="w-8 h-8 rounded-xl" />
            </div>
            <LoadingSkeleton className="h-8 w-16 rounded-lg" />
            <LoadingSkeleton className="h-3 w-40 rounded-md" />
          </div>
        ))}
      </div>

      {/* 4. Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* Left Column: Messages List (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Filter Bar Placeholder */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <LoadingSkeleton className="h-8 flex-1 rounded-xl" />
              <LoadingSkeleton className="h-8 w-24 rounded-xl" />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <LoadingSkeleton className="h-7 w-20 rounded-full" />
              <LoadingSkeleton className="h-7 w-24 rounded-full" />
              <LoadingSkeleton className="h-7 w-20 rounded-full" />
            </div>
          </div>

          {/* Messages List Items */}
          <div className="flex flex-col gap-2.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <LoadingSkeleton className="h-4 w-32 rounded-md" />
                  <LoadingSkeleton className="h-3 w-16 rounded-md" />
                </div>
                <LoadingSkeleton className="h-3.5 w-48 rounded-md" />
                <LoadingSkeleton className="h-3 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Message Reader Pane (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-5 border-b border-zinc-100 dark:border-[#27272a]">
            <div className="flex items-center gap-3">
              <LoadingSkeleton className="w-11 h-11 rounded-2xl shrink-0" />
              <div className="space-y-1.5">
                <LoadingSkeleton className="h-5 w-40 rounded-md" />
                <LoadingSkeleton className="h-3.5 w-52 rounded-md" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LoadingSkeleton className="h-8 w-20 rounded-lg" />
              <LoadingSkeleton className="h-8 w-8 rounded-lg" />
            </div>
          </div>

          <div className="space-y-3">
            <LoadingSkeleton className="h-6 w-3/4 rounded-md" />
            <LoadingSkeleton className="h-4 w-full rounded-md" />
            <LoadingSkeleton className="h-4 w-full rounded-md" />
            <LoadingSkeleton className="h-4 w-5/6 rounded-md" />
            <LoadingSkeleton className="h-4 w-2/3 rounded-md" />
          </div>

          <div className="pt-6 border-t border-zinc-100 dark:border-[#27272a] flex items-center gap-3">
            <LoadingSkeleton className="h-9 w-28 rounded-xl" />
            <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
