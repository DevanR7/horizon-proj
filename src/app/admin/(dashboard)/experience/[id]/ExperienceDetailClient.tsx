"use client";

import { sanitizeHtml } from "@/lib/sanitize";
import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Building,
  MapPin,
  Calendar,
  Clock,
  ArrowLeft,
  Edit2,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Hash,
  Eye,
  Layers,
  FileText,
  Sliders,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  ExpandableCard,
  toast,
} from "@/components/ui";
import { AdminFloatingActionButton, AdminBackButton, AdminActionMenu } from "@/components/admin";
import { calculateDuration, formatExperienceDate } from "../utils";
import {
  deleteExperienceAction,
  toggleExperienceCurrentAction,
  duplicateExperienceAction,
} from "../actions";
import { useLanguage } from "@/context/LanguageContext";

interface ExperienceDetailData {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location: string | null;
  startDate: Date | string;
  endDate: Date | string | null;
  isCurrent: boolean;
  description: string | null;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export function ExperienceDetailClient({
  experience: initialExp,
}: {
  experience: ExperienceDetailData;
}) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [experience, setExperience] = useState<ExperienceDetailData>(initialExp);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const duration = calculateDuration(
    experience.startDate,
    experience.endDate,
    experience.isCurrent,
    language
  );

  const startFormatted = formatExperienceDate(experience.startDate, language);
  const endFormatted = experience.isCurrent
    ? t.admin.experience.present
    : formatExperienceDate(experience.endDate, language);

  const getTypeTheme = () => {
    switch (experience.type) {
      case "EDUCATION":
        return {
          icon: <GraduationCap className="w-5 h-5 text-sky-500" />,
          badgeBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
          title: t.admin.experience.typeEducation,
        };
      case "ORGANIZATION":
        return {
          icon: <Users className="w-5 h-5 text-amber-500" />,
          badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
          title: t.admin.experience.typeOrganization,
        };
      default:
        return {
          icon: <BriefcaseBusiness className="w-5 h-5 text-rose-500" />,
          badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
          title: t.admin.experience.typeWork,
        };
    }
  };

  const theme = getTypeTheme();

  const handleToggleCurrent = () => {
    startTransition(async () => {
      const next = !experience.isCurrent;
      const res = await toggleExperienceCurrentAction(experience.id, next);
      if (res.success) {
        setExperience((prev) => ({
          ...prev,
          isCurrent: next,
          endDate: next ? null : new Date(),
        }));
        toast.success(
          next
            ? t.admin.experience.toastStatusActive.replace("{title}", experience.position)
            : t.admin.experience.toastStatusCompleted.replace("{title}", experience.position)
        );
        router.refresh();
      } else {
        toast.error(res.error || t.admin.experience.toastStatusFailed);
      }
    });
  };

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicateExperienceAction(experience.id);
      if (res.success && res.experience) {
        toast.success(t.admin.experience.toastDuplicated.replace("{title}", experience.position));
        router.push(`/admin/experience/${res.experience.id}`);
      } else {
        toast.error(res.error || t.admin.experience.toastDuplicateFailed);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteExperienceAction(experience.id);
      if (res.success) {
        toast.success(t.admin.experience.toastDeleted.replace("{title}", experience.position));
        router.push("/admin/experience");
        router.refresh();
      } else {
        toast.error(res.error || t.admin.experience.toastDeleteFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header & Navigation */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          <AdminBackButton
            href="/admin/experience"
            label={t.admin.experience.breadcrumbList}
            current={
              <span className="inline-flex items-center gap-1.5 truncate max-w-xs">
                <span className="font-mono text-zinc-400">#{experience.id}</span>
                <span>/</span>
                <span className="truncate">{experience.position}</span>
              </span>
            }
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {experience.position}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {experience.institution} {experience.location ? `• ${experience.location}` : ""}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
          <Link href={`/admin/experience/${experience.id}/edit`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              {language === "en" ? "Edit Experience" : "Edit Pengalaman"}
            </Button>
          </Link>

          <AdminActionMenu
            mode="button"
            label={language === "en" ? "More Actions" : "Aksi Lainnya"}
            size="sm"
            items={[
              {
                label: t.admin.experience.viewPublic,
                icon: <ExternalLink className="w-4 h-4" />,
                href: "/experience",
                external: true,
              },
              {
                label: experience.isCurrent
                  ? (language === "en" ? "Set as Completed" : "Tandai Telah Selesai")
                  : (language === "en" ? "Set as Still Active" : "Tandai Masih Aktif"),
                icon: <Clock className="w-4 h-4" />,
                onClick: handleToggleCurrent,
              },
              {
                label: language === "en" ? "Duplicate Entry" : "Duplikasi Entri",
                icon: <Copy className="w-4 h-4" />,
                onClick: handleDuplicate,
                disabled: isPending,
              },
              { separator: true },
              {
                label: language === "en" ? "Delete Experience" : "Hapus Pengalaman",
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
        {/* Left Column (8 Cols): Detail Records */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Ringkasan Posisi & Institusi */}
          <ExpandableCard
            title={t.admin.experience.detailOverviewTitle}
            description={t.admin.experience.detailOverviewDesc}
            icon={<Building className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            badge={
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${theme.badgeBg}`}>
                {theme.title}
              </span>
            }
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                  {t.admin.experience.labelPosition}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {experience.position}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                  {t.admin.experience.labelInstitution}
                </span>
                <span className="text-sm font-semibold text-[#800020] dark:text-[#ffb2b6]">
                  {experience.institution}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                  {t.admin.experience.labelLocation}
                </span>
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  {experience.location || t.admin.experience.locationFallback}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                  {t.admin.experience.labelCategory}
                </span>
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  {theme.icon}
                  {theme.title}
                </span>
              </div>

              {experience.type === "WORK" && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10 sm:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                    {t.admin.experience.fieldEmploymentType}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                        experience.employmentType === "INTERNSHIP"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                          : experience.employmentType === "CONTRACT"
                          ? "bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border-[#800020]/20"
                          : experience.employmentType === "FREELANCE"
                          ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
                          : experience.employmentType === "PART_TIME"
                          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                      }`}
                    >
                      {experience.employmentType === "INTERNSHIP"
                        ? t.expPage.badgeInternship
                        : experience.employmentType === "CONTRACT"
                        ? t.expPage.badgeContract
                        : experience.employmentType === "FREELANCE"
                        ? t.expPage.badgeFreelance
                        : experience.employmentType === "PART_TIME"
                        ? t.expPage.badgePartTime
                        : t.expPage.badgeFullTime}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {experience.employmentType === "INTERNSHIP"
                        ? (language === "en" ? "Industrial Internship / Practical Field Work" : "Magang Industri / Praktek Kerja Lapangan")
                        : (language === "en" ? "Corporate Employment" : "Pekerjaan Profesional Perusahaan")}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Status & Category badges inside card */}
            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Status & Klasifikasi:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-mono border uppercase ${theme.badgeBg}`}
              >
                {experience.type}
              </span>
              {experience.isCurrent ? (
                <Badge variant="emerald" size="sm">
                  {t.admin.experience.activeStatus}
                </Badge>
              ) : (
                <Badge variant="zinc" size="sm">
                  {language === "en" ? "Completed" : "Telah Selesai"}
                </Badge>
              )}
            </div>
          </ExpandableCard>

          {/* Card 2: Periode Waktu & Durasi Karir */}
          <ExpandableCard
            title={t.admin.experience.detailPeriodTitle}
            description={t.admin.experience.detailPeriodDesc}
            icon={<Calendar className="w-4 h-4 text-amber-500" />}
            badge={
              duration ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6]">
                  {duration}
                </span>
              ) : undefined
            }
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                  {t.admin.experience.startTenure}
                </span>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white font-mono">
                  {startFormatted}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                  {t.admin.experience.endTenure}
                </span>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white font-mono">
                  {endFormatted}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#800020]/5 border border-[#800020]/20">
                <span className="text-[10px] uppercase font-bold text-[#800020] dark:text-[#ffb2b6] tracking-wider block mb-1">
                  {t.admin.experience.totalEstDuration}
                </span>
                <span className="text-xs font-bold text-[#800020] dark:text-[#ffb2b6] font-mono">
                  {duration || t.admin.experience.lessThanMonth}
                </span>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 3: Narasi Tanggung Jawab & Capaian */}
          <ExpandableCard
            title={t.admin.experience.detailNarrativeTitle}
            description={t.admin.experience.detailNarrativeDesc}
            icon={<FileText className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            {experience.description ? (
              /<[a-z][\s\S]*>/i.test(experience.description) ? (
                <div
                  className="rich-text-content text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans space-y-3"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(experience.description) }}
                />
              ) : (
                <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans space-y-3">
                  {experience.description}
                </div>
              )
            ) : (
              <div className="p-8 text-center rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-dashed border-zinc-200 dark:border-white/10 flex flex-col items-center justify-center gap-2">
                <FileText className="w-8 h-8 text-zinc-400 opacity-40" />
                <span className="text-xs text-zinc-500 font-medium">
                  {t.admin.experience.noDescriptionYet}
                </span>
                <Link href={`/admin/experience/${experience.id}/edit`}>
                  <Button variant="secondary" size="xs" leftIcon={<Edit2 className="w-3 h-3" />}>
                    {t.admin.experience.addDescriptionBtn}
                  </Button>
                </Link>
              </div>
            )}
          </ExpandableCard>

          {/* Card 4: Pratinjau Tampilan Visual Timeline */}
          <ExpandableCard
            title={t.admin.experience.detailVisualNodeTitle}
            description={t.admin.experience.detailVisualNodeDesc}
            icon={<Eye className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            defaultExpanded={true}
          >
            <div className="relative pl-12 sm:pl-14 py-2">
              {/* Continuous Vertical Timeline Track (Mathematically centered on X axis at left-5 / sm:left-6) */}
              <div
                className="absolute left-5 sm:left-6 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#800020]/20 via-[#800020]/40 to-[#800020]/10 dark:from-[#800020]/10 dark:via-[#800020]/30 dark:to-[#800020]/5 pointer-events-none"
                aria-hidden="true"
              />

              {/* Timeline Dot Node (Mathematically Centered horizontally at left-5 / sm:left-6 and vertically aligned with the title) */}
              <div
                className="absolute left-5 sm:left-6 -translate-x-1/2 top-7 -translate-y-1/2 w-6 h-6 flex items-center justify-center pointer-events-none z-10"
                aria-hidden="true"
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full bg-white dark:bg-[#121217] border-2 shadow-sm ${
                    experience.type === "EDUCATION"
                      ? "border-sky-500 shadow-sky-500/25 ring-4 ring-sky-500/10"
                      : experience.type === "ORGANIZATION"
                      ? "border-amber-500 shadow-amber-500/25 ring-4 ring-amber-500/10"
                      : "border-rose-500 shadow-rose-500/25 ring-4 ring-rose-500/10"
                  }`}
                />
              </div>

              {/* Card Container */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/90 dark:border-white/10 hover:border-[#800020]/30 transition-all shadow-xs flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                      {experience.position}
                    </span>
                    {experience.type === "WORK" && (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                          experience.employmentType === "INTERNSHIP"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                            : experience.employmentType === "CONTRACT"
                            ? "bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border-[#800020]/20"
                            : experience.employmentType === "FREELANCE"
                            ? "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20"
                            : experience.employmentType === "PART_TIME"
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        }`}
                      >
                        {experience.employmentType === "INTERNSHIP"
                          ? t.expPage.badgeInternship
                          : experience.employmentType === "CONTRACT"
                          ? t.expPage.badgeContract
                          : experience.employmentType === "FREELANCE"
                          ? t.expPage.badgeFreelance
                          : experience.employmentType === "PART_TIME"
                          ? t.expPage.badgePartTime
                          : t.expPage.badgeFullTime}
                      </span>
                    )}
                  </div>
                  {experience.isCurrent && (
                    <Badge variant="emerald" size="sm">
                      {t.admin.experience.activeStatus}
                    </Badge>
                  )}
                </div>

                <div className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 opacity-80" />
                  <span>{experience.institution}</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono pt-0.5">
                  <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                    <Calendar className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />
                    {startFormatted} - {endFormatted}
                  </span>
                  {duration && (
                    <span className="flex items-center gap-1 text-zinc-400 font-sans">
                      <Clock className="w-3 h-3" />
                      {duration}
                    </span>
                  )}
                  {experience.location && (
                    <span className="flex items-center gap-1 text-zinc-400 font-sans">
                      <MapPin className="w-3 h-3 text-emerald-500" />
                      {experience.location}
                    </span>
                  )}
                </div>

                {experience.description && (
                  <div
                    className="prose dark:prose-invert max-w-none text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans pt-2 border-t border-zinc-200/60 dark:border-white/5 line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(experience.description) }}
                  />
                )}
              </div>
            </div>
          </ExpandableCard>
        </div>

        {/* Right Column (4 Cols): Sidebar Controls & Audit */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">

          {/* Audit Metadata Card */}
          <ExpandableCard
            title={t.admin.experience.detailAuditTitle}
            description={t.admin.experience.detailAuditDesc}
            icon={<Clock className="w-4 h-4 text-zinc-400" />}
            defaultExpanded={true}
          >
            <div className="space-y-2 text-zinc-600 dark:text-zinc-400 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.experience.dbId}
                </span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">
                  #{experience.id}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.experience.systemCategory}
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {experience.type}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.experience.dateCreated}
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(experience.createdAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.experience.lastUpdated}
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(experience.updatedAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.experience.priorityOrder}
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  #{experience.order}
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
        title={t.admin.experience.deleteModalTitle}
        description={t.admin.experience.deleteModalDesc.replace(
          "{title}",
          `${experience.position} - ${experience.institution}`
        )}
        confirmText={t.admin.experience.deleteBtn}
        cancelText={t.admin.experience.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* Floating Action Button (FAB) for Edit Action & Scroll-to-Top */}
      <AdminFloatingActionButton
        href={`/admin/experience/${experience.id}/edit`}
        label={t.admin.experience.editExperience}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default ExperienceDetailClient;
