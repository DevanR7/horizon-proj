"use client";

import React from "react";
import type { ExperienceItemDTO } from "../types";
import { ExperienceTimelineSection } from "./ExperienceTimelineSection";

export interface WorkTimelineSectionProps {
  workExperiences: ExperienceItemDTO[];
  expandedCards: Set<number>;
  toggleCard: (id: number) => void;
  toggleCategory?: (items: ExperienceItemDTO[]) => void;
  customTitle?: string;
  customSubtitle?: string;
}

export function WorkTimelineSection({
  workExperiences,
  expandedCards,
  toggleCard,
  customTitle,
}: WorkTimelineSectionProps) {
  return (
    <ExperienceTimelineSection
      title={customTitle || "Pengalaman Kerja Penuh Waktu"}
      items={workExperiences}
      expandedCards={expandedCards}
      toggleCard={toggleCard}
      categoryKey="kerja"
    />
  );
}

export default WorkTimelineSection;
