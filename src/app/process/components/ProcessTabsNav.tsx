"use client";

import { motion } from "motion/react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { ProcessFlowStep } from "../types";

interface ProcessTabsNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  steps: ProcessFlowStep[];
  isId: boolean;
}

export function ProcessTabsNav({
  activeTab,
  setActiveTab,
  steps,
  isId,
}: ProcessTabsNavProps) {
  return (
    <ScrollReveal direction="up" distance={14} delay={50}>
      <div
        role="tablist"
        aria-label={isId ? "Navigasi fase metodologi rekayasa" : "Engineering methodology phases"}
        className="flex items-center gap-3 sm:gap-6 overflow-x-auto max-w-full scrollbar-none border-b border-slate-200/80 dark:border-slate-800 mb-8 sm:mb-12 pb-px"
      >
        {/* Tab: All Phases */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "all"}
          tabIndex={activeTab === "all" ? 0 : -1}
          onClick={() => setActiveTab("all")}
          className={`relative pb-3.5 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-400 ${
            activeTab === "all"
              ? "text-slate-900 dark:text-slate-100 font-semibold"
              : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
          }`}
        >
          <span>{isId ? "Semua Fase" : "All Phases"}</span>
          {activeTab === "all" && (
            <motion.div
              layoutId="public-process-tab-underline"
              transition={{ type: "spring", stiffness: 450, damping: 35 }}
              className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-500 dark:bg-sky-400 rounded-full shadow-[0_0_12px_rgba(56,189,248,0.5)] z-10 motion-reduce:transition-none"
            />
          )}
        </button>

        {/* Individual Step Tabs */}
        {steps.map((s, idx) => {
          const isSelected = activeTab === s.stepNumber;
          const label = isId && s.titleId ? s.titleId : s.title;
          return (
            <button
              key={s.stepNumber || idx}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(s.stepNumber)}
              className={`relative pb-3.5 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-400 ${
                isSelected
                  ? "text-slate-900 dark:text-slate-100 font-semibold"
                  : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
              }`}
            >
              <span className="font-mono text-[11px] opacity-70 mr-1.5">{s.stepNumber}.</span>
              <span>{label}</span>
              {isSelected && (
                <motion.div
                  layoutId="public-process-tab-underline"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-sky-500 dark:bg-sky-400 rounded-full shadow-[0_0_12px_rgba(56,189,248,0.5)] z-10 motion-reduce:transition-none"
                />
              )}
            </button>
          );
        })}
      </div>
    </ScrollReveal>
  );
}
