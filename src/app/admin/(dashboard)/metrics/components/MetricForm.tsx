"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  ArrowLeft,
  Sparkles,
  Hash,
  Eye,
  CheckCircle2,
  FileText,
  Star,
  Activity,
  Calculator,
} from "lucide-react";
import {
  Button,
  Input,
  ExpandableCard,
  RichTextEditor,
  Switch,
  Chip,
  toast,
} from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  InlineAITranslateAssist,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { saveMetricAction } from "../actions";
import { MetricItem } from "./MetricsStatsCards";

export interface MetricFormData {
  id?: number;
  label: string;
  value: number;
  prefix?: string | null;
  suffix?: string | null;
  decimals: number;
  order: number;
  description?: string | null;
  isFeatured?: boolean;
}

interface MetricPageValidationForm {
  label: string;
  value: string;
}

const metricPageValidationSchema: FormValidationSchema<MetricPageValidationForm> = {
  label: {
    required: "Label metrik wajib diisi",
    label: "Label Metrik",
    elementId: "metric-page-label",
  },
  value: {
    required: "Nilai target metrik wajib diisi",
    type: "number",
    label: "Nilai Target",
    elementId: "metric-page-value",
  },
};

interface MetricFormProps {
  initialMetric?: MetricFormData | null;
  mode: "create" | "edit";
}

export const METRIC_PRESETS = [
  { label: "Years Production", value: 4, prefix: "", suffix: "+", decimals: 0 },
  { label: "Projects Completed", value: 25, prefix: "", suffix: "+", decimals: 0 },
  { label: "Observed Uptime SLA", value: 99.9, prefix: "", suffix: "%", decimals: 1 },
  { label: "Code Commits", value: 1200, prefix: "", suffix: "+", decimals: 0 },
  { label: "API Requests Daily", value: 50, prefix: "", suffix: "K+", decimals: 0 },
  { label: "Client Satisfaction", value: 100, prefix: "", suffix: "%", decimals: 0 },
];

export function MetricForm({ initialMetric, mode }: MetricFormProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const sDict = t.admin.metrics;
  const [isPending, startTransition] = useTransition();

  // Controlled form states
  const [label, setLabel] = useState(initialMetric?.label || "");
  const [value, setValue] = useState<string>(
    initialMetric?.value !== undefined ? initialMetric.value.toString() : "0"
  );
  const [prefix, setPrefix] = useState(initialMetric?.prefix || "");
  const [suffix, setSuffix] = useState(initialMetric?.suffix || "");
  const [decimals, setDecimals] = useState<number>(initialMetric?.decimals ?? 0);
  const [order, setOrder] = useState<number>(initialMetric?.order ?? 0);
  const [description, setDescription] = useState(initialMetric?.description || "");
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialMetric?.isFeatured ?? true
  );

  const handleApplyPreset = (preset: typeof METRIC_PRESETS[0]) => {
    setLabel(preset.label);
    setValue(preset.value.toString());
    setPrefix(preset.prefix);
    setSuffix(preset.suffix);
    setDecimals(preset.decimals);
    toast.success(
      language === "en"
        ? `Preset "${preset.label}" applied successfully!`
        : `Preset "${preset.label}" berhasil diterapkan!`
    );
  };

  const { errors, validate, clearError } = useAdminFormValidation(
    metricPageValidationSchema,
    { showToastOnInvalid: true }
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({ label, value });
    if (!isValid) return;

    const numValue = parseFloat(value);

    startTransition(async () => {
      const formData = new FormData();
      if (initialMetric?.id) {
        formData.set("id", initialMetric.id.toString());
      }
      formData.set("label", label.trim());
      formData.set("value", numValue.toString());
      formData.set("prefix", prefix.trim());
      formData.set("suffix", suffix.trim());
      formData.set("decimals", decimals.toString());
      formData.set("order", order.toString());
      formData.set("description", description);
      formData.set("isFeatured", isFeatured ? "true" : "false");

      const res = await saveMetricAction(formData);
      if (res.success) {
        toast.success(
          mode === "create"
            ? sDict.toastCreated.replace("{label}", label)
            : sDict.toastUpdated.replace("{label}", label)
        );
        const targetId = res.id ?? initialMetric?.id;
        if (targetId) {
          router.push(`/admin/metrics/${targetId}`);
        } else {
          router.push("/admin/metrics");
        }
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastSaveFailed);
      }
    });
  };

  // Formatted preview value
  const numVal = parseFloat(value) || 0;
  const formattedVal = decimals > 0 ? numVal.toFixed(decimals) : numVal.toString();

  return (
    <form
      id="metric-form"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans"
    >
      {/* 1. Header & Breadcrumb (Clean header without duplicate buttons) */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/metrics"
            label={sDict.breadcrumbList}
            current={mode === "create" ? sDict.breadcrumbNew : sDict.breadcrumbEdit}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? sDict.createTitle
              : sDict.editTitle.replace("{label}", initialMetric?.label || label)}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? sDict.createSubtitle
              : sDict.editSubtitle.replace("{label}", initialMetric?.label || label)}
          </p>
        </div>
      </div>

      <AdminFormAlert errors={errors} />

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Form Fields (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Identitas & Nilai Metrik Produksi (Expandable) */}
          <ExpandableCard
            title={sDict.tabNumerical}
            description={sDict.tabNumericalDesc}
            icon={<Calculator className="w-4 h-4 text-purple-500" />}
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
                leftIcon={<BarChart2 className="w-4 h-4 text-purple-500" />}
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
                    variant="purple"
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
          </ExpandableCard>

          {/* Card 2: Dokumentasi & Metodologi Pengukuran (RichTextEditor) */}
          <ExpandableCard
            title={sDict.tabMethodology}
            description={sDict.tabMethodologyDesc}
            icon={<FileText className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            <div className="flex flex-col gap-2">
              <RichTextEditor
                label={sDict.methodologyLabel}
                name="description"
                value={description}
                onChange={setDescription}
                placeholder={sDict.methodologyPlaceholder}
                minHeight={180}
                allowDragResize={true}
                allowExpand={true}
                expandTitle={sDict.methodologyExpandTitle.replace(
                  "{label}",
                  label || (language === "en" ? "New Metric" : "Metrik Baru")
                )}
                headerAction={
                  <InlineAITranslateAssist
                    value={description}
                    onApply={setDescription}
                    fieldType="description"
                  />
                }
                helperText={sDict.methodologyHelper}
              />
            </div>
          </ExpandableCard>
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Sidebar Card 1: Status & Visibilitas Publik (Switch) */}
          <ExpandableCard
            title={sDict.sidebarStatusTitle}
            description={sDict.sidebarStatusDesc}
            icon={<Star className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-3">
              <Switch
                checked={isFeatured}
                onChange={setIsFeatured}
                label={sDict.switchActiveLabel}
                description={sDict.switchActiveDesc}
                color="purple"
              />

              <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/5">
                <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">
                  {sDict.currentStatusLabel}
                </span>
                {isFeatured ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-geist">
                    <CheckCircle2 className="w-3 h-3" />
                    {sDict.statusActiveBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-geist">
                    {sDict.statusHiddenBadge}
                  </span>
                )}
              </div>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 2: Live Metric Counter Preview */}
          <ExpandableCard
            title={sDict.sidebarCounterPreviewTitle}
            description={sDict.sidebarCounterPreviewDesc}
            icon={<Sparkles className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            <div className="p-4 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/20 flex flex-col gap-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-600 dark:text-purple-400 font-bold">
                {sDict.previewHomepageLabel}
              </span>

              <div className="p-4 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-sm flex flex-col gap-1">
                <span className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
                  {prefix}
                  {formattedVal}
                  {suffix}
                </span>
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  {label || (language === "en" ? "METRIC LABEL" : "LABEL METRIK")}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono mt-1">
                  {sDict.previewOrderBadge.replace("{order}", order.toString())}
                </span>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {sDict.previewAnimationNote}
              </p>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 3: Checklist Kelengkapan */}
          <ExpandableCard
            title={sDict.sidebarChecklistTitle}
            description={sDict.sidebarChecklistDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
              <li className="flex items-center gap-1.5">
                <span className={label ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {label ? "✓" : "○"}
                </span>
                <span>{sDict.checkLabelDefined}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={!isNaN(numVal) ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {!isNaN(numVal) ? "✓" : "○"}
                </span>
                <span>{sDict.checkValueValid.replace("{val}", formattedVal)}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={
                    description && description.trim() !== "<p></p>" && description.trim() !== ""
                      ? "text-emerald-500 font-bold"
                      : "text-zinc-400"
                  }
                >
                  {description && description.trim() !== "<p></p>" && description.trim() !== ""
                    ? "✓"
                    : "○"}
                </span>
                <span>{sDict.checkMethodologyLogged}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>{sDict.checkOrderRegistered.replace("{order}", order.toString())}</span>
              </li>
            </ul>
          </ExpandableCard>
        </div>
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="metric-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? sDict.floatingCreateMessage
            : sDict.floatingEditMessage.replace("{label}", label || (language === "en" ? "Metric" : "Metrik"))
        }
        description={sDict.floatingShortcutHint}
        saveLabel={
          mode === "create" ? sDict.floatingCreateButton : sDict.floatingEditButton
        }
        onCancel={() => router.push("/admin/metrics")}
      />
    </form>
  );
}

export default MetricForm;
