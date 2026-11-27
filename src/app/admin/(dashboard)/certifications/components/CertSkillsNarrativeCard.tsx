"use client";

import React from "react";
import { Tag } from "lucide-react";
import { Input, RichTextEditor, ExpandableCard, Chip } from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface CertSkillsNarrativeCardProps {
  skills: string;
  setSkills: (val: string) => void;
  parsedSkills: string[];
  onAddSkill: (skill: string) => void;
  description: string;
  setDescription: (val: string) => void;
}

export function CertSkillsNarrativeCard({
  skills,
  setSkills,
  parsedSkills,
  onAddSkill,
  description,
  setDescription,
}: CertSkillsNarrativeCardProps) {
  const { t } = useLanguage();
  const cT = t.admin.certifications;

  return (
    <ExpandableCard
      title={cT.tabSkills}
      description={cT.tabSkillsDesc}
      icon={<Tag className="w-4 h-4 text-indigo-500" />}
      defaultExpanded={true}
    >
      {/* Tag Skill Inputs */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {cT.fieldSkills}
        </label>
        <Input
          placeholder={cT.fieldSkillsPlaceholder}
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          leftIcon={<Tag className="w-4 h-4 text-indigo-500" />}
          helperText={cT.fieldSkillsHelper}
        />

        {/* Active Badges Preview */}
        {parsedSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {parsedSkills.map((sk, idx) => (
              <Chip
                key={idx}
                label={sk}
                size="sm"
                variant="primary"
                selected={true}
                onRemove={() => onAddSkill(sk)}
              />
            ))}
          </div>
        )}
      </div>

      {/* RichTextEditor for Description / Syllabus */}
      <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {cT.fieldDescription}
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
          placeholder={cT.fieldDescriptionPlaceholder}
          minHeight={180}
          maxHeight={400}
          allowDragResize={true}
          helperText={cT.fieldDescriptionHelper}
        />
      </div>
    </ExpandableCard>
  );
}

