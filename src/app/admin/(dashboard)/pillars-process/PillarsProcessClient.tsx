"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Cpu, Workflow, ExternalLink, Plus } from "lucide-react";
import { Button } from "@/components/ui";
import {
  AdminPageHeader,
  TabSwitcher,
  PageHeaderCard,
  AdminFloatingActionButton,
} from "@/components/admin";
import dynamic from "next/dynamic";

const PageHeaderModal = dynamic(
  () => import("@/components/admin/PageHeaderModal").then((m) => m.PageHeaderModal),
  { ssr: false }
);
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem, StepItem } from "./types";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { PillarsTabSection } from "./components/PillarsTabSection";
import { ProcessStepsTabSection } from "./components/ProcessStepsTabSection";

export function PillarsProcessClient({
  initialPillars,
  initialSteps,
  initialAboutHeader,
  initialProcessHeader,
}: {
  initialPillars: PillarItem[];
  initialSteps: StepItem[];
  initialAboutHeader: PageHeaderItem;
  initialProcessHeader: PageHeaderItem;
}) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  const [activeTab, setActiveTab] = useState<"PILLARS" | "PROCESS">("PILLARS");
  const [pillarsCount, setPillarsCount] = useState(initialPillars.length);
  const [stepsCount, setStepsCount] = useState(initialSteps.length);

  const [aboutHeader, setAboutHeader] = useState(initialAboutHeader);
  const [processHeader, setProcessHeader] = useState(initialProcessHeader);
  const [isAboutHeaderModalOpen, setIsAboutHeaderModalOpen] = useState(false);
  const [isProcessHeaderModalOpen, setIsProcessHeaderModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6 font-sans pb-16">
      {/* 1. Page Header */}
      <AdminPageHeader
        category={sDict.category}
        badgeText={sDict.badgeText}
        title={sDict.pageTitle}
        subtitle={sDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <a
              href={activeTab === "PILLARS" ? "/about" : "/process"}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{activeTab === "PILLARS" ? sDict.viewAbout : sDict.viewProcess}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
            <Link
              href={
                activeTab === "PILLARS"
                  ? "/admin/pillars-process/pillars/create"
                  : "/admin/pillars-process/process/create"
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 shadow-md shadow-[#800020]/20 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{activeTab === "PILLARS" ? sDict.fabAddPillar : sDict.fabAddProcess}</span>
            </Link>
          </div>
        }
      />

      {/* 2. Primary Tabs */}
      <TabSwitcher<"PILLARS" | "PROCESS">
        activeTab={activeTab}
        onChange={setActiveTab}
        size="md"
        tabs={[
          {
            id: "PILLARS",
            label: sDict.tabPillars,
            icon: <Cpu className="w-3.5 h-3.5 text-purple-500" />,
            badge: pillarsCount,
          },
          {
            id: "PROCESS",
            label: sDict.tabProcess,
            icon: <Workflow className="w-3.5 h-3.5 text-sky-500" />,
            badge: stepsCount,
          },
        ]}
      />

      {/* 3. Tab Contents (Isolated rendering and state) */}
      {activeTab === "PILLARS" ? (
        <div className="space-y-6">
          <PageHeaderCard
            pageKey="about"
            header={aboutHeader}
            onEdit={() => setIsAboutHeaderModalOpen(true)}
            publicPath="/about"
          />
          <PillarsTabSection
            initialPillars={initialPillars}
            onCountChange={setPillarsCount}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <PageHeaderCard
            pageKey="process"
            header={processHeader}
            onEdit={() => setIsProcessHeaderModalOpen(true)}
            publicPath="/process"
          />
          <ProcessStepsTabSection
            initialSteps={initialSteps}
            onCountChange={setStepsCount}
          />
        </div>
      )}

      {/* Dynamic Action Floating Button */}
      <AdminFloatingActionButton
        href={
          activeTab === "PILLARS"
            ? "/admin/pillars-process/pillars/create"
            : "/admin/pillars-process/process/create"
        }
        label={activeTab === "PILLARS" ? sDict.fabAddPillar : sDict.fabAddProcess}
        icon={<Plus className="w-5 h-5" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />

      {/* Page Header Customization Modals (Lazy-Loaded) */}
      {isAboutHeaderModalOpen && (
        <PageHeaderModal
          isOpen={isAboutHeaderModalOpen}
          onClose={() => setIsAboutHeaderModalOpen(false)}
          pageKey="about"
          pageTitle={sDict.aboutModalTitle}
          initialHeader={aboutHeader}
          onSuccess={(updated) => setAboutHeader(updated)}
          hasBadge={true}
        />
      )}

      {isProcessHeaderModalOpen && (
        <PageHeaderModal
          isOpen={isProcessHeaderModalOpen}
          onClose={() => setIsProcessHeaderModalOpen(false)}
          pageKey="process"
          pageTitle={sDict.processModalTitle}
          initialHeader={processHeader}
          onSuccess={(updated) => setProcessHeader(updated)}
          hasBadge={true}
        />
      )}
    </div>
  );
}
