"use client";

import React from "react";
import { Download } from "lucide-react";
import { T } from "@/context/LanguageContext";
import { PublicPageHeader } from "@/components/portfolio/ui";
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
    <PublicPageHeader
      tag={activeTag}
      badge={activeBadge || undefined}
      title={activeHeading}
      description={activeDesc}
      actions={
        profile?.cvUrl ? (
          <a
            href={profile.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              <T k="expPage.downloadCv" fallback="Download CV / Resume" />
            </span>
          </a>
        ) : undefined
      }
    />
  );
}

export default ExperienceHeroHeader;
