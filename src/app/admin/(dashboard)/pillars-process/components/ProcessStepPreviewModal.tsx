"use client";

import React, { useState } from "react";
import {
  Edit2,
  CheckCircle2,
  Globe,
  ArrowUpRight,
  Code2,
  Tag,
  Database,
  Zap,
  Rocket,
  ShieldCheck,
  Server,
} from "lucide-react";
import Link from "next/link";
import { Modal, Button } from "@/components/ui";
import { StepItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";

interface ProcessStepPreviewModalProps {
  step: StepItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (item: StepItem) => void;
}

export function ProcessStepPreviewModal({
  step,
  isOpen,
  onClose,
  onEdit,
}: ProcessStepPreviewModalProps) {
  const [lang, setLang] = useState<"en" | "id">("en");

  if (!step) return null;

  const currentTitle = lang === "id" && step.titleId ? step.titleId : step.title;
  const currentPhase = lang === "id" && step.phaseId ? step.phaseId : step.phase;
  const currentDesc = lang === "id" && step.descriptionId ? step.descriptionId : step.description;
  const currentDeliverable = lang === "id" && step.deliverableId ? step.deliverableId : step.deliverable;
  const currentTags = lang === "id" && step.tagsId ? step.tagsId : step.tags;

  let parsedPreview: any = null;
  if (step.previewData) {
    try {
      parsedPreview = JSON.parse(step.previewData);
    } catch {
      parsedPreview = step.previewData;
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pratinjau Tahapan Metodologi"
      description="Tampilan detail tahapan rekayasa dengan dukungan simulasi multibahasa (EN & ID) dan inspeksi artefak visual."
      maxWidth="xl"
    >
      <div className="space-y-4 text-xs font-sans">
        {/* Language Preview Selector */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-zinc-100/70 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60">
          <span className="text-[11px] font-geist text-zinc-500 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-purple-500" />
            <span>Simulasikan Tampilan Bahasa Pengunjung:</span>
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-geist transition-all ${
                lang === "en"
                  ? "bg-purple-600 text-white font-semibold shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              🇺🇸 English
            </button>
            <button
              type="button"
              onClick={() => setLang("id")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-geist transition-all ${
                lang === "id"
                  ? "bg-purple-600 text-white font-semibold shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              🇮🇩 Indonesia
            </button>
          </div>
        </div>

        {/* Header Strip */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a]">
          <div className="flex items-center gap-3.5">
            <span className="font-geist text-3xl font-black text-purple-600 dark:text-purple-400 px-3 py-1 rounded-xl bg-purple-500/10 border border-purple-500/20">
              {step.stepNumber}
            </span>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-geist text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-md bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                  {currentPhase}
                </span>
                <span className="font-sans text-[10px] text-zinc-400">
                  Order #{step.order}
                </span>
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white font-geist">
                {currentTitle}
              </h3>
            </div>
          </div>

          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            {renderPillarOrStepIcon(step.iconName, "w-5 h-5")}
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-1">
          <span className="font-geist text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
            Deskripsi Eksekusi ({lang.toUpperCase()})
          </span>
          <div className="p-4 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] text-zinc-700 dark:text-zinc-300 text-xs sm:text-sm leading-relaxed">
            {currentDesc}
          </div>
        </div>

        {/* Micro-tags Section */}
        {currentTags && (
          <div className="space-y-1">
            <span className="font-geist text-[10px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1">
              <Tag className="w-3 h-3 text-purple-500" />
              <span>Micro-tags Standar &amp; Tooling:</span>
            </span>
            <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/60 dark:border-[#27272a]">
              {currentTags.split(",").map((t, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono tracking-wide bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
                >
                  {t.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Deliverable Section */}
        {currentDeliverable && (
          <div className="space-y-1">
            <span className="font-geist text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
              Hasil Luaran Rekayasa (Deliverable Artifact)
            </span>
            <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-sans text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="font-semibold">{currentDeliverable}</span>
              </div>
              {step.previewType && (
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                  {step.previewType}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Interactive Preview Inspector Data */}
        {parsedPreview && (
          <div className="space-y-1">
            <span className="font-geist text-[10px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1.5">
              <Code2 className="w-3 h-3 text-purple-500" />
              <span>Alur Praktik &amp; Milestone Rekayasa:</span>
            </span>
            {parsedPreview.practices && Array.isArray(parsedPreview.practices) ? (
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-purple-600 dark:text-purple-400 pb-1 border-b border-zinc-200 dark:border-zinc-800">
                  <span>{lang === "id" && parsedPreview.categoryId ? parsedPreview.categoryId : parsedPreview.category || "Alur Kerja"}</span>
                  {parsedPreview.milestone && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                      ✓ {lang === "id" && parsedPreview.milestoneId ? parsedPreview.milestoneId : parsedPreview.milestone}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  {(lang === "id" && parsedPreview.practicesId ? parsedPreview.practicesId : parsedPreview.practices).map((p: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                      <span className="w-4 h-4 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-mono font-bold">
                        {idx + 1}
                      </span>
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : typeof parsedPreview === "string" ? (
              (() => {
                const lines = parsedPreview.split("\n").map((l: string) => l.trim().replace(/^[-*•\d+.]\s*/, "")).filter(Boolean);
                if (lines.length > 0) {
                  return (
                    <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] space-y-1.5">
                      <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 pb-1 border-b border-zinc-200 dark:border-zinc-800">
                        {lang === "id" ? "Alur Kerja & Praktik Rekayasa" : "Execution Workflow & Practices"}
                      </div>
                      {lines.map((l: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                          <span className="w-4 h-4 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-mono font-bold">
                            {idx + 1}
                          </span>
                          <span>{l}</span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return (
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs">
                    {parsedPreview}
                  </div>
                );
              })()
            ) : (
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-purple-300 font-mono text-[11px] overflow-x-auto max-h-48 leading-relaxed">
                <pre className="whitespace-pre-wrap">
                  {JSON.stringify(parsedPreview, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-[#27272a] flex items-center justify-between">
          <Link
            href="/process"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-geist text-xs hover:underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Lihat di Halaman Publik /process</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(step);
              }}
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              Edit Tahap
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
