"use client";

import React from "react";
import { ExperienceTimelineCard } from "./ExperienceTimelineCard";
import type { ExperienceItemDTO } from "../types";

export interface WorkTimelineCardProps {
  item: ExperienceItemDTO;
  idx: number;
  totalItems: number;
  isExpanded: boolean;
  toggleCard: (id: number) => void;
}

export { getEmploymentLabel } from "./ExperienceTimelineCard";

export function WorkTimelineCard(props: WorkTimelineCardProps) {
  return <ExperienceTimelineCard {...props} />;
}

export default WorkTimelineCard;
