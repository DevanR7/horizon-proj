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
      <div className="flex items-center gap-3 sm:gap-6 overflow-x-auto max-w-full scrollbar-none border-b border-stone-200/80 dark:border-[#2E2A27] mb-8 sm:mb-12 pb-px">
        {/* Tab: All Phases */}
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`relative pb-3.5 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer ${
            activeTab === "all"
              ? "text-[#1e1b19] dark:text-[#F5F2EB] font-semibold"
              : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
          }`}
        >
          <span>{isId ? "Seluruh Alur (Roadmap)" : "All Phases (Roadmap)"}</span>
          <span
            className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none transition-colors ${
              activeTab === "all"
                ? "bg-[#C29B72]/15 text-[#8f663c] dark:bg-[#C29B72]/20 dark:text-[#e9bf93] font-semibold"
                : "bg-stone-100 dark:bg-[#141211] text-stone-500 dark:text-stone-400"
            }`}
          >
            {steps.length}
          </span>
          {activeTab === "all" && (
            <motion.div
              layoutId="public-process-tab-underline"
              transition={{ type: "spring", stiffness: 450, damping: 35 }}
              className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_12px_rgba(194,155,114,0.5)] z-10"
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
              onClick={() => setActiveTab(s.stepNumber)}
              className={`relative pb-3.5 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer ${
                isSelected
                  ? "text-[#1e1b19] dark:text-[#F5F2EB] font-semibold"
                  : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
              }`}
            >
              <span className="font-mono text-[11px] opacity-70 mr-1.5">{s.stepNumber}.</span>
              <span>{label}</span>
              {isSelected && (
                <motion.div
                  layoutId="public-process-tab-underline"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_12px_rgba(194,155,114,0.5)] z-10"
                />
              )}
            </button>
          );
        })}
      </div>
    </ScrollReveal>
  );
}
