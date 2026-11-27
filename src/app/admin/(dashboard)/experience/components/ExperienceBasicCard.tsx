"use client";

import React from "react";
import {
  Building,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  MapPin,
} from "lucide-react";
import {
  Input,
  CustomSelect,
  SelectOption,
  ExpandableCard,
  Chip,
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

export const LOCATION_SUGGESTIONS = [
  "Remote",
  "Jakarta, Indonesia",
  "Surabaya, Indonesia",
  "Bandung, Indonesia",
  "Hybrid",
];

interface ExperienceBasicCardProps {
  selectedType: string;
  setSelectedType: (val: string) => void;
  selectedEmploymentType: string;
  setSelectedEmploymentType: (val: string) => void;
  position: string;
  setPosition: (val: string) => void;
  institution: string;
  setInstitution: (val: string) => void;
  location: string;
  setLocation: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
  typeOptions: SelectOption[];
  employmentTypeOptions: SelectOption[];
}

export function ExperienceBasicCard({
  selectedType,
  setSelectedType,
  selectedEmploymentType,
  setSelectedEmploymentType,
  position,
  setPosition,
  institution,
  setInstitution,
  location,
  setLocation,
  errors,
  clearError,
  typeOptions,
  employmentTypeOptions,
}: ExperienceBasicCardProps) {
  const { t } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.experience.tabIdentity}
      description={t.admin.experience.tabIdentityDesc}
      icon={<Building className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
      badge={
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
          {t.admin.experience.requiredBadge}
        </span>
      }
      defaultExpanded={true}
    >
      {/* Tipe Pengalaman */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {t.admin.experience.fieldType} <span className="text-rose-500">*</span>
          </span>
          <span className="text-[11px] text-zinc-400 font-normal">
            {selectedType}
          </span>
        </label>
        <CustomSelect
          value={selectedType}
          onChange={setSelectedType}
          options={typeOptions}
          placeholder={t.admin.experience.fieldTypePlaceholder}
        />
      </div>

      {/* Employment Type (Only for WORK) */}
      {selectedType === "WORK" && (
        <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-rose-500/5 dark:bg-rose-500/[0.03] border border-rose-500/20">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <BriefcaseBusiness className="w-3.5 h-3.5 text-rose-500" />
              <span>{t.admin.experience.fieldEmploymentType}</span>
              <span className="text-rose-500">*</span>
            </span>
            <span className="text-[10px] text-zinc-400 font-mono">
              {selectedEmploymentType}
            </span>
          </label>
          <CustomSelect
            value={selectedEmploymentType}
            onChange={setSelectedEmploymentType}
            options={employmentTypeOptions}
            placeholder={t.admin.experience.fieldEmploymentType}
          />
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {t.admin.experience.fieldEmploymentTypeHelper}
          </p>
        </div>
      )}

      {/* Posisi & Institusi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span>
              {t.admin.experience.fieldPosition} <span className="text-rose-500">*</span>
            </span>
            <span className="text-[11px] text-zinc-400 font-normal">
              {position.length}/80
            </span>
          </label>
          <Input
            id="exp-form-position"
            value={position}
            onChange={(e) => {
              setPosition(e.target.value);
              clearError("position");
            }}
            error={errors.position}
            required
            leftIcon={
              selectedType === "EDUCATION" ? (
                <GraduationCap className="w-4 h-4 text-sky-500" />
              ) : selectedType === "ORGANIZATION" ? (
                <Users className="w-4 h-4 text-amber-500" />
              ) : (
                <BriefcaseBusiness className="w-4 h-4 text-rose-500" />
              )
            }
            placeholder={
              selectedType === "EDUCATION"
                ? t.admin.experience.fieldPositionPlaceholderEdu
                : selectedType === "ORGANIZATION"
                ? t.admin.experience.fieldPositionPlaceholderOrg
                : t.admin.experience.fieldPositionPlaceholderWork
            }
            helperText={t.admin.experience.fieldPositionHelper}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span>
              {t.admin.experience.fieldInstitution} <span className="text-rose-500">*</span>
            </span>
            <span className="text-[11px] text-zinc-400 font-normal">
              {institution.length}/80
            </span>
          </label>
          <Input
            id="exp-form-institution"
            value={institution}
            onChange={(e) => {
              setInstitution(e.target.value);
              clearError("institution");
            }}
            error={errors.institution}
            required
            leftIcon={<Building className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            placeholder={
              selectedType === "EDUCATION"
                ? t.admin.experience.fieldInstitutionPlaceholderEdu
                : selectedType === "ORGANIZATION"
                ? t.admin.experience.fieldInstitutionPlaceholderOrg
                : t.admin.experience.fieldInstitutionPlaceholderWork
            }
            helperText={t.admin.experience.fieldInstitutionHelper}
          />
        </div>
      </div>

      {/* Lokasi */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {t.admin.experience.fieldLocation}
        </label>
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          leftIcon={<MapPin className="w-4 h-4 text-emerald-500" />}
          placeholder={t.admin.experience.fieldLocationPlaceholder}
          helperText={t.admin.experience.fieldLocationHelper}
        />

        {/* Suggestions */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-zinc-400">{t.admin.experience.quickSuggestions}</span>
          {LOCATION_SUGGESTIONS.map((sug) => (
            <Chip
              key={sug}
              label={sug}
              size="xs"
              prefix="+"
              variant="zinc"
              selected={location === sug}
              onClick={() => setLocation(sug)}
            />
          ))}
        </div>
      </div>
    </ExpandableCard>
  );
}

