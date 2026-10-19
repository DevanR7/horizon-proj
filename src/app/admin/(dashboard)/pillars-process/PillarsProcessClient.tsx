"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Cpu, Workflow, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui";
import {
  AdminPageHeader,
  TabSwitcher,
  PageHeaderCard,
  PageHeaderModal,
  AdminFloatingActionButton,
} from "@/components/admin";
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
          <div className="flex items-center gap-2.5">
            <Link
              href={activeTab === "PILLARS" ? "/about" : "/process"}
              target="_blank"
            >
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                {activeTab === "PILLARS" ? sDict.viewAbout : sDict.viewProcess}
              </Button>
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
      />

      {/* Page Header Customization Modals */}
      <PageHeaderModal
        isOpen={isAboutHeaderModalOpen}
        onClose={() => setIsAboutHeaderModalOpen(false)}
        pageKey="about"
        pageTitle={sDict.aboutModalTitle}
        initialHeader={aboutHeader}
        onSuccess={(updated) => setAboutHeader(updated)}
        hasBadge={true}
      />

      <PageHeaderModal
        isOpen={isProcessHeaderModalOpen}
        onClose={() => setIsProcessHeaderModalOpen(false)}
        pageKey="process"
        pageTitle={sDict.processModalTitle}
        initialHeader={processHeader}
        onSuccess={(updated) => setProcessHeader(updated)}
        hasBadge={true}
      />
    </div>
  );
}
