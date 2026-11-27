"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { detectHtmlTextAlign, setHtmlTextAlign, type RichTextAlign } from "@/lib/sanitize";
import { saveMetricAction } from "../actions";
import {
  MetricIdentityCard,
  METRIC_PRESETS,
} from "./MetricIdentityCard";
import { MetricNarrativeCard } from "./MetricNarrativeCard";
import { MetricPublishingSidebar } from "./MetricPublishingSidebar";

export { METRIC_PRESETS };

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
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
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
          <MetricIdentityCard
            label={label}
            setLabel={setLabel}
            value={value}
            setValue={setValue}
            prefix={prefix}
            setPrefix={setPrefix}
            suffix={suffix}
            setSuffix={setSuffix}
            decimals={decimals}
            setDecimals={setDecimals}
            order={order}
            setOrder={setOrder}
            align={detectHtmlTextAlign(description) || "left"}
            onAlignChange={(nextAlign: RichTextAlign) =>
              setDescription((prev) => setHtmlTextAlign(prev, nextAlign))
            }
            errors={errors}
            clearError={clearError}
            handleApplyPreset={handleApplyPreset}
          />

          <MetricNarrativeCard
            label={label}
            description={description}
            setDescription={setDescription}
          />
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <MetricPublishingSidebar
          isFeatured={isFeatured}
          setIsFeatured={setIsFeatured}
          prefix={prefix}
          formattedVal={formattedVal}
          suffix={suffix}
          label={label}
          order={order}
          numVal={numVal}
          description={description}
        />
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
