"use client";

import React from "react";
import { FileText, Tag, Link as LinkIcon } from "lucide-react";
import { Input, RichTextEditor, ExpandableCard, Chip } from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

export const ACTIVITY_SKILL_SUGGESTIONS = [
  "Kepemimpinan (Leadership)",
  "Manajemen Tim & Proyek",
  "Public Speaking",
  "Komunikasi Strategis",
  "Negosiasi & Diplomasi",
  "Problem Solving",
  "Event Organizing",
  "Administrasi & Kesekretariatan",
  "Manajemen Waktu",
  "Riset & Analisis",
];

interface ActivityNarrativeCardProps {
  description: string;
  setDescription: (val: string) => void;
  skills: string;
  setSkills: (val: string) => void;
  parsedSkills: string[];
  handleAddSkill: (skill: string) => void;
  linkUrl: string;
  setLinkUrl: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: any) => void;
}

export function ActivityNarrativeCard({
  description,
  setDescription,
  skills,
  setSkills,
  parsedSkills,
  handleAddSkill,
  linkUrl,
  setLinkUrl,
  errors,
  clearError,
}: ActivityNarrativeCardProps) {
  const { t } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.activities.tabDesc}
      description={t.admin.activities.tabDescDesc}
      icon={<FileText className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
      defaultExpanded={true}
    >
      {/* RichTextEditor for Description */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <span>{t.admin.activities.fieldDescription}</span>
            <span className="text-[11px] font-normal text-zinc-400">
              {t.admin.activities.fieldDescriptionSub}
            </span>
          </label>
          <InlineAITranslateAssist
            value={description}
            onApply={setDescription}
            fieldType="description"
          />
        </div>
        <RichTextEditor
          value={description}
          onChange={setDescription}
          placeholder={t.admin.activities.fieldDescriptionPlaceholder}
          minHeight={200}
          maxHeight={750}
          allowDragResize={true}
          headerAction={
            <InlineAITranslateAssist
              value={description}
              onApply={setDescription}
              fieldType="description"
            />
          }
          helperText={t.admin.activities.fieldDescriptionHelper}
        />
      </div>

      {/* Skills & Kompetensi */}
      <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>{t.admin.activities.fieldSkills}</span>
          <span className="text-[11px] font-normal text-zinc-400">
            {t.admin.activities.fieldSkillsSub}
          </span>
        </label>
        <Input
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder={t.admin.activities.fieldSkillsPlaceholder}
          leftIcon={<Tag className="w-4 h-4 text-zinc-400" />}
        />

        {/* Recommended Skill Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
            {t.admin.activities.quickSkillSuggestions}
          </span>
          {ACTIVITY_SKILL_SUGGESTIONS.map((sk) => {
            const isActive = parsedSkills.some(
              (s) => s.toLowerCase() === sk.toLowerCase()
            );
            return (
              <Chip
                key={sk}
                size="sm"
                variant="primary"
                selected={isActive}
                onClick={() => handleAddSkill(sk)}
                label={sk}
              />
            );
          })}
        </div>

        {parsedSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {parsedSkills.map((sk, idx) => (
              <Chip
                key={idx}
                label={sk}
                size="sm"
                variant="primary"
                selected={true}
                onRemove={() => handleAddSkill(sk)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Tautan Dokumentasi Eksternal */}
      <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-100 dark:border-white/5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {t.admin.activities.fieldLinkUrl}
        </label>
        <Input
          id="activity-page-link-url"
          type="url"
          value={linkUrl}
          onChange={(e) => {
            setLinkUrl(e.target.value);
            clearError("linkUrl");
          }}
          error={errors.linkUrl}
          placeholder={t.admin.activities.fieldLinkUrlPlaceholder}
          leftIcon={<LinkIcon className="w-4 h-4 text-sky-500" />}
        />
      </div>
    </ExpandableCard>
  );
}

