"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface ContactHeroHeaderProps {
  activeTag: string;
  activeBadge?: string | null;
  activeHeading: string;
  activeDesc: string;
}

export function ContactHeroHeader({
  activeTag,
  activeBadge,
  activeHeading,
  activeDesc,
}: ContactHeroHeaderProps) {
  return (
    <>
      {/* Subtle Ambient Radial Highlight */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#C29B72]/[0.08] dark:bg-[#C29B72]/[0.12] blur-[140px] pointer-events-none rounded-full" />

      {/* Header Section */}
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="font-mono text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-widest block">
              {activeTag}
            </span>
            {activeBadge && (
              <span className="font-mono text-xs text-stone-400 dark:text-stone-500 uppercase tracking-wider">
                • {activeBadge}
              </span>
            )}
          </div>
          <h1 className="font-geist text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] leading-[1.15] mb-4">
            {activeHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed">
            {activeDesc}
          </p>
        </div>
      </ScrollReveal>
    </>
  );
}
