"use client";

import { stripHtml } from "@/lib/utils";
import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  ArrowLeft,
  Edit2,
  Trash2,
  Hash,
  CheckCircle2,
  FileText,
  Star,
  Activity,
  Calculator,
  ExternalLink,
  Copy,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  ExpandableCard,
  RichTextContent,
  toast,
} from "@/components/ui";
import {
  AdminFloatingActionButton,
  AdminBackButton,
  AdminActionMenu,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import {
  deleteMetricAction,
  toggleMetricFeaturedAction,
  duplicateMetricAction,
} from "../actions";
import { MetricItem } from "../components/MetricsStatsCards";

export function MetricDetailClient({ metric }: { metric: MetricItem }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const sDict = t.admin.metrics;
  const [isPending, startTransition] = useTransition();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isFeatured, setIsFeatured] = useState(Boolean(metric.isFeatured));

  const handleToggleFeatured = () => {
    startTransition(async () => {
      const nextFeatured = !isFeatured;
      const res = await toggleMetricFeaturedAction(metric.id, nextFeatured);
      if (res.success) {
        setIsFeatured(nextFeatured);
        toast.success(
          nextFeatured
            ? (language === "en" ? "Metric showcased" : "Metrik berhasil ditampilkan")
            : (language === "en" ? "Metric hidden from showcase" : "Metrik berhasil disembunyikan")
        );
        router.refresh();
      } else {
        toast.error(
          res.error || (language === "en" ? "Failed to update metric" : "Gagal memperbarui metrik")
        );
      }
    });
  };

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicateMetricAction(metric.id);
      if (res.success && res.metric) {
        toast.success(
          sDict.toastDuplicated.replace("{label}", metric.label)
        );
        router.push(`/admin/metrics/${res.metric.id}`);
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastDuplicateFailed);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteMetricAction(metric.id);
      if (res.success) {
        toast.success(sDict.toastDeleted.replace("{label}", metric.label));
        router.push("/admin/metrics");
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastDeleteFailed);
      }
    });
  };

  const formattedVal =
    metric.decimals > 0
      ? metric.value.toFixed(metric.decimals)
      : metric.value.toString();

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Header & Breadcrumb (Clean header without duplicate Edit button) */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/metrics"
            label={sDict.breadcrumbList}
            current={sDict.breadcrumbDetail.replace("{id}", metric.id.toString())}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {metric.prefix}
            {formattedVal}
            {metric.suffix} · {metric.label}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {sDict.orderPos.replace("{order}", metric.order.toString())} • {metric.isFeatured ? sDict.statusActiveBadge : sDict.statusHiddenBadge}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
          <Link href={`/admin/metrics/${metric.id}/edit`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              {sDict.btnEdit}
            </Button>
          </Link>

          <AdminActionMenu
            mode="button"
            label={language === "en" ? "More Actions" : "Aksi Lainnya"}
            size="sm"
            items={[
              {
                label: sDict.duplicateTooltip || "Duplikat",
                icon: <Copy className="w-4 h-4" />,
                onClick: handleDuplicate,
                disabled: isPending,
              },
              {
                label: isFeatured
                  ? (sDict.statusHiddenBadge || "Sembunyikan")
                  : (sDict.statusActiveBadge || "Tampilkan di Beranda"),
                icon: <CheckCircle2 className="w-4 h-4" />,
                onClick: handleToggleFeatured,
                disabled: isPending,
              },
              { separator: true },
              {
                label: sDict.btnDelete,
                icon: <Trash2 className="w-4 h-4" />,
                variant: "danger",
                onClick: () => setDeleteDialogOpen(true),
              },
            ]}
          />
        </div>
      </div>

      {/* 2. Main Content Grid (Two Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 Cols): Specifications & Documentation */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Identitas & Besaran Angka */}
          <ExpandableCard
            title={sDict.cardIdentityTitle}
            description={sDict.cardIdentityDesc}
            icon={<Calculator className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.formattedValueLabel}
                </span>
                <span className="text-2xl font-black text-zinc-900 dark:text-white font-geist">
                  {metric.prefix}
                  {formattedVal}
                  {metric.suffix}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.indicatorLabel}
                </span>
                <span className="text-sm font-bold text-zinc-900 dark:text-white font-sans uppercase">
                  {metric.label}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.colOrder}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5 text-amber-500" />
                  <span>{sDict.orderPos.replace("{order}", metric.order.toString())}</span>
                </span>
              </div>
            </div>

            {/* Extra status badges inside card */}
            <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-none">Status & Presisi:</span>
              {metric.isFeatured ? (
                <Badge
                  variant="emerald"
                  size="sm"
                  icon={<CheckCircle2 className="w-3 h-3" />}
                >
                  {sDict.statusActiveBadge}
                </Badge>
              ) : (
                <Badge variant="zinc" size="sm">
                  {sDict.statusHiddenBadge}
                </Badge>
              )}
              <Badge variant="burgundy" size="sm">
                {metric.decimals > 0
                  ? `${metric.decimals} ${sDict.decimalsUnit}`
                  : sDict.integerLabel}
              </Badge>
            </div>
          </ExpandableCard>

          {/* Card 2: Metodologi Pengukuran & Justifikasi Data */}
          <ExpandableCard
            title={sDict.cardMethodologyTitle}
            description={sDict.cardMethodologyDesc}
            icon={<FileText className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            {stripHtml(metric.description).trim() ? (
              <RichTextContent
                content={metric.description}
                defaultAlign="left"
                hyphenatePlain={false}
                className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a]"
              />
            ) : (
              <div className="p-6 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] text-center">
                <p className="text-xs text-zinc-400 italic">
                  {sDict.noMethodology}
                </p>
              </div>
            )}
          </ExpandableCard>
        </div>

        {/* Right Column (4 Cols): Format Config & Audit */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Card: Format & Visual Simulator */}
          <ExpandableCard
            title={sDict.cardFormatSpecTitle}
            description={sDict.cardFormatSpecDesc}
            icon={<Activity className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a]">
              <div className="flex items-center justify-between">
                <span>{sDict.pureFloatLabel}:</span>
                <span className="font-mono text-zinc-900 dark:text-white font-bold">
                  {metric.value}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>{sDict.fieldPrefix}:</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {metric.prefix || sDict.emptyAffix}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>{sDict.fieldSuffix}:</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {metric.suffix || sDict.emptyAffix}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>{sDict.decimalsLabel}:</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {metric.decimals}
                </span>
              </div>
            </div>
          </ExpandableCard>

          {/* Card: Audit Sistem */}
          <ExpandableCard
            title={sDict.cardAuditTitle}
            description={sDict.cardAuditDesc}
            icon={<Hash className="w-4 h-4 text-zinc-400" />}
            defaultExpanded={true}
          >
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2.5">
              <div className="flex items-center justify-between">
                <span>{sDict.auditMetricId}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  #{metric.id}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{sDict.auditHomepageStatus}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {metric.isFeatured ? sDict.auditStatusActive : sDict.auditStatusArchive}
                </span>
              </div>

              {metric.createdAt && (
                <div className="flex items-center justify-between">
                  <span>{sDict.auditCreated}</span>
                  <span className="font-mono text-zinc-900 dark:text-white">
                    {new Date(metric.createdAt).toLocaleDateString(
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

              {metric.updatedAt && (
                <div className="flex items-center justify-between">
                  <span>{sDict.auditUpdated}</span>
                  <span className="font-mono text-zinc-900 dark:text-white">
                    {new Date(metric.updatedAt).toLocaleDateString(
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
          </ExpandableCard>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title={sDict.deleteConfirmTitle}
        description={sDict.deleteConfirmDesc.replace("{label}", metric.label)}
        confirmText={sDict.deleteConfirmBtn}
        cancelText={sDict.btnCancel}
        variant="danger"
        isLoading={isPending}
      />

      {/* Floating Action Button (FAB) for Edit Action & Scroll-to-Top */}
      <AdminFloatingActionButton
        href={`/admin/metrics/${metric.id}/edit`}
        label={sDict.btnEdit}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default MetricDetailClient;
