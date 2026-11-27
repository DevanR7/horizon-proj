"use client";

import React from "react";
import Link from "next/link";
import {
  FolderKanban,
  BriefcaseBusiness,
  Award,
  GraduationCap,
  Zap,
  BarChart2,
  Mail,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface OverviewEntityKpisProps {
  projectCount: number;
  featuredCount: number;
  experienceCount: number;
  certificationCount?: number;
  activityCount?: number;
  skillsCount: number;
  metricsCount: number;
  unreadMessagesCount: number;
  totalMessagesCount: number;
}

export function OverviewEntityKpis({
  projectCount,
  featuredCount,
  experienceCount,
  certificationCount = 0,
  activityCount = 0,
  skillsCount,
  metricsCount,
  unreadMessagesCount,
  totalMessagesCount,
}: OverviewEntityKpisProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-4 font-sans">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-[#800020] dark:text-[#ffb2b6] border border-zinc-200 dark:border-[#27272a]">
            <FolderKanban className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider font-sans">
              <Trans>{t.admin.overview.entityManagement}</Trans>
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-[#71717a]">
              <Trans>{t.admin.overview.entityManagementDesc}</Trans>
            </p>
          </div>
        </div>

        {/* Quick Inbox Counter Link */}
        <Link
          href="/admin/messages"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors font-geist border focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f22] dark:hover:bg-[#27272a] border-zinc-200 dark:border-[#27272a] text-zinc-700 dark:text-zinc-300"
        >
          <Mail className="w-3.5 h-3.5 text-zinc-500 dark:text-[#71717a]" />
          <span>
            {unreadMessagesCount > 0 ? (
              <span className="text-[#800020] dark:text-[#ffb2b6] font-bold">
                {unreadMessagesCount} <Trans>{t.admin.overview.unreadStatus}</Trans>
              </span>
            ) : (
              <span>
                {totalMessagesCount} <Trans>{t.admin.overview.inboxMessages}</Trans>
              </span>
            )}
          </span>
        </Link>
      </div>

      {/* 6 Balanced KPI Stats Cards Grid (3 columns on desktop, 2 on tablet, 1 on mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Total Projects */}
        <Link
          href="/admin/projects"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4.5 shadow-xs transition-all hover:border-[#800020]/70 dark:hover:border-[#ffb2b6]/40 flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.totalProjects}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {projectCount}
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-[#a1a1aa] font-medium font-sans">
                  <Trans>{t.admin.overview.activeStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:scale-105 transition-all">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              {featuredCount} <Trans>{t.admin.overview.featuredCount}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              Kelola →
            </span>
          </div>
        </Link>

        {/* 2. Experience Timeline */}
        <Link
          href="/admin/experience"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4.5 shadow-xs transition-all hover:border-[#800020]/70 dark:hover:border-[#ffb2b6]/40 flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.experienceTimeline}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {experienceCount}
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-[#a1a1aa] font-medium font-sans">
                  <Trans>{t.admin.overview.historyStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:scale-105 transition-all">
              <BriefcaseBusiness className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.eduAndCareer}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              Timeline →
            </span>
          </div>
        </Link>

        {/* 3. Certifications (Sertifikasi) */}
        <Link
          href="/admin/certifications"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4.5 shadow-xs transition-all hover:border-[#800020]/70 dark:hover:border-[#ffb2b6]/40 flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.certifications}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {certificationCount}
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-[#a1a1aa] font-medium font-sans">
                  <Trans>{t.admin.overview.certStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:scale-105 transition-all">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.certDesc}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              Lisensi →
            </span>
          </div>
        </Link>

        {/* 4. Campus & Org Activities (Kegiatan Kampus) */}
        <Link
          href="/admin/activities"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4.5 shadow-xs transition-all hover:border-[#800020]/70 dark:hover:border-[#ffb2b6]/40 flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.activities}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {activityCount}
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-[#a1a1aa] font-medium font-sans">
                  <Trans>{t.admin.overview.activityStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:scale-105 transition-all">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.activityDesc}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              Aktivitas →
            </span>
          </div>
        </Link>

        {/* 5. Skills & Tech Stack */}
        <Link
          href="/admin/skills"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4.5 shadow-xs transition-all hover:border-[#800020]/70 dark:hover:border-[#ffb2b6]/40 flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.skillsAndTech}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {skillsCount}
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-[#a1a1aa] font-medium font-sans">
                  <Trans>{t.admin.overview.techStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:scale-105 transition-all">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.tickerStatus}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              Keahlian →
            </span>
          </div>
        </Link>

        {/* 6. Production Metrics */}
        <Link
          href="/admin/metrics"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4.5 shadow-xs transition-all hover:border-[#800020]/70 dark:hover:border-[#ffb2b6]/40 flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.productionMetrics}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {metricsCount}
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-[#a1a1aa] font-medium font-sans">
                  <Trans>{t.admin.overview.metricsStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:scale-105 transition-all">
              <BarChart2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.activeTelemetry}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              Metrik →
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
