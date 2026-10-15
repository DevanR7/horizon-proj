"use client";

import React from "react";
import { Workflow, Terminal } from "lucide-react";
import { Input, Textarea } from "@/components/ui";
import { parsePracticesData } from "./presets";

interface PracticesWorkflowEditorProps {
  langTab: "en" | "id";
  isRawJsonMode: boolean;
  setIsRawJsonMode: (v: boolean) => void;
  practiceCategory: string;
  setPracticeCategory: (v: string) => void;
  practiceCategoryId: string;
  setPracticeCategoryId: (v: string) => void;
  practicesText: string;
  setPracticesText: (v: string) => void;
  practicesTextId: string;
  setPracticesTextId: (v: string) => void;
  milestone: string;
  setMilestone: (v: string) => void;
  milestoneId: string;
  setMilestoneId: (v: string) => void;
  previewData: string;
  setPreviewData: (v: string) => void;
}

export function PracticesWorkflowEditor({
  langTab,
  isRawJsonMode,
  setIsRawJsonMode,
  practiceCategory,
  setPracticeCategory,
  practiceCategoryId,
  setPracticeCategoryId,
  practicesText,
  setPracticesText,
  practicesTextId,
  setPracticesTextId,
  milestone,
  setMilestone,
  milestoneId,
  setMilestoneId,
  previewData,
  setPreviewData,
}: PracticesWorkflowEditorProps) {
  const handleToggleMode = () => {
    if (!isRawJsonMode) {
      const pList = practicesText
        .split("\n")
        .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
        .filter(Boolean);
      const pListId = practicesTextId
        .split("\n")
        .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
        .filter(Boolean);
      const json = JSON.stringify(
        {
          category: practiceCategory.trim() || undefined,
          categoryId: practiceCategoryId.trim() || undefined,
          practices: pList,
          practicesId: pListId.length > 0 ? pListId : undefined,
          milestone: milestone.trim() || undefined,
          milestoneId: milestoneId.trim() || undefined,
        },
        null,
        2
      );
      setPreviewData(json);
    } else {
      const parsed = parsePracticesData(previewData);
      setPracticeCategory(parsed.category);
      setPracticeCategoryId(parsed.categoryId);
      setPracticesText(parsed.practices.join("\n"));
      setPracticesTextId(parsed.practicesId.join("\n"));
      setMilestone(parsed.milestone);
      setMilestoneId(parsed.milestoneId);
    }
    setIsRawJsonMode(!isRawJsonMode);
  };

  return (
    <div className="p-4 rounded-2xl bg-purple-500/[0.04] border border-purple-500/20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-purple-500/15">
        <div className="flex items-center gap-2">
          <Workflow className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span className="font-geist font-semibold text-xs text-zinc-900 dark:text-white">
            Alur Praktik Rekayasa (Engineering Workflow & Milestones)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-purple-600 dark:text-purple-400 font-mono bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
            ✨ 1 Baris = 1 Poin (Otomatis Diformat)
          </span>
          <button
            type="button"
            onClick={handleToggleMode}
            className="text-[10px] font-mono text-zinc-500 hover:text-purple-600 dark:hover:text-purple-400 underline cursor-pointer"
          >
            {isRawJsonMode ? "← Beralih ke Mode Teks Praktis" : "Mode Raw JSON (Opsional)"}
          </button>
        </div>
      </div>

      {!isRawJsonMode ? (
        <div className="space-y-4">
          {/* Category & Milestone Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-700 dark:text-zinc-300 font-medium text-xs mb-1">
                {langTab === "id" ? "Kategori Alur Rekayasa (ID)" : "Workflow Category (EN)"}
              </label>
              <Input
                value={langTab === "id" ? practiceCategoryId : practiceCategory}
                onChange={(e) => {
                  if (langTab === "id") setPracticeCategoryId(e.target.value);
                  else setPracticeCategory(e.target.value);
                }}
                placeholder={
                  langTab === "id"
                    ? "Contoh: Arsitektur & Pemodelan Sistem"
                    : "e.g. Architecture & Modeling"
                }
              />
            </div>

            <div>
              <label className="block text-zinc-700 dark:text-zinc-300 font-medium text-xs mb-1">
                {langTab === "id" ? "Milestone Terverifikasi (ID)" : "Verified Milestone (EN)"}
              </label>
              <Input
                value={langTab === "id" ? milestoneId : milestone}
                onChange={(e) => {
                  if (langTab === "id") setMilestoneId(e.target.value);
                  else setMilestone(e.target.value);
                }}
                placeholder={
                  langTab === "id"
                    ? "Contoh: Cetak Biru Arsitektur & Verifikasi Invarian"
                    : "e.g. Architecture Blueprint & Verified Invariants"
                }
              />
            </div>
          </div>

          {/* Practices Lines Textarea with Live Counter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-zinc-700 dark:text-zinc-300 font-medium text-xs">
                {langTab === "id"
                  ? "Daftar Praktik Rekayasa (ID) — 1 Baris per Poin"
                  : "Engineering Practices List (EN) — 1 Line per Item"}
              </label>
              <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                {(langTab === "id" ? practicesTextId : practicesText)
                  .split("\n")
                  .filter((l) => l.trim()).length}{" "}
                Poin
              </span>
            </div>

            <Textarea
              value={langTab === "id" ? practicesTextId : practicesText}
              onChange={(e) => {
                if (langTab === "id") setPracticesTextId(e.target.value);
                else setPracticesText(e.target.value);
              }}
              rows={4}
              placeholder={
                langTab === "id"
                  ? "Dekomposisi domain bisnis & spesifikasi kebutuhan\nPenyusunan Architecture Decision Records (ADR)\nPemodelan relasi data, normalisasi skema & strategi indeks\nAnalisis batas keamanan sistem & mitigasi risiko"
                  : "Domain decomposition & business requirements specification\nArchitecture Decision Records (ADRs) & module boundary modeling\nData relationship modeling, normalization & indexing strategy\nSecurity perimeter analysis & dependency risk assessment"
              }
              className="text-xs font-sans leading-relaxed"
            />
            <p className="text-[10px] text-zinc-500 font-sans">
              {langTab === "id"
                ? "Tekan Enter untuk membuat poin baru. Angka 1, 2, 3... akan otomatis digenerate rapi di web publik."
                : "Press Enter to create a new item. Numbers 1, 2, 3... will be automatically generated on the public card."}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium text-xs">
              Raw JSON Preview Data (Struktur Kompatibel)
            </label>
            <span className="text-[10px] text-zinc-500 font-mono">Format Lanjutan</span>
          </div>
          <Textarea
            value={previewData}
            onChange={(e) => setPreviewData(e.target.value)}
            leftIcon={<Terminal className="w-4 h-4 text-purple-500" />}
            rows={6}
            className="font-mono text-[11px]"
            placeholder="JSON data..."
          />
        </div>
      )}
    </div>
  );
}
