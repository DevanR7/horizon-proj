"use client";

import React from "react";
import { Calendar, CheckCircle2, MapPin } from "lucide-react";
import { DatePicker, Input, ExpandableCard, Switch } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ActivityPeriodCardProps {
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  isCurrent: boolean;
  setIsCurrent: (val: boolean) => void;
  location: string;
  setLocation: (val: string) => void;
  calculatedDuration: string;
  errors: Record<string, string>;
  clearError: (field: any) => void;
}

export function ActivityPeriodCard({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  isCurrent,
  setIsCurrent,
  location,
  setLocation,
  calculatedDuration,
  errors,
  clearError,
}: ActivityPeriodCardProps) {
  const { t, language } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.activities.tabPeriod}
      description={t.admin.activities.tabPeriodDesc}
      icon={<Calendar className="w-4 h-4 text-sky-500" />}
      badge={
        calculatedDuration ? (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-mono">
            {calculatedDuration}
          </span>
        ) : undefined
      }
      defaultExpanded={true}
    >
      {/* Toggle Masih Aktif */}
      <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>{t.admin.activities.switchCurrentLabel}</span>
            {isCurrent && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {t.admin.activities.switchCurrentDesc}
          </span>
        </div>
        <Switch
          checked={isCurrent}
          onChange={(checked) => {
            setIsCurrent(checked);
            if (checked) setEndDate("");
          }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Tanggal Mulai */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {t.admin.activities.fieldStartDate} <span className="text-rose-500">*</span>
          </label>
          <DatePicker
            id="activity-page-start-date"
            value={startDate}
            onChange={(val) => {
              setStartDate(val);
              clearError("startDate");
            }}
            error={errors.startDate}
            placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
            helperText={
              language === "en"
                ? "Manual type (DD/MM/YYYY or MM/YYYY) or pick from calendar."
                : "Bisa ketik manual (DD/MM/YYYY atau MM/YYYY) atau pilih kalender."
            }
            leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
            required
          />
        </div>

        {/* Tanggal Selesai */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {t.admin.activities.fieldEndDate}
          </label>
          {isCurrent ? (
            <div className="h-10 px-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-dashed border-emerald-300 dark:border-emerald-800/40 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{t.admin.activities.activeCurrentNotice}</span>
            </div>
          ) : (
            <DatePicker
              value={endDate}
              onChange={setEndDate}
              placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
              helperText={
                language === "en"
                  ? "Optional. Leave blank if still ongoing."
                  : "Opsional. Kosongkan jika masih berlangsung."
              }
              leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
            />
          )}
        </div>
      </div>

      {/* Lokasi / Kampus */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {t.admin.activities.fieldLocation}
        </label>
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={t.admin.activities.fieldLocationPlaceholder}
          leftIcon={<MapPin className="w-4 h-4 text-zinc-400" />}
        />
      </div>
    </ExpandableCard>
  );
}

