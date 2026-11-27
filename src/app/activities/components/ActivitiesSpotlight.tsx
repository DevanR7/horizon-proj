"use client";

import React from "react";
import { Star, Check, ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  type PublicActivityItem,
  formatYearRange,
  parseDescriptionBullets,
} from "../types";

export interface ActivitiesSpotlightProps {
  featuredActivities: PublicActivityItem[];
  isId: boolean;
  onPreview: (activity: PublicActivityItem) => void;
}

export function ActivitiesSpotlight({
  featuredActivities,
  isId,
  onPreview,
}: ActivitiesSpotlightProps) {
  if (!featuredActivities || featuredActivities.length === 0) return null;

  return (
    <section className="flex flex-col gap-5 sm:gap-6 font-sans text-mono-text-primary" id="featuredSection">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-3 border-b border-mono-border-subtle">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-mono-text-primary fill-mono-text-primary" />
          <h2 className="text-lg sm:text-xl font-bold font-sans text-mono-text-primary tracking-tight">
            {isId ? "Sorotan Kepemimpinan Utama" : "Key Leadership Highlights"}
          </h2>
        </div>
        <span className="font-geist font-medium text-xs text-mono-text-muted">
          {featuredActivities.length} {isId ? "Posisi Terpilih" : "Selected Roles"}
        </span>
      </div>

      {/* Featured Grid (1 or 2 columns based on Stitch reference) */}
      <div
        className={`grid gap-5 sm:gap-6 ${
          featuredActivities.length > 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {featuredActivities.map((act, idx) => {
          const bullets = parseDescriptionBullets(act.description);
          const skillList = act.skills
            ? act.skills.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
          const yearStr = formatYearRange(act.startDate, act.endDate, act.isCurrent, isId);

          return (
            <ScrollReveal
              key={act.id}
              direction="up"
              distance={16}
              delay={idx * 50}
              duration={400}
              className="h-full"
            >
              <article
                className="activity-card group flex flex-col justify-between h-full p-6 sm:p-7 bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover rounded-xl shadow-xs hover:shadow-md transition-all duration-300 motion-reduce:transition-none"
              >
                <div className="flex flex-col gap-4">
                  {/* Top Row: Badge + Year Range */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded bg-mono-text-primary text-mono-canvas font-geist text-xs font-semibold">
                      {isId ? "Sorotan Pilihan" : "Featured Role"}
                    </span>
                    <span className="font-mono text-xs text-mono-text-secondary bg-mono-surface-muted px-2.5 py-0.5 rounded border border-mono-border-subtle">
                      {yearStr}
                    </span>
                  </div>

                  {/* Title & Organization */}
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => onPreview(act)}
                      className="text-left group/title focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mono-accent rounded cursor-pointer"
                    >
                      <h3 className="text-xl sm:text-2xl font-bold text-mono-text-primary group-hover/title:text-mono-accent transition-colors font-sans tracking-tight">
                        {act.title}
                      </h3>
                    </button>

                    <p className="text-xs sm:text-sm text-mono-text-secondary font-medium font-sans">
                      {act.organization}
                    </p>

                    {act.location && (
                      <p className="flex items-center gap-1.5 text-xs text-mono-text-muted font-sans truncate max-w-xl">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-mono-text-muted" />
                        <span className="truncate">{act.location}</span>
                      </p>
                    )}
                  </div>

                  {/* Bullet Responsibilities from Description */}
                  {bullets.length > 0 && (
                    <ul className="space-y-2 text-xs sm:text-sm text-mono-text-secondary border-t border-mono-border-subtle pt-3.5 leading-relaxed font-sans">
                      {bullets.slice(0, 3).map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <Check className="w-3.5 h-3.5 text-mono-text-primary mt-1 shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Competency Skill Chips */}
                  {skillList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {skillList.slice(0, 5).map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2 py-0.5 rounded bg-mono-surface-muted text-mono-text-secondary font-geist font-medium text-[11px] border border-mono-border-subtle"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Row: Actions */}
                <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-mono-border-subtle">
                  <div className="flex items-center gap-3">
                    {act.attachmentUrl && (
                      <a
                        href={act.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-geist font-medium text-xs text-mono-text-primary hover:text-mono-accent transition-colors"
                      >
                        <span>{isId ? "Dokumentasi & Laporan" : "Documentation"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {act.linkUrl && (
                      <a
                        href={act.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-geist font-medium text-xs text-mono-text-secondary hover:text-mono-text-primary transition-colors"
                      >
                        <span>{isId ? "Publikasi Web" : "Web Release"}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onPreview(act)}
                    className="font-geist font-medium text-xs text-mono-text-primary hover:text-mono-accent transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>{isId ? "Rincian" : "Details"}</span>
                  </button>
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
