"use client";

import React, { ReactNode } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface PublicPageHeaderProps {
  tag?: string;
  badge?: string | ReactNode;
  title: string | ReactNode;
  description?: string | ReactNode;
  actions?: ReactNode;
  metadata?: ReactNode;
  className?: string;
  align?: "left" | "center";
}

/**
 * PublicPageHeader:
 * Unified, clean, and elegant header component for all public pages.
 * Replaces noisy beacons, blinking dots, and over-engineered strips with
 * timeless, editorial typography and subtle, restrained accents.
 */
export function PublicPageHeader({
  tag,
  badge,
  title,
  description,
  actions,
  metadata,
  className = "",
  align = "left",
}: PublicPageHeaderProps) {
  const isCenter = align === "center";

  return (
    <ScrollReveal direction="up" distance={16} delay={0}>
      <header className={`mb-8 sm:mb-12 ${className}`}>
        {/* Top Tag & Optional Clean Badge / Metadata */}
        <div
          className={`flex flex-wrap items-center gap-3 mb-3.5 ${
            isCenter ? "justify-center" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {tag && (
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-[0.2em]">
                {tag}
              </span>
            )}

            {badge && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#C29B72]/10 dark:bg-[#C29B72]/15 text-[#8f663c] dark:text-[#e9bf93] border border-[#C29B72]/20">
                {badge}
              </span>
            )}
          </div>

          {metadata && (
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-mono">
              {metadata}
            </div>
          )}
        </div>

        {/* Main Heading & Description */}
        <div className={`max-w-4xl ${isCenter ? "mx-auto text-center" : ""}`}>
          <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] leading-[1.12] mb-4">
            {title}
          </h1>

          {description && (
            <p className="text-sm sm:text-base lg:text-lg text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed max-w-3xl">
              {description}
            </p>
          )}

          {actions && (
            <div className={`mt-6 flex flex-wrap items-center gap-3 ${isCenter ? "justify-center" : ""}`}>
              {actions}
            </div>
          )}
        </div>
      </header>
    </ScrollReveal>
  );
}

export default PublicPageHeader;
