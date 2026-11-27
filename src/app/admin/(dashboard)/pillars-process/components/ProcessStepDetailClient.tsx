"use client";

import React, { useTransition, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Workflow,
  Edit2,
  Trash2,
  ExternalLink,
  Copy,
  Hash,
  Globe,
  Tag,
  CheckCircle2,
  Target,
  ArrowLeft,
} from "lucide-react";
import {
  Button,
  toast,
  ConfirmDialog,
  ExpandableCard,
  RichTextContent,
} from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingActionButton,
  TabSwitcher,
  AdminBackButton,
  AdminActionMenu,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";
import { deleteProcessStepAction, duplicateProcessStepAction } from "../actions";
import { parsePracticesData } from "./presets";

export function ProcessStepDetailClient({ step }: { step: StepItem }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const [isPending, startTransition] = useTransition();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [langTab, setLangTab] = useState<"en" | "id">(language === "id" ? "id" : "en");

  useEffect(() => {
    setLangTab(language === "id" ? "id" : "en");
  }, [language]);

  const practices = parsePracticesData(step.previewData);
  const tagsList = (langTab === "id" ? step.tagsId || step.tags : step.tags)
    ? (langTab === "id" ? step.tagsId || step.tags : step.tags)!
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicateProcessStepAction(step.id);
      if (res.success && res.step) {
        toast.success(sDict.toastStepDuplicated.replace("{title}", step.title));
        router.push(`/admin/pillars-process/process/${res.step.id}`);
      } else {
        toast.error(res.error || sDict.toastStepDuplicateFailed);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteProcessStepAction(step.id);
      if (res.success) {
        toast.success(sDict.toastStepDeleted.replace("{title}", step.title));
        router.push("/admin/pillars-process");
      } else {
        toast.error(res.error || sDict.toastStepDeleteFailed);
      }
    });
  };

  const activeTitle = langTab === "id" ? step.titleId || step.title : step.title;
  const activePhase = langTab === "id" ? step.phaseId || step.phase : step.phase;
  const activeDesc =
    langTab === "id" ? step.descriptionId || step.description : step.description;
  const activeDeliverable =
    langTab === "id" ? step.deliverableId || step.deliverable : step.deliverable;
  const activeCategory =
    langTab === "id"
      ? practices.categoryId || practices.category || "Alur Rekayasa"
      : practices.category || "Engineering Workflow";
  const activeMilestone =
    langTab === "id"
      ? practices.milestoneId || practices.milestone
      : practices.milestone;
  const activePracticeList =
    langTab === "id" && practices.practicesId.length > 0
      ? practices.practicesId
      : practices.practices;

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
          badgeText={sDict.stepDetailBadge.replace("{stepNumber}", step.stepNumber)}
          title={`${step.stepNumber} - ${activeTitle}`}
          subtitle={sDict.stepDetailSubtitle}
          actions={
            <div className="flex items-center gap-2.5">
              <Link href={`/admin/pillars-process/process/${step.id}/edit`}>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                >
                  {sDict.btnEditStep}
                </Button>
              </Link>

              <AdminActionMenu
                mode="button"
                label="Aksi Lainnya"
                size="sm"
                items={[
                  {
                    label: sDict.viewProcess,
                    icon: <ExternalLink className="w-4 h-4" />,
                    href: "/process",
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
                    label: sDict.deleteStepConfirmBtn || "Hapus",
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
          <div className="w-10 h-10 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] font-mono font-bold text-base">
            {step.stepNumber}
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statPhaseNumber}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[150px]">
              {activePhase}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
            {renderPillarOrStepIcon(step.iconName || "Search", "w-5 h-5")}
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statRepresentativeIcon}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {step.iconName || "Search"}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statPracticesCount}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {activePracticeList.length} {language === "id" ? "Butir Workflow" : "Workflow Items"}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {sDict.statGridOrder}
            </div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Slot #{step.order}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Language Selector Toggle */}
      <div className="flex items-center justify-between bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-3 rounded-2xl shadow-sm">
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2 pl-2">
          <Globe className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
          {language === "id" ? "Tinjau Bahasa Tampilan:" : "Preview Display Language:"}
        </span>
        <TabSwitcher<"en" | "id">
          activeTab={langTab}
          onChange={setLangTab}
          size="sm"
          tabs={[
            { id: "en", label: sDict.tabEnDefault },
            { id: "id", label: sDict.tabIdBilingual },
          ]}
        />
      </div>

      {/* 4. Detailed Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Details */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ExpandableCard
            title={sDict.cardStepDescTitle}
            description={`${activePhase} - ${activeTitle}`}
            defaultExpanded={true}
          >
            <RichTextContent
              content={activeDesc}
              defaultAlign="left"
              hyphenatePlain={false}
              className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed"
            />
          </ExpandableCard>

          <ExpandableCard
            title={sDict.cardStepPracticesTitle}
            description={`${language === "id" ? "Kategori:" : "Category:"} ${activeCategory}`}
            defaultExpanded={true}
          >
            <div className="space-y-4">
              {activePracticeList.length > 0 ? (
                <div className="space-y-2">
                  {activePracticeList.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400 italic">
                  {language === "id"
                    ? "Belum ada daftar praktik rekayasa yang dikonfigurasi."
                    : "No engineering practices configured yet."}
                </p>
              )}

              {activeMilestone && (
                <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 text-xs text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] shrink-0" />
                  <div>
                    <strong>{sDict.targetMilestoneLabel}</strong> {activeMilestone}
                  </div>
                </div>
              )}
            </div>
          </ExpandableCard>

          <ExpandableCard
            title={sDict.cardStepDeliverableTitle}
            description={sDict.cardStepDeliverableDesc}
            defaultExpanded={true}
          >
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-zinc-500 mb-1">
                  {sDict.deliverableHeading}
                </div>
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {activeDeliverable || "-"}
                </div>
              </div>

              {tagsList.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-zinc-500 mb-1.5">
                    {sDict.cardStepTagsTitle}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tagsList.map((tag, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ExpandableCard>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/30 bg-rose-50/30 dark:bg-rose-950/10 p-5 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-rose-900 dark:text-rose-300">
                {sDict.dangerZoneStepTitle}
              </h4>
              <p className="text-xs text-rose-700/80 dark:text-rose-400/80 mt-0.5">
                {sDict.dangerZoneStepDesc}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              {sDict.btnDeleteStep}
            </Button>
          </div>
        </div>

        {/* Sidebar: Public Preview Card */}
        <div className="lg:col-span-4 flex flex-col gap-6 sticky top-6">
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {sDict.cardPublicStepVisual}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40 font-mono">
                Slot #{step.order}
              </span>
            </div>

            <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#800020] dark:text-[#ffb2b6]">
                  STEP {step.stepNumber}
                </span>
                <span className="p-1.5 rounded-lg bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40">
                  {renderPillarOrStepIcon(step.iconName || "Search", "w-4 h-4")}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-400 block">
                  {activePhase}
                </span>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {activeTitle}
                </h4>
              </div>

              <RichTextContent
                content={activeDesc}
                defaultAlign="left"
                hyphenatePlain={false}
                className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-3"
              />

              {activeDeliverable && (
                <div className="text-[11px] pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60 text-zinc-600 dark:text-zinc-400">
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {sDict.deliverableHeading}
                  </strong>{" "}
                  {activeDeliverable}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button for quick edit */}
      <AdminFloatingActionButton
        href={`/admin/pillars-process/process/${step.id}/edit`}
        label={sDict.btnEditStep}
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
        title={sDict.deleteStepConfirmTitle}
        description={
          <>
            {sDict.deleteStepConfirmDesc}{" "}
            <strong>&ldquo;{step.title}&rdquo;</strong>?{" "}
            {language === "id"
              ? "Tindakan ini tidak dapat dibatalkan dan tahapan tidak akan lagi tampil di alur /process."
              : "This action cannot be undone and this step will no longer appear on the /process flow."}
          </>
        }
      />
    </div>
  );
}

export default ProcessStepDetailClient;
