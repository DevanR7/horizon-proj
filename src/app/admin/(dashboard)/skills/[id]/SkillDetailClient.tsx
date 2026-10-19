"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Layers,
  Sparkles,
  ArrowLeft,
  Edit2,
  Trash2,
  ExternalLink,
  Hash,
  ImageIcon,
  CheckCircle2,
  FileText,
  Star,
  Gauge,
  Copy,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  ExpandableCard,
  TechIcon,
  toast,
} from "@/components/ui";
import {
  AdminFloatingActionButton,
  AdminBackButton,
  AdminActionMenu,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import {
  deleteSkillAction,
  toggleSkillFeaturedAction,
  duplicateSkillAction,
} from "../actions";

export interface SkillDetailData {
  id: number;
  name: string;
  category: string | null;
  iconName: string | null;
  imageUrl?: string | null;
  order: number;
  description?: string | null;
  isFeatured?: boolean;
  proficiency?: number | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export function SkillDetailClient({ skill }: { skill: SkillDetailData }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const sDict = t.admin.skills;
  const [isPending, startTransition] = useTransition();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isFeatured, setIsFeatured] = useState(Boolean(skill.isFeatured));

  const handleToggleFeatured = () => {
    startTransition(async () => {
      const nextFeatured = !isFeatured;
      const res = await toggleSkillFeaturedAction(skill.id, nextFeatured);
      if (res.success) {
        setIsFeatured(nextFeatured);
        toast.success(
          nextFeatured
            ? (language === "en" ? "Skill set as featured" : "Keahlian dijadikan unggulan")
            : (language === "en" ? "Skill removed from featured" : "Keahlian dihapus dari unggulan")
        );
        router.refresh();
      } else {
        toast.error(
          res.error || (language === "en" ? "Failed to update skill" : "Gagal memperbarui keahlian")
        );
      }
    });
  };

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicateSkillAction(skill.id);
      if (res.success && res.skill) {
        toast.success(sDict.toastDuplicated.replace("{name}", skill.name));
        router.push(`/admin/skills/${res.skill.id}`);
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastDuplicateFailed);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteSkillAction(skill.id);
      if (res.success) {
        toast.success(sDict.toastDeleted.replace("{name}", skill.name));
        router.push("/admin/skills");
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastDeleteFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Header & Breadcrumb (Clean header without duplicate Edit button) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-1.5">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/skills"
            label={sDict.breadcrumbList}
            current={sDict.breadcrumbDetail.replace("{id}", String(skill.id))}
          />

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <TechIcon
                  name={skill.iconName}
                  imageUrl={skill.imageUrl}
                  className="w-6 h-6"
                />
              </div>
              <span>{skill.name}</span>
            </h1>

            {skill.category && (
              <Badge variant="purple" size="sm">
                {skill.category}
              </Badge>
            )}

            <Badge variant="zinc" size="sm">
              {sDict.orderPos.replace("{order}", String(skill.order))}
            </Badge>

            {skill.isFeatured && (
              <Badge variant="amber" size="sm">
                <Star className="w-3 h-3 mr-1 fill-current" />
                {sDict.featuredBadge}
              </Badge>
            )}

            <Badge variant="purple" size="sm">
              <Gauge className="w-3 h-3 mr-1" />
              {skill.proficiency ?? 85}% {sDict.colProficiency}
            </Badge>

            {skill.imageUrl ? (
              <Badge variant="purple" size="sm">
                <Sparkles className="w-3 h-3 mr-1" />
                {sDict.customLogoBadge}
              </Badge>
            ) : (
              <Badge variant="emerald" size="sm">
                {sDict.officialSvgBadge}
              </Badge>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <Link href={`/admin/skills/${skill.id}/edit`}>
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
                  ? (sDict.starUnfeaturedTooltip || "Hapus dari Unggulan")
                  : (sDict.starFeaturedTooltip || "Jadikan Unggulan"),
                icon: <Star className="w-4 h-4" />,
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
        {/* Left Column (8 Cols): Specifications, Documentation & Ticker Simulator */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Identitas & Konfigurasi */}
          <ExpandableCard
            title={sDict.cardIdentityTitle}
            description={sDict.cardIdentityDesc}
            icon={<Layers className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.labelOfficialName}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white uppercase tracking-wider font-geist">
                  {skill.name}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.labelCategory}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {skill.category || sDict.categoryGeneral}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.labelOrder}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5 text-amber-500" />
                  <span>{sDict.orderPos.replace("{order}", String(skill.order))}</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {sDict.labelProficiency}
                </span>
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 font-mono">
                  {skill.proficiency ?? 85}%
                </span>
              </div>
            </div>

            {/* Proficiency visual bar */}
            <div className="mt-3 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>{sDict.barProficiencyLabel}</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {skill.proficiency ?? 85}%
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${skill.proficiency ?? 85}%` }}
                />
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Uraian Dokumentasi & Catatan Implementasi Teknis */}
          <ExpandableCard
            title={sDict.cardDocsTitle}
            description={sDict.cardDocsDesc}
            icon={<FileText className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            {skill.description ? (
              <div
                className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a]"
                dangerouslySetInnerHTML={{ __html: skill.description }}
              />
            ) : (
              <div className="p-6 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] text-center">
                <p className="text-xs text-zinc-400 italic">
                  {sDict.noDocs}
                </p>
              </div>
            )}
          </ExpandableCard>

          {/* Card 3: Simulasi Running Ribbon Ticker */}
          <ExpandableCard
            title={sDict.cardSimulationTitle}
            description={sDict.cardSimulationDesc}
            icon={<Sparkles className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-600 dark:text-purple-400 font-bold">
                {sDict.liveRibbonBadgePreview}
              </span>

              <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-sm self-start">
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  <TechIcon
                    name={skill.iconName}
                    imageUrl={skill.imageUrl}
                    className="w-7 h-7"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-zinc-900 dark:text-white uppercase tracking-wider font-geist">
                    {skill.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-400 font-sans">
                      {skill.category || sDict.categoryGeneral}
                    </span>
                    <span className="text-[10px] text-indigo-500 font-mono font-semibold">
                      • {skill.proficiency ?? 85}%
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {sDict.liveRibbonBadgeDesc}
              </p>
            </div>
          </ExpandableCard>
        </div>

        {/* Right Column (4 Cols): Visual Assets & Audit */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Card: Aset Ikon & Berkas */}
          <ExpandableCard
            title={sDict.cardVisualAssetTitle}
            description={sDict.cardVisualAssetDesc}
            icon={<ImageIcon className="w-4 h-4 text-sky-500" />}
            defaultExpanded={true}
          >
            <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] gap-3 text-center">
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] flex items-center justify-center shadow-xs">
                <TechIcon
                  name={skill.iconName}
                  imageUrl={skill.imageUrl}
                  className="w-9 h-9"
                />
              </div>

              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  {skill.imageUrl ? sDict.customLogoFile : sDict.officialBrandIcon}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {skill.imageUrl || `TechIcon: ${skill.iconName || "Nextjs"}`}
                </span>
              </div>
            </div>
          </ExpandableCard>

          {/* Card: Audit Sistem */}
          <ExpandableCard
            title={sDict.cardAuditTitle}
            description={sDict.cardAuditDesc}
            icon={<Layers className="w-4 h-4 text-zinc-400" />}
            defaultExpanded={true}
          >
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2.5">
              <div className="flex items-center justify-between">
                <span>{sDict.auditSkillId}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  #{skill.id}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{sDict.auditFeaturedStatus}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {skill.isFeatured ? sDict.auditFeaturedYes : sDict.auditFeaturedNo}
                </span>
              </div>

              {skill.createdAt && (
                <div className="flex items-center justify-between">
                  <span>{sDict.auditCreated}</span>
                  <span className="font-mono text-zinc-900 dark:text-white">
                    {new Date(skill.createdAt).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              )}

              {skill.updatedAt && (
                <div className="flex items-center justify-between">
                  <span>{sDict.auditUpdated}</span>
                  <span className="font-mono text-zinc-900 dark:text-white">
                    {new Date(skill.updatedAt).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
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
        description={sDict.deleteConfirmDesc.replace("{name}", skill.name)}
        confirmText={sDict.deleteConfirmBtn}
        cancelText={sDict.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* Floating Action Button (FAB) for Edit Action & Scroll-to-Top */}
      <AdminFloatingActionButton
        href={`/admin/skills/${skill.id}/edit`}
        label={sDict.btnEdit}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default SkillDetailClient;
