"use client";

import React from "react";
import type { ExperienceItemDTO } from "../types";
import { ExperienceTimelineSection } from "./ExperienceTimelineSection";

export interface EducationTimelineSectionProps {
  educationExperiences: ExperienceItemDTO[];
  customTitle?: string;
  customSubtitle?: string;
}

export function EducationTimelineSection({
  educationExperiences,
  customTitle,
}: EducationTimelineSectionProps) {
  return (
    <ExperienceTimelineSection
      title={customTitle || "Riwayat Pendidikan Formal"}
      items={educationExperiences}
      categoryKey="pendidikan"
    />
  );
}

export default EducationTimelineSection;
