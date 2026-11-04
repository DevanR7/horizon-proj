"use client";

import React from "react";
import type { ExperienceItemDTO } from "../types";
import { ExperienceTimelineSection } from "./ExperienceTimelineSection";

export interface OrganizationTimelineSectionProps {
  organizationExperiences: ExperienceItemDTO[];
  expandedCards?: Set<number>;
  toggleCard?: (id: number) => void;
  customTitle?: string;
}

export function OrganizationTimelineSection({
  organizationExperiences,
  expandedCards,
  toggleCard,
  customTitle,
}: OrganizationTimelineSectionProps) {
  return (
    <ExperienceTimelineSection
      title={customTitle || "Riwayat Kepemimpinan & Organisasi"}
      items={organizationExperiences}
      expandedCards={expandedCards}
      toggleCard={toggleCard}
      categoryKey="organisasi"
    />
  );
}

export default OrganizationTimelineSection;
