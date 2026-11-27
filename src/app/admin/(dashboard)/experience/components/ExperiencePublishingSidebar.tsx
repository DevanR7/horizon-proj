"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  Building,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  Users,
} from "lucide-react";
import { ExpandableCard, Badge } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import type { ExperienceFormData } from "./ExperienceForm";

interface ExperiencePublishingSidebarProps {
  isCurrent: boolean;
  selectedType: string;
  selectedEmploymentType: string;
  position: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  liveDuration: string;
  mode: "create" | "edit";
  initialExperience?: ExperienceFormData;
}

export function ExperiencePublishingSidebar({
  isCurrent,
  selectedType,
  selectedEmploymentType,
  position,
  institution,
  location,
  startDate,
  endDate,
  description,
  liveDuration,
  mode,
  initialExperience,
}: ExperiencePublishingSidebarProps) {
  const { t, language } = useLanguage();

  const getTypeIcon = () => {
    switch (selectedType) {
      case "EDUCATION":
        return <GraduationCap className="w-5 h-5 text-sky-500" />;
      case "ORGANIZATION":
        return <Users className="w-5 h-5 text-amber-500" />;
      default:
        return <BriefcaseBusiness className="w-5 h-5 text-rose-500" />;
    }
  };

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* Sidebar Card 1: Penerbitan & Status */}
      <ExpandableCard
        title={t.admin.experience.sidebarStatusTitle}
        description={t.admin.experience.sidebarStatusDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
      >
        {/* Active Status Badge Indicator */}
        <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-500" />
            <div>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white block">
                {t.admin.experience.activityStatusLabel}
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                {isCurrent ? t.admin.experience.activeDesc : t.admin.experience.completedDesc}
              </span>
            </div>
          </div>

          {isCurrent ? (
            <Badge variant="emerald" size="sm">
              {t.admin.experience.activeStatus}
            </Badge>
          ) : (
            <Badge variant="zinc" size="sm">
              {t.admin.experience.completedStatus}
            </Badge>
          )}
        </div>

        {/* Audit info if edit */}
        {mode === "edit" && initialExperience?.createdAt && (
          <div className="pt-2 border-t border-zinc-100 dark:border-white/5 text-[10px] text-zinc-400 flex flex-col gap-1">
            <div className="flex justify-between">
              <span>{language === "en" ? "Created:" : "Dibuat:"}</span>
              <span className="font-mono text-zinc-600 dark:text-zinc-300">
                {new Date(initialExperience.createdAt).toLocaleDateString(
                  language === "en" ? "en-US" : "id-ID",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }
                )}
              </span>
            </div>
            {initialExperience.updatedAt && (
              <div className="flex justify-between">
                <span>{language === "en" ? "Last updated:" : "Terakhir diperbarui:"}</span>
                <span className="font-mono text-zinc-600 dark:text-zinc-300">
                  {new Date(initialExperience.updatedAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </ExpandableCard>

      {/* Sidebar Card 2: Live Timeline Node Preview */}
      <ExpandableCard
        title={t.admin.experience.sidebarPreviewTitle}
        description={t.admin.experience.sidebarPreviewDesc}
        icon={<Eye className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
      >
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-white/10 flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6]">
                {getTypeIcon()}
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#800020] dark:text-[#ffb2b6] block font-mono">
                  {selectedType}
                  {selectedType === "WORK" && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] bg-rose-500/10 text-rose-600 dark:text-rose-400 font-sans font-medium">
                      {selectedEmploymentType === "INTERNSHIP"
                        ? t.expPage.badgeInternship
                        : selectedEmploymentType === "CONTRACT"
                        ? t.expPage.badgeContract
                        : selectedEmploymentType === "FREELANCE"
                        ? t.expPage.badgeFreelance
                        : selectedEmploymentType === "PART_TIME"
                        ? t.expPage.badgePartTime
                        : t.expPage.badgeFullTime}
                    </span>
                  )}
                </span>
                <h4 className="font-bold text-xs text-zinc-900 dark:text-white line-clamp-1">
                  {position || (language === "en" ? "Your Position / Degree" : "Posisi / Gelar Anda")}
                </h4>
              </div>
            </div>

            {isCurrent && (
              <Badge variant="emerald" size="sm">
                {t.admin.experience.activeStatus}
              </Badge>
            )}
          </div>

          <div className="text-xs font-medium text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1.5">
            <Building className="w-3.5 h-3.5" />
            <span>{institution || (language === "en" ? "Company / Institution Name" : "Nama Perusahaan / Institusi")}</span>
          </div>

          {location && (
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-zinc-400" />
              <span>{location}</span>
            </div>
          )}

          <div className="pt-2 border-t border-zinc-200/80 dark:border-white/5 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
            <span>
              {startDate
                ? new Date(startDate).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                    month: "short",
                    year: "numeric",
                  })
                : language === "en"
                ? "Start"
                : "Mulai"}
              {" - "}
              {isCurrent
                ? t.admin.experience.present
                : endDate
                ? new Date(endDate).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                    month: "short",
                    year: "numeric",
                  })
                : language === "en"
                ? "End"
                : "Selesai"}
            </span>
            {liveDuration && <span className="font-semibold text-[#800020] dark:text-[#ffb2b6]">{liveDuration}</span>}
          </div>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 3: Quality Checklist */}
      <ExpandableCard
        title={t.admin.experience.sidebarChecklistTitle}
        description={t.admin.experience.sidebarChecklistDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
      >
        <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
          <li className="flex items-center gap-1.5">
            <span className={position ? "text-emerald-500" : "text-zinc-400"}>
              {position ? "✓" : "○"}
            </span>
            <span>{t.admin.experience.checkPositionFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={institution ? "text-emerald-500" : "text-zinc-400"}>
              {institution ? "✓" : "○"}
            </span>
            <span>{t.admin.experience.checkInstitutionFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={startDate ? "text-emerald-500" : "text-zinc-400"}>
              {startDate ? "✓" : "○"}
            </span>
            <span>{t.admin.experience.checkStartDateFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={isCurrent || endDate ? "text-emerald-500" : "text-zinc-400"}>
              {isCurrent || endDate ? "✓" : "○"}
            </span>
            <span>{t.admin.experience.checkEndDateDefined}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={description ? "text-emerald-500" : "text-zinc-400"}>
              {description ? "✓" : "○"}
            </span>
            <span>{t.admin.experience.checkDescriptionFilled}</span>
          </li>
        </ul>
      </ExpandableCard>
    </div>
  );
}
