"use client";

import React from "react";
import {
  BarChart2,
  Activity,
  Hash,
  Calculator,
} from "lucide-react";
import {
  Input,
  ExpandableCard,
  Chip,
  AlignmentPicker,
} from "@/components/ui";
import type { RichTextAlign } from "@/lib/sanitize";
import { useLanguage } from "@/context/LanguageContext";

export const METRIC_PRESETS = [
  { label: "Years Production", value: 4, prefix: "", suffix: "+", decimals: 0 },
  { label: "Projects Completed", value: 25, prefix: "", suffix: "+", decimals: 0 },
  { label: "Observed Uptime SLA", value: 99.9, prefix: "", suffix: "%", decimals: 1 },
  { label: "Code Commits", value: 1200, prefix: "", suffix: "+", decimals: 0 },
  { label: "API Requests Daily", value: 50, prefix: "", suffix: "K+", decimals: 0 },
  { label: "Client Satisfaction", value: 100, prefix: "", suffix: "%", decimals: 0 },
];

interface MetricIdentityCardProps {
  label: string;
  setLabel: (val: string) => void;
  value: string;
  setValue: (val: string) => void;
  prefix: string;
  setPrefix: (val: string) => void;
  suffix: string;
  setSuffix: (val: string) => void;
  decimals: number;
  setDecimals: (val: number) => void;
  order: number;
  setOrder: (val: number) => void;
  align: RichTextAlign;
  onAlignChange: (align: RichTextAlign) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
  handleApplyPreset: (preset: typeof METRIC_PRESETS[0]) => void;
}

export function MetricIdentityCard({
  label,
  setLabel,
  value,
  setValue,
  prefix,
  setPrefix,
  suffix,
  setSuffix,
  decimals,
  setDecimals,
  order,
  setOrder,
  align,
  onAlignChange,
  errors,
  clearError,
  handleApplyPreset,
}: MetricIdentityCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.metrics;

  return (
    <ExpandableCard
      title={sDict.tabNumerical}
      description={sDict.tabNumericalDesc}
      icon={<Calculator className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
      badge={
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
          {sDict.requiredBadge}
        </span>
      }
      defaultExpanded={true}
    >
      {/* Label Metrik */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {sDict.fieldLabel} <span className="text-rose-500">*</span>
          </span>
          <span className="text-[11px] font-normal text-zinc-400">
            {sDict.fieldLabelSub}
          </span>
        </label>
        <Input
          id="metric-page-label"
          value={label}
          onChange={(e) => {
            setLabel(e.target.value);
            clearError("label");
          }}
          error={errors.label}
          placeholder={sDict.fieldLabelPlaceholder}
          leftIcon={<BarChart2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
          required
        />

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
            {sDict.presetSuggestion}
          </span>
          {METRIC_PRESETS.map((p) => (
            <Chip
              key={p.label}
              size="sm"
              variant="primary"
              selected={label.toLowerCase() === p.label.toLowerCase()}
              onClick={() => handleApplyPreset(p)}
              label={p.label}
            />
          ))}
        </div>
      </div>

      {/* Grid: Value, Prefix, Suffix, Decimals */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-zinc-100 dark:border-white/5">
        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {sDict.fieldValue} <span className="text-rose-500">*</span>
          </label>
          <Input
            id="metric-page-value"
            type="number"
            step="any"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              clearError("value");
            }}
            error={errors.value}
            placeholder={sDict.fieldValuePlaceholder}
            leftIcon={<Activity className="w-4 h-4 text-emerald-500" />}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {sDict.fieldPrefix}
          </label>
          <Input
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder={sDict.fieldPrefixPlaceholder}
            className="font-mono text-center"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {sDict.fieldSuffix}
          </label>
          <Input
            value={suffix}
            onChange={(e) => setSuffix(e.target.value)}
            placeholder={sDict.fieldSuffixPlaceholder}
            className="font-mono text-center"
          />
        </div>
      </div>

      {/* Decimals & Order */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-100 dark:border-white/5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {sDict.fieldDecimals}
          </label>
          <Input
            type="number"
            min="0"
            max="3"
            value={decimals.toString()}
            onChange={(e) => setDecimals(parseInt(e.target.value, 10) || 0)}
            placeholder="0"
            helperText={sDict.fieldDecimalsHelper}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {sDict.fieldOrder}
          </label>
          <Input
            type="number"
            value={order.toString()}
            onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
            placeholder="0"
            leftIcon={<Hash className="w-4 h-4 text-amber-500" />}
            helperText={sDict.fieldOrderHelper}
          />
        </div>
      </div>

      {/* Public Alignment Sync */}
      <div className="pt-3 border-t border-zinc-100 dark:border-white/5">
        <AlignmentPicker
          value={align}
          onChange={onAlignChange}
          label="Perataan Teks & Kartu (Web Publik)"
          helperText="Menentukan posisi angka, label, dan metodologi di Beranda dan halaman About. Otomatis disinkronkan dengan editor metodologi di bawah."
        />
      </div>
    </ExpandableCard>
  );
}

