"use client";

import React from "react";
import Link from "next/link";
import {
  ExternalLink,
  PlusCircle,
  FolderKanban,
  Award,
  GraduationCap,
  BriefcaseBusiness,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { AdminActionMenu } from "@/components/admin";

export function OverviewHeader() {
  const { t } = useLanguage();

  return (
    <div className="relative rounded-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] p-6 sm:p-8 shadow-xs font-sans">

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-6 lg:gap-12">
        <div className="flex flex-col gap-1.5 flex-1 min-w-0 max-w-3xl sm:max-w-4xl">
          <div className="flex items-center gap-2 text-[11px] font-geist text-zinc-500 dark:text-[#a1a1aa] uppercase tracking-wider">
            <span>
              <Trans>{t.admin.overview.coreAdmin}</Trans>
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="text-zinc-600 dark:text-zinc-400 font-medium font-sans">
              Horizon CMS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            <Trans>{t.admin.overview.matrixTitle}</Trans>
          </h1>

          <p className="text-xs text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
            <Trans>{t.admin.overview.matrixDesc}</Trans>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start lg:pt-1 relative flex-wrap">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1b1b1e] dark:hover:bg-[#25252a] border border-zinc-200 dark:border-[#27272a] text-zinc-800 dark:text-[#e4e1e5] transition-all text-xs font-medium shadow-xs focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
          >
            <ExternalLink className="w-3.5 h-3.5 text-zinc-400 dark:text-[#71717a]" />
            <span>
              <Trans>{t.admin.overview.viewPublicSite}</Trans>
            </span>
          </Link>

          {/* Quick Create Dropdown using AdminActionMenu */}
          <AdminActionMenu
            mode="button"
            variant="primary"
            label={t.admin.overview.quickAdd}
            leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
            size="sm"
            menuWidthClass="w-56"
            items={[
              {
                separator: true,
                label: t.admin.overview.chooseEntity,
              },
              {
                label: t.admin.overview.projectEntity,
                icon: <FolderKanban className="w-4 h-4 text-rose-500" />,
                href: "/admin/projects/create",
              },
              {
                label: t.admin.overview.experienceEntity,
                icon: <BriefcaseBusiness className="w-4 h-4 text-amber-500" />,
                href: "/admin/experience/create",
              },
              {
                label: t.admin.overview.certEntity,
                icon: <Award className="w-4 h-4 text-emerald-500" />,
                href: "/admin/certifications/create",
              },
              {
                label: t.admin.overview.activityEntity,
                icon: <GraduationCap className="w-4 h-4 text-sky-500" />,
                href: "/admin/activities/create",
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
