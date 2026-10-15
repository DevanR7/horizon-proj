"use client";

import React from "react";
import { Download } from "lucide-react";
import { T } from "@/context/LanguageContext";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { ProfileDTO } from "../types";

export interface ExperienceHeroHeaderProps {
  activeTag: string;
  activeBadge?: string;
  activeHeading: string;
  activeDesc: string;
  profile: ProfileDTO | null;
}

export function ExperienceHeroHeader({
  activeTag,
  activeBadge,
  activeHeading,
  activeDesc,
  profile,
}: ExperienceHeroHeaderProps) {
  return (
    <ScrollReveal direction="up" distance={20} delay={0}>
      <div className="mb-10">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="font-geist font-semibold text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-widest block">
            {activeTag}
          </span>
          {activeBadge && (
            <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              • {activeBadge}
            </span>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-4xl">
            <h1 className="font-geist text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.1] mb-5">
              {activeHeading}
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 font-light leading-relaxed max-w-3xl">
              {activeDesc}
            </p>
          </div>

          {/* Action Buttons: CV Download & Inquire */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {profile?.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 shadow-sm transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  <T k="expPage.downloadCv" fallback="Download CV / Resume" />
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}
