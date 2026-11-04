"use client";

import React from "react";
import type { ExperienceItemDTO } from "../types";
import { ExperienceTimelineSection } from "./ExperienceTimelineSection";

export interface InternshipGridSectionProps {
  internshipExperiences: ExperienceItemDTO[];
  customTitle?: string;
  customSubtitle?: string;
}

export function InternshipGridSection({
  internshipExperiences,
  customTitle,
}: InternshipGridSectionProps) {
  return (
    <ExperienceTimelineSection
      title={customTitle || "Pengalaman Magang & Riset Teknis"}
      items={internshipExperiences}
      categoryKey="intern"
    />
  );
}

export default InternshipGridSection;
