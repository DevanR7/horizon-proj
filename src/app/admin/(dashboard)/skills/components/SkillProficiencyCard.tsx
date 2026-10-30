"use client";

import React from "react";
import { Gauge, FileText } from "lucide-react";
import {
  Input,
  ExpandableCard,
  RichTextEditor,
} from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface SkillProficiencyCardProps {
  proficiency: number;
  setProficiency: (val: number) => void;
  description: string;
  setDescription: (val: string) => void;
  name: string;
}

export function SkillProficiencyCard({
  proficiency,
  setProficiency,
  description,
  setDescription,
  name,
}: SkillProficiencyCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;

  return (
    <>
      {/* Card 1: Tingkat Penguasaan / Proficiency Meter */}
      <ExpandableCard
        title={sDict.fieldProficiency}
        description="Persentase tingkat keahlian dan penguasaan arsitektural teknologi."
        icon={<Gauge className="w-4 h-4 text-indigo-500" />}
        defaultExpanded={true}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-indigo-500" />
              <span>{sDict.fieldProficiency}</span>
            </label>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              {proficiency}%
            </span>
          </div>

          <div className="flex items-center gap-4">
            <input
              type="range"
              min="20"
              max="100"
              step="5"
              value={proficiency}
              onChange={(e) => setProficiency(parseInt(e.target.value, 10))}
              className="w-full accent-indigo-600 cursor-pointer h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
            />
            <Input
              type="number"
              value={proficiency.toString()}
              onChange={(e) => {
                const val = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
                setProficiency(val);
              }}
              className="w-20 text-center font-mono"
            />
          </div>

          {/* Progress bar visual indicator */}
          <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${proficiency}%` }}
            />
          </div>
        </div>
      </ExpandableCard>

      {/* Card 2: Uraian Dokumentasi & Catatan Implementasi (Expandable + RichTextEditor) */}
      <ExpandableCard
        title={sDict.tabNotes}
        description={sDict.tabNotesDesc}
        icon={<FileText className="w-4 h-4 text-indigo-500" />}
        defaultExpanded={true}
        className="relative z-10"
      >
        <div className="flex flex-col gap-2">
          <RichTextEditor
            label={sDict.notesLabel}
            name="description"
            value={description}
            onChange={setDescription}
            placeholder={sDict.notesPlaceholder}
            minHeight={180}
            allowDragResize={true}
            allowExpand={true}
            expandTitle={sDict.notesExpandTitle.replace("{name}", name || "Technology")}
            headerAction={
              <InlineAITranslateAssist
                value={description}
                onApply={setDescription}
                fieldType="description"
              />
            }
            helperText={sDict.notesHelper}
          />
        </div>
      </ExpandableCard>
    </>
  );
}

