"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import type { ProcessFlowStep, ProcessFlowClientProps } from "../types";
import { ProcessHeroHeader } from "./ProcessHeroHeader";
import { ProcessTabsNav } from "./ProcessTabsNav";
import { ProcessRoadmapGrid } from "./ProcessRoadmapGrid";
import { ProcessPhaseDeepDive } from "./ProcessPhaseDeepDive";
import { ProcessBottomCta } from "./ProcessBottomCta";

export type { ProcessFlowStep };

export function ProcessFlowClient({ steps, header }: ProcessFlowClientProps) {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>("all");

  const isId = language === "id";

  const activeTag = isId ? (header?.tagId || header?.tag || t.processPage.tag) : (header?.tag || t.processPage.tag);
  // Suppress hype badges so page remains clean and understated
  const rawBadge = isId ? (header?.badgeId || header?.badge) : header?.badge;
  const isHypeBadge =
    rawBadge &&
    (rawBadge.includes("4 Tahap") ||
      rawBadge.includes("4-Stage") ||
      rawBadge.includes("4 Fase") ||
      rawBadge.includes("Universal Flow"));
  const activeBadge = isHypeBadge ? undefined : (rawBadge || undefined);
  const activeHeading = isId ? (header?.headingId || header?.heading || t.processPage.heading) : (header?.heading || t.processPage.heading);
  const activeDesc = isId ? (header?.subheadingId || header?.subheading || t.processPage.desc) : (header?.subheading || t.processPage.desc);

  const activeStep = activeTab !== "all" ? steps.find((s) => s.stepNumber === activeTab) : null;
  const activeStepIdx = activeStep ? steps.findIndex((s) => s.stepNumber === activeTab) : -1;

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
      {/* 1. Header Section */}
      <ProcessHeroHeader
        activeTag={activeTag}
        activeBadge={activeBadge}
        activeHeading={activeHeading}
        activeDesc={activeDesc}
      />

      {/* 2. Public Underline Tab Switcher */}
      <ProcessTabsNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        steps={steps}
        isId={isId}
      />

      {/* 3. Main Views (Animated Transition) */}
      <AnimatePresence mode="wait">
        {activeTab === "all" ? (
          <ProcessRoadmapGrid
            steps={steps}
            isId={isId}
            setActiveTab={setActiveTab}
          />
        ) : (
          activeStep && (
            <ProcessPhaseDeepDive
              activeStep={activeStep}
              activeStepIdx={activeStepIdx}
              steps={steps}
              isId={isId}
              setActiveTab={setActiveTab}
            />
          )
        )}
      </AnimatePresence>

      {/* 4. Process Bottom CTA */}
      <ProcessBottomCta isId={isId} />
    </div>
  );
}
