"use client";

import React, { ReactNode } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { stripHtml } from "@/lib/utils";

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
          <div className="flex flex-wrap items-center gap-2.5 min-w-0 max-w-full">
            {tag && (
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider break-words max-w-full">
                {tag}
              </span>
            )}

            {badge && (
              <span className="inline-flex items-center max-w-full px-2.5 py-0.5 rounded-xl text-[11px] font-geist font-medium leading-snug bg-sky-500/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 whitespace-normal break-words">
                {badge}
              </span>
            )}
          </div>

          {metadata && (
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-geist">
              {metadata}
            </div>
          )}
        </div>

        {/* Main Heading & Description */}
        <div className={`max-w-4xl ${isCenter ? "mx-auto text-center" : ""}`}>
          <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.12] mb-4">
            {title}
          </h1>

          {description &&
            (typeof description === "string" ? (
              stripHtml(description).trim() ? (
                <RichTextContent
                  content={description}
                  defaultAlign={isCenter ? "center" : "left"}
                  hyphenatePlain={false}
                  className={`text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed max-w-3xl ${
                    isCenter ? "mx-auto" : ""
                  }`}
                />
              ) : null
            ) : (
              <div
                className={`text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed max-w-3xl ${
                  isCenter ? "mx-auto" : ""
                }`}
              >
                {description}
              </div>
            ))}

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
