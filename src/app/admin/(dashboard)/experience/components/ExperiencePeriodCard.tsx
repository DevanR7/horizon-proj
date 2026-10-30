"use client";

import React from "react";
import { Calendar, Clock } from "lucide-react";
import { DatePicker, ExpandableCard, Switch } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ExperiencePeriodCardProps {
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  isCurrent: boolean;
  setIsCurrent: (val: boolean) => void;
  liveDuration: string;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ExperiencePeriodCard({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  isCurrent,
  setIsCurrent,
  liveDuration,
  errors,
  clearError,
}: ExperiencePeriodCardProps) {
  const { t, language } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.experience.tabPeriod}
      description={t.admin.experience.tabPeriodDesc}
      icon={<Calendar className="w-4 h-4 text-amber-500" />}
      badge={
        liveDuration ? (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-300">
            {liveDuration}
          </span>
        ) : undefined
      }
      defaultExpanded={true}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DatePicker
          id="exp-form-start-date"
          label={t.admin.experience.startDate}
          name="startDate"
          mode="month-year"
          value={startDate}
          onChange={(val) => {
            setStartDate(val);
            clearError("startDate");
          }}
          error={errors.startDate}
          required
          leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
          placeholder="MM/YYYY (cth: 10/2025)"
          helperText={
            language === "en"
              ? "Type MM/YYYY or select Month & Year from calendar."
              : "Ketik MM/YYYY atau pilih Bulan & Tahun dari kalender."
          }
        />

        <DatePicker
          id="exp-form-end-date"
          label={t.admin.experience.endDate}
          name="endDate"
          mode="month-year"
          value={isCurrent ? "" : endDate}
          onChange={(val) => {
            setEndDate(val);
            clearError("endDate");
          }}
          error={errors.endDate}
          disabled={isCurrent}
          leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
          placeholder="MM/YYYY (cth: 10/2025)"
          helperText={
            isCurrent
              ? t.admin.experience.endDateDisabledHelper
              : language === "en"
              ? "Leave blank if currently ongoing."
              : "Kosongkan jika masih berlangsung."
          }
        />
      </div>

      {/* Currently Active Switch & Estimated Duration Box */}
      <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Switch
          checked={isCurrent}
          onChange={(val) => {
            setIsCurrent(val);
            if (val) clearError("endDate");
          }}
          label={t.admin.experience.currentlyActiveLabel}
          description={t.admin.experience.currentlyActiveDesc}
          color="purple"
        />

        {liveDuration && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 font-medium shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>{t.admin.experience.estimatedDuration} {liveDuration}</span>
          </span>
        )}
      </div>
    </ExpandableCard>
  );
}

