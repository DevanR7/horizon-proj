import React from "react";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function PartnerDetailLoading() {
  return (
    <div className="w-full space-y-6 select-none animate-fadeIn pb-16">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="space-y-2">
          <LoadingSkeleton className="h-6 w-32 rounded-lg" />
          <div className="flex items-center gap-3">
            <LoadingSkeleton className="h-8 w-56 rounded-xl" />
            <LoadingSkeleton className="h-6 w-24 rounded-full" />
          </div>
          <LoadingSkeleton className="h-3.5 w-80 rounded-md" />
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <LoadingSkeleton className="h-9 w-9 rounded-xl" />
        </div>
      </div>

      {/* Main Grid: Left Details & Right Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Logo & Entity Identity Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <div className="flex items-center gap-4">
              <LoadingSkeleton className="w-20 h-20 rounded-2xl shrink-0" />
              <div className="space-y-2 flex-1">
                <LoadingSkeleton className="h-6 w-48 rounded-lg" />
                <LoadingSkeleton className="h-4 w-36 rounded-md" />
                <LoadingSkeleton className="h-4 w-52 rounded-md" />
              </div>
            </div>
          </div>

          {/* Narrative & Collaboration Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-44 rounded-md" />
            <div className="space-y-2.5 pt-2">
              <LoadingSkeleton className="h-4 w-full rounded-md" />
              <LoadingSkeleton className="h-4 w-5/6 rounded-md" />
              <LoadingSkeleton className="h-4 w-4/6 rounded-md" />
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): System Metadata */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-36 rounded-md" />
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-[#27272a]">
                <LoadingSkeleton className="h-4 w-20 rounded-md" />
                <LoadingSkeleton className="h-4 w-16 rounded-md" />
              </div>
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-[#27272a]">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
              </div>
              <div className="flex justify-between items-center py-2">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
