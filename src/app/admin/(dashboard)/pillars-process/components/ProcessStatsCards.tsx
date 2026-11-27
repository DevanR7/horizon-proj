import React from "react";
import { Workflow, CheckCircle2, Milestone, Globe, ArrowUpRight, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";

interface ProcessStatsCardsProps {
  steps: StepItem[];
  filteredCount: number;
}

export function ProcessStatsCards({
  steps,
  filteredCount,
}: ProcessStatsCardsProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const totalSteps = steps.length;

  // Deliverables count
  const deliverablesCount = steps.filter(
    (s) => s.deliverable && s.deliverable.trim().length > 0
  ).length;

  // Active steps range
  const sortedSteps = [...steps].sort((a, b) => a.order - b.order);
  const firstPhase = sortedSteps[0]?.stepNumber || "01";
  const lastPhase = sortedSteps[sortedSteps.length - 1]?.stepNumber || "04";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Steps */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statTotalSteps}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-geist text-zinc-900 dark:text-white">
                {totalSteps}
              </span>
              <span className="text-xs text-zinc-500 font-sans">
                / {filteredCount} {sDict.statFiltered}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <Workflow className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statTargetProcess}</span>
          <span className="font-geist text-xs font-semibold text-[#800020] dark:text-[#ffb2b6]">
            {totalSteps === 4
              ? sDict.statCompleteFourPhases
              : sDict.statPhasesCount.replace("{count}", totalSteps.toString())}
          </span>
        </div>
      </div>

      {/* 2. Deliverables */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-emerald-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statDeliverables}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-geist text-zinc-900 dark:text-white">
                {deliverablesCount}
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {sDict.statArtifacts}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statDeliverableCompleteness}</span>
          <span className="font-geist text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {totalSteps > 0
              ? sDict.statCompletePct.replace(
                  "{pct}",
                  Math.round((deliverablesCount / totalSteps) * 100).toString()
                )
              : "0%"}
          </span>
        </div>
      </div>

      {/* 3. Phase Range */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-sky-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statMethodologyCycle}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-2xl font-bold font-geist text-zinc-900 dark:text-white flex items-center">
                <span>{firstPhase}</span>
                <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0 mx-1.5" />
                <span>{lastPhase}</span>
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <Milestone className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statExecutionPhase}</span>
          <span className="font-geist text-xs font-semibold text-sky-600 dark:text-sky-400">
            {sDict.statSequentialPipeline}
          </span>
        </div>
      </div>

      {/* 4. Sync Status to /process */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statPublicPage}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-geist text-zinc-900 dark:text-white">
                /process
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-geist px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {sDict.statLiveEnclave}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statMethodologyDiagram}</span>
          <Link
            href="/process"
            target="_blank"
            className="inline-flex items-center gap-1 text-[#800020] dark:text-[#ffb2b6] font-semibold hover:underline font-geist text-xs"
          >
            {sDict.statOpenPage} <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
