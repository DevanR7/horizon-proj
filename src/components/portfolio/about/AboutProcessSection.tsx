"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight } from "lucide-react";
import { CardSwap, Card, CardSwapHandle } from "@/components/ui/CardSwap";
import dynamic from "next/dynamic";

const ProcessFlipPopUp = dynamic(
  () => import("./ProcessFlipPopUp").then((m) => m.ProcessFlipPopUp),
  { ssr: false }
);
import { getStepIcon } from "@/app/process/components/step-helpers";

export interface ProcessStepItem {
  id?: number | string;
  stepNumber: string;
  title: string;
  titleId?: string | null;
  phase: string;
  phaseId?: string | null;
  description?: string;
  descriptionId?: string | null;
  desc?: string;
  descId?: string | null;
  deliverable: string;
  deliverableId?: string | null;
  tags?: string | null;
  tagsId?: string | null;
  iconName?: string | null;
  previewData?: string | null;
  previewType?: string | null;
  order?: number;
}

export interface AboutProcessSectionProps {
  steps?: ProcessStepItem[];
}

export function AboutProcessSection({ steps = [] }: AboutProcessSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const cardSwapRef = useRef<CardSwapHandle>(null);

  const [selectedStepIdx, setSelectedStepIdx] = useState<number | null>(null);
  const [currentDeckIdx, setCurrentDeckIdx] = useState<number>(0);

  if (!steps || steps.length === 0) return null;

  const activePopUpStep = selectedStepIdx !== null ? steps[selectedStepIdx] : null;

  return (
    <section id="process" className="w-full my-14 sm:my-24 scroll-mt-24">
      {/* 1. Clean Minimalist Section Header (No Tab Switcher) */}
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <div className="mb-2">
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                {isId ? "Alur Kerja & Metodologi" : "Process & Methodology"}
              </span>
            </div>
            <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2.5">
              {isId ? "Bagaimana Saya Merancang & Membangun Sistem" : "How I Architect & Deliver Systems"}
            </h2>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-2xl leading-relaxed">
              {isId
                ? "Pendekatan terstruktur dan transparan untuk mengubah kebutuhan kompleks menjadi sistem yang bersih, andal, dan mudah dikelola."
                : "A disciplined, transparent approach to turning complex requirements into clean, performant, and maintainable software."}
            </p>
          </div>

          <Link
            href="/process"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-sans font-medium transition-all group shrink-0"
          >
            <span>{isId ? "Eksplorasi Metodologi Lengkap" : "Explore Full Methodology"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* 2. Interactive 3D Card Swap Deck Area */}
      <ScrollReveal direction="up" distance={20} delay={60}>
        <div className="relative w-full flex flex-col items-center justify-center pt-2 pb-6">
          {/* CardSwap Deck Container */}
          <div className="w-full max-w-3xl h-[400px] sm:h-[440px] flex items-center justify-center">
            <CardSwap
              ref={cardSwapRef}
              width={460}
              height={300}
              cardDistance={48}
              verticalDistance={54}
              depth={75}
              skewAmount={5}
              visibleCards={4}
              speed={1}
              bounce={0.35}
              parallax={0.4}
              hoverSpread={0.14}
              dim={0.45}
              cardRadius={22}
              autoplay={false}
              pauseOnHover={true}
              draggable={true}
              onCardClick={(index) => {
                setSelectedStepIdx(index);
              }}
              onChange={(index) => {
                setCurrentDeckIdx(index);
              }}
            >
              {steps.map((step, idx) => {
                const IconComp = getStepIcon(step.iconName, step.stepNumber);
                const title = (isId && step.titleId) || step.title;
                const phase = (isId && step.phaseId) || step.phase;
                const desc = (isId && (step.descriptionId || step.descId)) || step.description || step.desc || "";
                const deliverable = (isId && step.deliverableId) || step.deliverable;

                return (
                  <Card
                    key={step.id || idx}
                    className="p-6 sm:p-7 flex flex-col justify-between h-full cursor-pointer transition-all hover:border-sky-500/50 group focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${step.stepNumber || `0${idx + 1}`}: ${title}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedStepIdx(idx);
                      }
                    }}
                  >
                    {/* Top Row: Number, Phase Eyebrow, Icon */}
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-2xl sm:text-3xl font-extrabold text-sky-600 dark:text-sky-400">
                            {step.stepNumber || `0${idx + 1}`}
                          </span>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium">
                            {phase}
                          </span>
                        </div>

                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-center text-stone-600 dark:text-stone-300 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          <IconComp className="w-4 h-4" />
                        </div>
                      </div>

                      {/* Title & Short Teaser */}
                      <div className="mt-4 space-y-2">
                        <h3 className="font-geist text-lg sm:text-xl font-bold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          {title}
                        </h3>
                        <p className="text-xs text-stone-600 dark:text-[#A8A29E] font-light leading-relaxed line-clamp-2">
                          {desc}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Row: Deliverable Sneak Peek & Click Prompt */}
                    <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300 truncate max-w-[240px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span className="truncate text-[11px] font-medium">{deliverable}</span>
                      </div>

                      <button
                        type="button"
                        data-open-detail="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStepIdx(idx);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform shrink-0 cursor-pointer focus-visible:underline focus:outline-none"
                        aria-label={`${isId ? "Buka detail" : "Flip & View detail"}: ${title}`}
                      >
                        <span>{isId ? "Buka Detail" : "Flip & View"}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </CardSwap>
          </div>

          {/* Interactive Navigation Hint & Deck Stepper */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-stone-500 dark:text-stone-400">
            <span className="font-sans text-[11px] tracking-wide text-center">
              {isId
                ? "Geser kartu untuk menelusuri fase • Klik kartu depan untuk membuka detail"
                : "Drag or swipe cards to navigate • Click front card to flip open details"}
            </span>

            {/* Previous / Next Manual Trigger Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => cardSwapRef.current?.prev()}
                className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                title={isId ? "Kartu Sebelumnya" : "Previous Card"}
                aria-label="Previous card"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>

              <span className="font-mono text-[11px] text-stone-400 dark:text-stone-500 px-1">
                {currentDeckIdx + 1} / {steps.length}
              </span>

              <button
                type="button"
                onClick={() => cardSwapRef.current?.next()}
                className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                title={isId ? "Kartu Selanjutnya" : "Next Card"}
                aria-label="Next card"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* 3. 3D Flip Pop-Up Modal when Card is Clicked (Lazy-Loaded) */}
      {selectedStepIdx !== null && activePopUpStep && (
      <ProcessFlipPopUp
        step={activePopUpStep}
        stepIndex={selectedStepIdx ?? 0}
        totalSteps={steps.length}
        isOpen={selectedStepIdx !== null}
        onClose={() => setSelectedStepIdx(null)}
        onSelectStep={(nextIdx) => setSelectedStepIdx(nextIdx)}
        isId={isId}
      />
      )}
    </section>
  );
}

export default AboutProcessSection;
