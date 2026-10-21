"use client";

import React from "react";
import { PublicPageHeader } from "@/components/portfolio/ui";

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
    <PublicPageHeader
      tag={activeTag}
      badge={activeBadge || undefined}
      title={activeHeading}
      description={activeDesc}
    />
  );
}

export default ProcessHeroHeader;
