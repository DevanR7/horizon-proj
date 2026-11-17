"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  type ExperienceItemDTO,
  getSectionYearSpan,
} from "../types";
import { ExperienceTimelineCard } from "./ExperienceTimelineCard";

export interface ExperienceTimelineSectionProps {
  title: string;
  items: ExperienceItemDTO[];
  expandedCards?: Set<number>;
  toggleCard?: (id: number) => void;
  categoryKey?: string;
  onSelectTech?: (tech: string) => void;
}

export function ExperienceTimelineSection({
  title,
  items,
  expandedCards,
  toggleCard,
  categoryKey,
  onSelectTech,
}: ExperienceTimelineSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  if (items.length === 0) return null;

  const yearSpan = getSectionYearSpan(items, isId);

  return (
    <div
      className="category-block flex flex-col gap-5 sm:gap-6"
      data-category={categoryKey}
    >
      {/* ─── Section Header (Monochrome Editorial) ─── */}
      <div className="flex items-center justify-between border-b border-mono-border-subtle pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-3.5 bg-mono-accent rounded-full" />
          <h2 className="font-sans text-base sm:text-lg text-mono-text-primary tracking-tight font-semibold">
            {title}
          </h2>
        </div>

        {yearSpan && (
          <span className="font-sans text-[11px] sm:text-xs text-mono-text-muted font-medium">
            {yearSpan}
          </span>
        )}
      </div>

      {/* ─── Vertical Connected Timeline Flow (Pure CSS spine, 0 JS Layout Shifts) ─── */}
      <div className="relative pl-8 sm:pl-10 flex flex-col gap-6 sm:gap-8 pt-1">
        {/* Timeline Entries */}
        {items.map((item, idx) => (
          <ExperienceTimelineCard
            key={item.id}
            item={item}
            idx={idx}
            totalItems={items.length}
            isExpanded={expandedCards?.has(item.id)}
            toggleCard={toggleCard}
            onSelectTech={onSelectTech}
          />
        ))}
      </div>
    </div>
  );
}

export default ExperienceTimelineSection;
