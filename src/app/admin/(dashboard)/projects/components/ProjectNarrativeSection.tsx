"use client";

import React from "react";
import { Sparkles, Info } from "lucide-react";
import { Textarea, ExpandableCard, RichTextEditor } from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface ProjectNarrativeSectionProps {
  shortDesc: string;
  setShortDesc: (val: string) => void;
  fullDesc: string;
  setFullDesc: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProjectNarrativeSection({
  shortDesc,
  setShortDesc,
  fullDesc,
  setFullDesc,
  errors,
  clearError,
}: ProjectNarrativeSectionProps) {
  const { t, language } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.projects.tabArch}
      description={t.admin.projects.tabArchDesc}
      icon={<Sparkles className="w-4 h-4 text-blue-500" />}
      defaultExpanded={true}
    >
      {/* Deskripsi Singkat */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <span>
              {t.admin.projects.fieldShortDesc} <span className="text-rose-500">*</span>
            </span>
            <span className="text-[11px] font-normal text-zinc-400">
              ({shortDesc.length}/240 {t.admin.projects.charCount})
            </span>
          </label>
          <InlineAITranslateAssist
            value={shortDesc}
            onApply={setShortDesc}
            fieldType="subheading"
          />
        </div>
        <Textarea
          id="project-form-short-desc"
          rows={3}
          placeholder={t.admin.projects.fieldShortDescPlaceholder}
          value={shortDesc}
          onChange={(e) => {
            setShortDesc(e.target.value);
            clearError("shortDesc");
          }}
          error={errors.shortDesc}
          helperText={t.admin.projects.fieldShortDescPlaceholder}
          required
        />
      </div>

      {/* Deskripsi Lengkap & Studi Kasus (WYSIWYG RichTextEditor) */}
      <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {t.admin.projects.fieldFullDesc}
          </label>
          <InlineAITranslateAssist
            value={fullDesc}
            onApply={setFullDesc}
            fieldType="description"
          />
        </div>
        <RichTextEditor
          value={fullDesc}
          onChange={setFullDesc}
          placeholder={t.admin.projects.fieldShortDescPlaceholder}
          minHeight={240}
          helperText={
            language === "id"
              ? "Format teks dengan fitur bullet, numbering, perataan (kiri, tengah, kanan, justify), dan mode layar penuh (expand)."
              : "Format rich text with bullets, numbering, alignment, and full-screen expansion mode."
          }
        />
        <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/15 flex items-start gap-2 text-zinc-600 dark:text-zinc-400 text-xs">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <span>
            <strong>Tip:</strong>{" "}
            {language === "id"
              ? "Jelaskan metrik nyata (misal: penghematan waktu, peningkatan konversi, reliabilitas sistem) agar pengunjung memahami kontribusi spesifik Anda."
              : "Detail measurable outcomes (e.g. time saved, conversion lift, system reliability) so visitors appreciate your specific impact."}
          </span>
        </div>
      </div>
    </ExpandableCard>
  );
}
