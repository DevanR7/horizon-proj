"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, CheckCircle2, ArrowLeft, ArrowRight, Workflow } from "lucide-react";
import { getStepIcon, parseStepPreviewData } from "@/app/process/components/step-helpers";
import { FlipCard } from "@/components/ui/FlipCard";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type { ProcessStepItem } from "./AboutProcessSection";

export interface ProcessFlipPopUpProps {
  step: ProcessStepItem | null;
  stepIndex: number;
  totalSteps: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectStep: (index: number) => void;
  isId: boolean;
}

export function ProcessFlipPopUp({
  step,
  stepIndex,
  totalSteps,
  isOpen,
  onClose,
  onSelectStep,
  isId,
}: ProcessFlipPopUpProps) {
  const [mounted, setMounted] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 540, height: 620 });
  const [cachedStep, setCachedStep] = useState(step);
  const scrollBodyRef = React.useRef<HTMLDivElement>(null);
  const modalContainerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (step) {
      setCachedStep(step);
    }
  }, [step]);

  // 1. Prevent background & footer scroll when pop-up is active (with scrollbar compensation)
  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalDocOverflow = document.documentElement.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }

    return () => {
      document.documentElement.style.overflow = originalDocOverflow;
      document.body.style.overflow = originalBodyOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [isOpen]);

  // 2. Responsive card dimensions so it fits comfortably on any screen
  useEffect(() => {
    const updateSize = () => {
      const w = Math.min(540, window.innerWidth - 28);
      const h = Math.min(640, window.innerHeight - 56);
      setDimensions({ width: w, height: h });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // 3. Reset to Cover only when opening popup from closed state (keep flip state when navigating phases)
  useEffect(() => {
    if (isOpen) {
      setIsFlipped(false);
    }
  }, [isOpen]);

  // Reset detail scroll position to top when switching phase
  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [stepIndex]);

  // 4. Keyboard navigation (Esc to close, Left/Right arrows for phases, F to flip)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && stepIndex > 0) onSelectStep(stepIndex - 1);
      if (e.key === "ArrowRight" && stepIndex < totalSteps - 1) onSelectStep(stepIndex + 1);
      if (e.key === "f" || e.key === "F") {
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, stepIndex, totalSteps, onClose, onSelectStep]);

  // 5. Accessible Focus Trap: Keep focus inside modal dialog while open
  useEffect(() => {
    if (!isOpen) return;

    const modalEl = modalContainerRef.current;
    if (!modalEl) return;

    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleFocusTrap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      const focusable = Array.from(
        modalEl.querySelectorAll<HTMLElement>(focusableSelector)
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }

      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener("keydown", handleFocusTrap);

    // Set initial focus to close button or first available focusable control
    const timer = setTimeout(() => {
      const initialEl = modalEl.querySelector<HTMLElement>(focusableSelector);
      initialEl?.focus();
    }, 50);

    return () => {
      window.removeEventListener("keydown", handleFocusTrap);
      clearTimeout(timer);
    };
  }, [isOpen, isFlipped, stepIndex]);

  const activeStep = step || cachedStep;

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  const IconComp = activeStep ? getStepIcon(activeStep.iconName, activeStep.stepNumber) : Workflow;
  const title = activeStep ? ((isId && activeStep.titleId) || activeStep.title) : "";
  const phase = activeStep ? ((isId && activeStep.phaseId) || activeStep.phase) : "";
  const description = activeStep
    ? ((isId && (activeStep.descriptionId || activeStep.descId)) || activeStep.description || activeStep.desc || "")
    : "";
  const deliverable = activeStep ? ((isId && activeStep.deliverableId) || activeStep.deliverable) : "";
  const tagsStr = activeStep ? ((isId && activeStep.tagsId) || activeStep.tags) : "";
  const tags = tagsStr
    ? tagsStr.split(",").map((t: string) => t.trim()).filter(Boolean)
    : [];

  const preview = activeStep ? parseStepPreviewData(activeStep.previewData) : null;
  const practicesList =
    preview?.practices && Array.isArray(preview.practices)
      ? (isId && preview.practicesId && Array.isArray(preview.practicesId)
          ? preview.practicesId
          : preview.practices)
      : null;

  return createPortal(
    <AnimatePresence>
      {isOpen && activeStep && (
        <div
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center p-3 sm:p-6 overflow-hidden overscroll-none select-none"
          onWheel={(e) => {
            const isScrollable = (e.target as HTMLElement).closest(".flip-scrollable-body");
            if (!isScrollable) {
              e.stopPropagation();
            }
          }}
          onTouchMove={(e) => {
            const isScrollable = (e.target as HTMLElement).closest(".flip-scrollable-body");
            if (!isScrollable) {
              e.stopPropagation();
            }
          }}
        >
          {/* Backdrop Overlay - stops all scroll propagation */}
          <motion.div
            key="flip-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 dark:bg-black/90 backdrop-blur-md cursor-pointer"
          />

          {/* Pop-up Stage with FlipCard Component */}
          <motion.div
            ref={modalContainerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="process-popup-title"
            key="flip-modal-container"
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative z-10 flex flex-col items-center max-w-full"
          >
            {/* The Actual FlipCard Component */}
            <FlipCard
              width={dimensions.width}
              height={dimensions.height}
              radius={24}
              flipped={isFlipped}
              onFlipChange={(f) => setIsFlipped(f)}
              flipOnClick={true}
              draggable={false}
              tilt={true}
              tiltMax={8}
              glare={true}
              glareOpacity={0.16}
              shadow={true}
              background="var(--flip-bg, #0b0f17)"
              color="#f8fafc"
              className="relative shadow-2xl shadow-black/70 cursor-pointer"
              front={
                /* FRONT FACE: Sleek Cover of the Phase */
                <div
                  onClick={() => setIsFlipped(true)}
                  className="h-full w-full p-7 sm:p-8 flex flex-col justify-between bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-200/20 dark:border-slate-800 rounded-[inherit] text-slate-100 cursor-pointer group"
                >
                  {/* Top: Step Number, Phase Eyebrow, Icon */}
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-stone-200/15">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-3xl sm:text-4xl font-extrabold text-sky-400">
                          {activeStep.stepNumber || `0${stepIndex + 1}`}
                        </span>
                        <span className="font-geist text-xs uppercase tracking-wider text-stone-400 font-semibold px-2.5 py-0.5 rounded-md bg-stone-800/80 border border-stone-700/60">
                          {phase}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 flex items-center justify-center">
                          <IconComp className="w-5 h-5" />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                          }}
                          className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full flex items-center justify-center bg-stone-800/80 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700/60 transition-colors cursor-pointer"
                          title={isId ? "Tutup" : "Close"}
                          aria-label={isId ? "Tutup" : "Close"}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-8 space-y-3">
                      <h3
                        id="process-popup-title"
                        className="font-geist text-2xl sm:text-3xl font-bold leading-tight text-slate-100 group-hover:text-sky-400 transition-colors"
                      >
                        {title}
                      </h3>
                      <RichTextContent
                        content={description}
                        defaultAlign="left"
                        hyphenatePlain={false}
                        className="text-sm sm:text-base text-stone-300 font-light leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Bottom: Deliverable & Subtle Flip Hint */}
                  <div className="pt-4 border-t border-stone-200/15 space-y-3">
                    {deliverable && (
                      <div className="flex items-center gap-2 text-xs text-stone-300">
                        <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                        <span className="font-medium truncate">{deliverable}</span>
                      </div>
                    )}

                    <div
                      className="relative z-30 flex items-center justify-between pt-1 text-xs"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (stepIndex > 0) onSelectStep(stepIndex - 1);
                        }}
                        disabled={stepIndex === 0}
                        aria-label={isId ? "Fase sebelumnya" : "Previous phase"}
                        className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 px-2.5 py-1 rounded-md bg-stone-800/80 hover:bg-stone-700/80 text-stone-300 hover:text-white disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer border border-stone-700/50"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Prev</span>
                      </button>

                      <span className="text-[11px] font-geist text-stone-400 opacity-75 group-hover:opacity-100 group-hover:text-sky-400 transition-all">
                        {stepIndex + 1} / {totalSteps} • {isId ? "Klik kartu untuk rincian" : "Click card for details"}
                      </span>

                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (stepIndex < totalSteps - 1) onSelectStep(stepIndex + 1);
                        }}
                        disabled={stepIndex === totalSteps - 1}
                        aria-label={isId ? "Fase selanjutnya" : "Next phase"}
                        className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 px-2.5 py-1 rounded-md bg-stone-800/80 hover:bg-stone-700/80 text-stone-300 hover:text-white disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer border border-stone-700/50"
                      >
                        <span>Next</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              }
              back={
                /* BACK FACE: Detailed Explanations with Internal Safe Scroll */
                <div
                  className="h-full w-full p-6 sm:p-7 flex flex-col justify-between bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-200/20 dark:border-slate-800 rounded-[inherit] text-slate-100"
                >
                  {/* Top Bar inside Back Face */}
                  <div className="flex items-center justify-between pb-3 border-b border-stone-200/15 shrink-0">
                    <div
                      className="flex items-center gap-2.5 cursor-pointer select-none group/backtitle"
                      onClick={() => setIsFlipped(false)}
                      title={isId ? "Klik untuk kembali ke cover" : "Click to return to cover"}
                    >
                      <span className="font-mono text-2xl font-bold text-sky-400">
                        {activeStep.stepNumber || `0${stepIndex + 1}`}
                      </span>
                      <span className="font-geist text-xs uppercase tracking-wider text-stone-400 group-hover/backtitle:text-sky-400 font-semibold transition-colors">
                        {phase}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full flex items-center justify-center bg-stone-800/80 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700/60 transition-colors cursor-pointer"
                      title={isId ? "Tutup" : "Close"}
                      aria-label={isId ? "Tutup" : "Close"}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Scrollable Detail Body (Scroll stays strictly inside the card, never touches footer) */}
                  <div
                    ref={scrollBodyRef}
                    className="flip-scrollable-body flex-1 my-3 overflow-y-auto overscroll-contain pr-1.5 space-y-4 scrollbar-thin scrollbar-thumb-stone-700 scrollbar-track-transparent select-text"
                    onPointerDown={(e) => e.stopPropagation()}
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                  >
                    <div>
                      <h4 className="font-geist text-lg sm:text-xl font-bold text-slate-100">
                        {title}
                      </h4>
                      <RichTextContent
                        content={description}
                        defaultAlign="left"
                        hyphenatePlain={false}
                        className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed mt-1.5"
                      />
                    </div>

                    {/* Deliverable Box */}
                    {deliverable && (
                      <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/30 space-y-1">
                        <div className="flex items-center gap-1.5 text-sky-400 font-semibold text-xs font-geist">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{isId ? "Hasil Luaran / Deliverable" : "Tangible Deliverable"}</span>
                        </div>
                        <div className="text-xs sm:text-sm text-stone-200 pl-5 font-medium">
                          {deliverable}
                        </div>
                      </div>
                    )}

                    {/* Key Activities List */}
                    {practicesList && practicesList.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-geist text-stone-400 uppercase tracking-wider font-semibold">
                          <Workflow className="w-3.5 h-3.5 text-sky-400" />
                          <span>{isId ? "Aktivitas & Standar Eksekusi" : "Execution Activities"}</span>
                        </div>

                        <div className="space-y-1.5">
                          {practicesList.map((item: string, idx: number) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 p-2 rounded-lg bg-stone-800/60 border border-stone-700/50 text-xs text-stone-200 leading-relaxed font-light"
                            >
                              <span className="font-mono text-[11px] text-sky-400 font-bold shrink-0 mt-0.5 w-3.5">
                                {idx + 1}.
                              </span>
                              <span className="flex-1">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Methodology Chips */}
                    {tags.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-geist uppercase tracking-wider text-stone-400 block font-semibold">
                          {isId ? "Alat & Metodologi:" : "Tools & Methodology:"}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {tags.map((tag: string, tIdx: number) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded-md text-[11px] font-geist font-medium bg-stone-800/80 border border-stone-700/60 text-stone-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom Bar: Prev / Next Phase Navigation inside Card */}
                  <div
                    className="relative z-30 pt-3 border-t border-stone-200/15 flex items-center justify-between text-xs shrink-0 select-none"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (stepIndex > 0) onSelectStep(stepIndex - 1);
                      }}
                      disabled={stepIndex === 0}
                      aria-label={isId ? "Fase sebelumnya" : "Previous phase"}
                      className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 px-3 py-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer border border-stone-700/60 active:scale-95"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{isId ? "Fase Sebelumnya" : "Previous"}</span>
                    </button>

                    <span className="font-mono text-stone-400 text-xs px-2">
                      {stepIndex + 1} / {totalSteps}
                    </span>

                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (stepIndex < totalSteps - 1) onSelectStep(stepIndex + 1);
                      }}
                      disabled={stepIndex === totalSteps - 1}
                      aria-label={isId ? "Fase selanjutnya" : "Next phase"}
                      className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 px-3 py-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer border border-stone-700/60 active:scale-95"
                    >
                      <span>{isId ? "Fase Selanjutnya" : "Next"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              }
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default ProcessFlipPopUp;
