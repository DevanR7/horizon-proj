"use client";

import React from "react";
import { Sparkles, Star, FileText, CheckCircle2 } from "lucide-react";
import { ExpandableCard, Switch, Dropzone } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import type { ActivityFormData } from "./ActivityForm";

interface ActivityPublishingSidebarProps {
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  attachmentUrl: string;
  setAttachmentUrl: (val: string) => void;
  title: string;
  organization: string;
  startDate: string;
  description: string;
  skills: string;
  mode: "create" | "edit";
  initialActivity?: ActivityFormData | null;
}

export function ActivityPublishingSidebar({
  isFeatured,
  setIsFeatured,
  attachmentUrl,
  setAttachmentUrl,
  title,
  organization,
  startDate,
  description,
  skills,
  mode,
  initialActivity,
}: ActivityPublishingSidebarProps) {
  const { t, language } = useLanguage();

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* Sidebar Card 1: Status & Visibilitas */}
      <ExpandableCard
        title={t.admin.activities.sidebarStatusTitle}
        description={t.admin.activities.sidebarStatusDesc}
        icon={<Sparkles className="w-4 h-4 text-amber-500" />}
        defaultExpanded={true}
      >
        {/* Toggle isFeatured */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{t.admin.activities.switchFeaturedLabel}</span>
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t.admin.activities.switchFeaturedDesc}
            </span>
          </div>
          <Switch checked={isFeatured} onChange={setIsFeatured} />
        </div>

        {/* Audit Info (in edit mode) */}
        {mode === "edit" && initialActivity && (
          <div className="pt-2 border-t border-zinc-100 dark:border-white/5 flex flex-col gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center justify-between">
              <span>{t.admin.activities.auditId}</span>
              <span className="font-mono text-zinc-800 dark:text-zinc-200">
                #{initialActivity.id}
              </span>
            </div>
            {initialActivity.createdAt && (
              <div className="flex items-center justify-between">
                <span>{t.admin.activities.auditCreated}</span>
                <span className="font-mono text-zinc-800 dark:text-zinc-200">
                  {new Date(initialActivity.createdAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    { day: "numeric", month: "short", year: "numeric" }
                  )}
                </span>
              </div>
            )}
            {initialActivity.updatedAt && (
              <div className="flex items-center justify-between">
                <span>{t.admin.activities.auditUpdated}</span>
                <span className="font-mono text-zinc-800 dark:text-zinc-200">
                  {new Date(initialActivity.updatedAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    { day: "numeric", month: "short", year: "numeric" }
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </ExpandableCard>

      {/* Sidebar Card 2: Berkas Bukti Dokumen / SK */}
      <ExpandableCard
        title={t.admin.activities.sidebarDocumentTitle}
        description={t.admin.activities.sidebarDocumentDesc}
        icon={<FileText className="w-4 h-4 text-amber-500" />}
        defaultExpanded={true}
      >
        <Dropzone
          label={t.admin.activities.dropzoneLabel}
          helperText={t.admin.activities.dropzoneHelper}
          value={attachmentUrl}
          onChange={(url) => setAttachmentUrl(url || "")}
          uploadFolder="activities"
          accept="application/pdf,image/png,image/jpeg,image/webp"
          maxSizeMB={25}
          variant="dropzone"
        />
      </ExpandableCard>

      {/* Sidebar Card 3: Quality Checklist */}
      <ExpandableCard
        title={t.admin.activities.sidebarChecklistTitle}
        description={t.admin.activities.sidebarChecklistDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
      >
        <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
          <li className="flex items-center gap-1.5">
            <span className={title ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {title ? "✓" : "○"}
            </span>
            <span>{t.admin.activities.checkTitleFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                organization ? "text-emerald-500 font-bold" : "text-zinc-400"
              }
            >
              {organization ? "✓" : "○"}
            </span>
            <span>{t.admin.activities.checkOrgFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={startDate ? "text-emerald-500 font-bold" : "text-zinc-400"}
            >
              {startDate ? "✓" : "○"}
            </span>
            <span>{t.admin.activities.checkStartDateFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                description ? "text-emerald-500 font-bold" : "text-zinc-400"
              }
            >
              {description ? "✓" : "○"}
            </span>
            <span>{t.admin.activities.checkDescFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={skills ? "text-emerald-500 font-bold" : "text-zinc-400"}
            >
              {skills ? "✓" : "○"}
            </span>
            <span>{t.admin.activities.checkSkillsFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                attachmentUrl ? "text-emerald-500 font-bold" : "text-zinc-400"
              }
            >
              {attachmentUrl ? "✓" : "○"}
            </span>
            <span>{t.admin.activities.checkDocFilled}</span>
          </li>
        </ul>
      </ExpandableCard>
    </div>
  );
}

