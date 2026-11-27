"use client";

import React from "react";
import { PublicPageHeader } from "@/components/portfolio/ui/PublicPageHeader";

export interface ActivitiesHeroHeaderProps {
  pageTag?: string;
  pageHeading: string;
  pageSubheading: string;
  isId: boolean;
}

export function ActivitiesHeroHeader({
  pageTag,
  pageHeading,
  pageSubheading,
  isId,
}: ActivitiesHeroHeaderProps) {
  const activeTag = pageTag || (isId ? "Organisasi & Komunitas" : "Activities & Leadership");

  return (
    <PublicPageHeader
      tag={activeTag}
      title={pageHeading}
      description={pageSubheading}
      className="mb-8 sm:mb-10"
    />
  );
}
