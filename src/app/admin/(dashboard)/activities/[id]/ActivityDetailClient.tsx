"use client";

import { sanitizeHtml } from "@/lib/sanitize";
import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users2,
  Building2,
  Calendar,
  MapPin,
  ExternalLink,
  Tag,
  FileText,
  Star,
  ArrowLeft,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Layers,
  Download,
  Maximize2,
  Briefcase,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  ExpandableCard,
  toast,
} from "@/components/ui";
import { AdminFloatingActionButton, AdminBackButton, AdminActionMenu } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { deleteActivityAction, toggleActivityFeaturedAction } from "../actions";
import { getActivityTypeLabels } from "../types";
import { calculateActivityDuration, formatActivityDate } from "../utils";

interface ActivityDetailData {
  id: number;
  title: string;
  type: string;
  organization: string;
  role?: string | null;
  location?: string | null;
  startDate: Date | string;
  endDate?: Date | string | null;
  isCurrent: boolean;
  description?: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  skills?: string | null;
  linkUrl?: string | null;
  isFeatured: boolean;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export function ActivityDetailClient({
  activity,
}: {
  activity: ActivityDetailData;
}) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const actDict = t.admin.activities;
  const [isPending, startTransition] = useTransition();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const typeLabels = getActivityTypeLabels(t);
  const typeMeta =
    typeLabels[activity.type] || typeLabels.OTHER;

  const isPdf = activity.attachmentUrl?.toLowerCase().endsWith(".pdf");
  const isImage =
    activity.attachmentUrl &&
    (activity.attachmentUrl.toLowerCase().endsWith(".png") ||
      activity.attachmentUrl.toLowerCase().endsWith(".jpg") ||
      activity.attachmentUrl.toLowerCase().endsWith(".jpeg") ||
      activity.attachmentUrl.toLowerCase().endsWith(".webp"));

  const durationFormatted = calculateActivityDuration(
    activity.startDate,
    activity.endDate || null,
    activity.isCurrent,
    language
  );

  const startDateFormatted = formatActivityDate(activity.startDate, language);
  const endDateFormatted = activity.isCurrent
    ? actDict.present
    : formatActivityDate(activity.endDate || null, language);

  const parsedSkills = activity.skills
    ? activity.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteActivityAction(activity.id);
      if (res.success) {
        toast.success(actDict.toastDeleted.replace("{title}", activity.title));
        router.push("/admin/activities");
        router.refresh();
      } else {
        toast.error(res.error || actDict.toastDeleteFailed);
      }
    });
  };

  const handleToggleFeatured = () => {
    startTransition(async () => {
      const res = await toggleActivityFeaturedAction(
        activity.id,
        !activity.isFeatured
      );
      if (res.success) {
        toast.success(
          activity.isFeatured
            ? actDict.toastFeaturedOff
            : actDict.toastFeaturedOn
        );
        router.refresh();
      } else {
        toast.error(res.error || actDict.toastFeaturedFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/activities"
            label={actDict.breadcrumbList}
            current={actDict.breadcrumbDetail.replace("{id}", String(activity.id))}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {activity.title}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {activity.organization} {activity.role ? `• ${activity.role}` : ""} {activity.location ? `• ${activity.location}` : ""}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
          <Link href={`/admin/activities/${activity.id}/edit`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              {actDict.btnEdit}
            </Button>
          </Link>

          <AdminActionMenu
            mode="button"
            label={language === "en" ? "More Actions" : "Aksi Lainnya"}
            size="sm"
            items={[
              {
                label: activity.isFeatured
                  ? (language === "en" ? "Remove from Featured" : "Hapus dari Unggulan")
                  : (language === "en" ? "Set as Featured" : "Jadikan Unggulan"),
                icon: <Star className="w-4 h-4" />,
                onClick: handleToggleFeatured,
              },
              {
                label: actDict.btnPubCoverage,
                icon: <ExternalLink className="w-4 h-4" />,
                href: activity.linkUrl || undefined,
                external: true,
                hidden: !activity.linkUrl,
              },
              {
                label: actDict.btnDownloadFile,
                icon: <Download className="w-4 h-4" />,
                href: activity.attachmentUrl || undefined,
                external: true,
                hidden: !activity.attachmentUrl,
              },
              { separator: true },
              {
                label: actDict.btnDelete,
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
        {/* Left Column (8 Cols): Narrative & Responsibility Breakdown */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card: Masa Bakti & Jabatan */}
          <ExpandableCard
            title={actDict.cardTenureTitle}
            description={actDict.cardTenureDesc}
            icon={<Calendar className="w-4 h-4 text-sky-500" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  Organisasi / Lembaga
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
                  <span>{activity.organization}</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  Jabatan / Peran
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-zinc-400" />
                  <span>{activity.role || "-"}</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  Lokasi
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-zinc-400" />
                  <span>{activity.location || "-"}</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {actDict.labelTenurePeriod}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {startDateFormatted} - {endDateFormatted}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {actDict.labelEstDuration}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-sky-500" />
                  {durationFormatted || "-"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {actDict.labelActiveStatus}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  {activity.isCurrent ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">{actDict.activeStatusCurrent}</span>
                    </>
                  ) : (
                    <span>{actDict.activeStatusFinished}</span>
                  )}
                </span>
              </div>
            </div>

            {/* Extra status badges inside card */}
            <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Kategori & Tampilan:</span>
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${typeMeta.badgeBg} ${typeMeta.color}`}
              >
                {typeMeta.label}
              </span>
              {activity.isFeatured && (
                <Badge variant="amber" size="sm">
                  <Star className="w-3 h-3 mr-1 fill-amber-500" />
                  {actDict.featuredBadge}
                </Badge>
              )}
            </div>
          </ExpandableCard>

          {/* Card: Uraian Tanggung Jawab & Capaian */}
          <ExpandableCard
            title={actDict.cardNarrativeTitle}
            description={actDict.cardNarrativeDesc}
            icon={<FileText className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            {activity.description ? (
              /<[a-z][\s\S]*>/i.test(activity.description) ? (
                <div
                  className="rich-text-content text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans space-y-3"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(activity.description) }}
                />
              ) : (
                <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans space-y-3">
                  {activity.description}
                </div>
              )
            ) : (
              <p className="text-xs text-zinc-400 italic">
                {actDict.noNarrative}
              </p>
            )}

            {parsedSkills.length > 0 && (
              <div className="pt-4 border-t border-zinc-100 dark:border-white/5 flex flex-col gap-2">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider font-mono">
                  {actDict.relatedSkills}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {parsedSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </ExpandableCard>
        </div>

        {/* Right Column (4 Cols): Digital Assets & System Metadata */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Card: Berkas Lampiran SK / Sertifikat */}
          <ExpandableCard
            title={actDict.cardDocumentTitle}
            description={actDict.cardDocumentDesc}
            icon={<FileText className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            {activity.attachmentUrl ? (
              <div className="flex flex-col gap-3">
                {isImage ? (
                  <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-white/10 max-h-56 bg-zinc-100 dark:bg-zinc-800 relative group">
                    <img
                      src={activity.attachmentUrl}
                      alt={activity.title}
                      className="w-full h-auto object-cover"
                    />
                    <a
                      href={activity.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-medium"
                    >
                      <Maximize2 className="w-4 h-4" />
                      <span>{language === "id" ? "Buka Ukuran Penuh" : "Open Full View"}</span>
                    </a>
                  </div>
                ) : isPdf ? (
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-white/10 flex items-center gap-3">
                    <FileText className="w-8 h-8 text-rose-500 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                        {actDict.docProofPdfTitle}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {actDict.docProofPdfSub}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-white/10 flex items-center gap-3">
                    <FileText className="w-6 h-6 text-zinc-400 shrink-0" />
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
                      {activity.attachmentName || activity.attachmentUrl}
                    </span>
                  </div>
                )}

                <a
                  href={activity.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-[#800020] hover:bg-[#6b081e] text-white shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{actDict.btnViewFullDocument}</span>
                </a>
              </div>
            ) : (
              <p className="text-xs text-zinc-400 italic">
                {actDict.noDocumentAttached}
              </p>
            )}
          </ExpandableCard>

          {/* Card: Metadata Sistem */}
          <ExpandableCard
            title={actDict.cardAuditTitle}
            description={actDict.cardAuditDesc}
            icon={<Layers className="w-4 h-4 text-zinc-400" />}
            defaultExpanded={true}
          >
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2.5">
              <div className="flex items-center justify-between">
                <span>{language === "id" ? "Dibuat:" : "Created:"}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(activity.createdAt).toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{language === "id" ? "Terakhir Diperbarui:" : "Last Updated:"}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(activity.updatedAt).toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{actDict.displayOrderLabel}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  #{activity.order}
                </span>
              </div>
            </div>
          </ExpandableCard>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title={actDict.deleteDetailModalTitle}
        description={actDict.deleteDetailModalDesc
          .replace("{title}", activity.title)
          .replace("{organization}", activity.organization)}
        confirmText={actDict.deleteDetailConfirmBtn}
        cancelText={actDict.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* Floating Action Button (FAB) for Edit Action & Scroll-to-Top */}
      <AdminFloatingActionButton
        href={`/admin/activities/${activity.id}/edit`}
        label={actDict.btnEdit}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default ActivityDetailClient;
