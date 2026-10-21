"use client";

import React from "react";
import { PublicPageHeader } from "@/components/portfolio/ui";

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

      <PublicPageHeader
        tag={activeTag}
        badge={activeBadge || undefined}
        title={activeHeading}
        description={activeDesc}
      />
    </>
  );
}

export default ContactHeroHeader;
