"use client";

import React, { useTransition, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Cpu,
  Layers,
  Edit2,
  Trash2,
  ExternalLink,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Copy,
  Hash,
} from "lucide-react";
import {
  Button,
  toast,
  ConfirmDialog,
  ExpandableCard,
  RichTextContent,
} from "@/components/ui";
import { AdminPageHeader, AdminFloatingActionButton, AdminBackButton, AdminActionMenu } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";
import { deletePillarAction, duplicatePillarAction } from "../actions";

export function PillarDetailClient({ pillar }: { pillar: PillarItem }) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const [isPending, startTransition] = useTransition();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const specList = pillar.specs
    ? pillar.specs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicatePillarAction(pillar.id);
      if (res.success && res.pillar) {
        toast.success(sDict.toastPillarDuplicated.replace("{title}", pillar.title));
        router.push(`/admin/pillars-process/pillars/${res.pillar.id}`);
      } else {
        toast.error(res.error || sDict.toastPillarDuplicateFailed);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deletePillarAction(pillar.id);
      if (res.success) {
        toast.success(sDict.toastPillarDeleted.replace("{title}", pillar.title));
        router.push("/admin/pillars-process");
      } else {
        toast.error(res.error || sDict.toastPillarDeleteFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 font-sans pb-24">
      {/* 1. Header with Breadcrumb and Actions */}
      <div className="flex flex-col gap-2">
        <AdminBackButton
          href="/admin/pillars-process"
          label={sDict.breadcrumbBack}
        />

        <AdminPageHeader
          category={sDict.category}
          badgeText={`Pillar #${pillar.order}`}
          title={pillar.title}
          subtitle={sDict.pillarDetailSubtitle}
          actions={
            <div className="flex items-center gap-2.5">
              <Link href={`/admin/pillars-process/pillars/${pillar.id}/edit`}>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                >
                  {sDict.btnEditPillar}
                </Button>
              </Link>

              <AdminActionMenu
                mode="button"
                label="Aksi Lainnya"
                size="sm"
                items={[
                  {
                    label: sDict.viewAbout,
                    icon: <ExternalLink className="w-4 h-4" />,
                    href: "/about",
                    external: true,
                  },
                  {
                    label: sDict.duplicateTooltip,
                    icon: <Copy className="w-4 h-4" />,
                    onClick: handleDuplicate,
                    disabled: isPending,
                  },
                  { separator: true },
                  {
                    label: sDict.deletePillarConfirmBtn || "Hapus",
                    icon: <Trash2 className="w-4 h-4" />,
                    variant: "danger",
                    onClick: () => setIsDeleteOpen(true),
                  },
                ]}
              />
            </div>
          }
        />
      </div>

      {/* 2. Top Metric Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40">
            {renderPillarOrStepIcon(pillar.iconName || "Cpu", "w-5 h-5")}
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statRepresentativeIcon}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {pillar.iconName || "Cpu"}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statGridOrder}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Slot #{pillar.order}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statSpecsCount}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {specList.length} {sDict.statSpecsUnit}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statDisplayStatus}
            </div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {sDict.statActivePublished}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Detailed Information Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Details */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ExpandableCard
            title={sDict.cardNarrativeTitle}
            description={sDict.cardNarrativeDesc}
            defaultExpanded={true}
          >
            <RichTextContent
              content={pillar.description}
              defaultAlign="left"
              hyphenatePlain={false}
              className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed"
            />
          </ExpandableCard>

          <ExpandableCard
            title={sDict.cardSpecsTitle}
            description={sDict.cardSpecsDesc}
            defaultExpanded={true}
          >
            {specList.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {specList.map((spec, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40 text-xs font-medium"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#800020]" />
                    {spec}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-400 italic">
                {sDict.noSpecsRegistered}
              </p>
            )}
          </ExpandableCard>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/30 bg-rose-50/30 dark:bg-rose-950/10 p-5 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-rose-900 dark:text-rose-300">
                {sDict.dangerZoneTitle}
              </h4>
              <p className="text-xs text-rose-700/80 dark:text-rose-400/80 mt-0.5">
                {sDict.dangerZoneDesc}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              {sDict.btnDeletePillar}
            </Button>
          </div>
        </div>

        {/* Sidebar: Public Preview Card */}
        <div className="lg:col-span-4 flex flex-col gap-6 sticky top-6">
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {sDict.cardPublicVisual}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40 font-mono">
                Order #{pillar.order}
              </span>
            </div>

            <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shadow-xs">
                  {renderPillarOrStepIcon(pillar.iconName || "Cpu", "w-5 h-5")}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {pillar.title}
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    icon: {pillar.iconName || "Cpu"}
                  </span>
                </div>
              </div>

              <RichTextContent
                content={pillar.description}
                defaultAlign="left"
                hyphenatePlain={false}
                className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-4"
              />

              {specList.length > 0 && (
                <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-wrap gap-1.5">
                  {specList.map((spec, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button for quick edit */}
      <AdminFloatingActionButton
        href={`/admin/pillars-process/pillars/${pillar.id}/edit`}
        label={sDict.btnEditPillar}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title={sDict.deletePillarConfirmTitle}
        description={sDict.deletePillarConfirmDesc.replace(
          "{title}",
          pillar.title
        )}
        confirmText={sDict.deletePillarConfirmBtn}
        cancelText={sDict.btnCancel}
        variant="danger"
      />
    </div>
  );
}

export default PillarDetailClient;
