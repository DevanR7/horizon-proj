"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface ProcessHeroHeaderProps {
  activeTag: string;
  activeBadge?: string | null;
  activeHeading: string;
  activeDesc: string;
}

export function ProcessHeroHeader({
  activeTag,
  activeBadge,
  activeHeading,
  activeDesc,
}: ProcessHeroHeaderProps) {
  return (
    <ScrollReveal direction="up" distance={20} delay={0}>
      <div className="mb-10 sm:mb-12">
        {/* Top Tag & Status Label */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="font-geist font-semibold text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-widest block">
            {activeTag}
          </span>

          {activeBadge && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C29B72]/10 dark:bg-[#C29B72]/15 border border-[#C29B72]/30 text-[#8f663c] dark:text-[#e9bf93]">
              <span className="w-2 h-2 rounded-full bg-[#C29B72] animate-pulse" />
              <span className="text-[11px] font-geist font-medium tracking-wide">
                {activeBadge}
              </span>
            </div>
          )}
        </div>

        <div className="max-w-3xl">
          <h1 className="font-geist text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] leading-[1.14] mb-4">
            {activeHeading}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed">
            {activeDesc}
          </p>
        </div>
      </div>
    </ScrollReveal>
  );
}
