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
          <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40">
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
        <span className="text-[11px] font-geist text-zinc-400 dark:text-[#71717a] hidden sm:inline">
          <Trans>{t.admin.overview.entitiesCount}</Trans>
        </span>
      </div>

      {/* 7 KPI Stats Cards Grid (Normal size, 3 cards per row) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {/* 1. Total Projects */}
        <Link
          href="/admin/projects"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-[#800020] dark:hover:border-[#6b081e] flex flex-col justify-between group"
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
                <span className="text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium">
                  <Trans>{t.admin.overview.activeStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40 group-hover:scale-105 transition-transform">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              {featuredCount} <Trans>{t.admin.overview.featuredCount}</Trans>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">KELOLA &rarr;</span>
          </div>
        </Link>

        {/* 2. Experience Timeline */}
        <Link
          href="/admin/experience"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-[#800020] dark:hover:border-[#6b081e] flex flex-col justify-between group"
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
                <span className="text-[10px] text-zinc-600 dark:text-[#a1a1aa] font-medium">
                  <Trans>{t.admin.overview.historyStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a] group-hover:scale-105 transition-transform">
              <BriefcaseBusiness className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.eduAndCareer}</Trans>
            </span>
            <span className="text-[#800020] dark:text-[#ffb2b6] font-semibold font-geist">TIMELINE &rarr;</span>
          </div>
        </Link>

        {/* 3. Certifications (Sertifikasi) */}
        <Link
          href="/admin/certifications"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-[#800020] dark:hover:border-[#ffb2b6] flex flex-col justify-between group"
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
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <Trans>{t.admin.overview.certStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 group-hover:scale-105 transition-transform">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.certDesc}</Trans>
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-geist">VERIFIED &rarr;</span>
          </div>
        </Link>

        {/* 4. Campus & Org Activities (Kegiatan Kampus) */}
        <Link
          href="/admin/activities"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-sky-500 dark:hover:border-sky-500/60 flex flex-col justify-between group"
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
                <span className="text-[10px] text-sky-600 dark:text-sky-400 font-medium">
                  <Trans>{t.admin.overview.activityStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800/40 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.activityDesc}</Trans>
            </span>
            <span className="text-sky-600 dark:text-sky-400 font-semibold font-geist">CAMPUS &rarr;</span>
          </div>
        </Link>

        {/* 5. Skills & Tech Stack */}
        <Link
          href="/admin/skills"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-purple-500 dark:hover:border-purple-500/60 flex flex-col justify-between group"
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
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">
                  <Trans>{t.admin.overview.techStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/40 group-hover:scale-105 transition-transform">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.tickerStatus}</Trans>
            </span>
            <span className="text-purple-600 dark:text-purple-400 font-semibold font-geist">TICKER &rarr;</span>
          </div>
        </Link>

        {/* 6. Production Metrics */}
        <Link
          href="/admin/metrics"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-amber-500 dark:hover:border-amber-500/60 flex flex-col justify-between group"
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
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                  <Trans>{t.admin.overview.metricsStatus}</Trans>
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 group-hover:scale-105 transition-transform">
              <BarChart2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.activeTelemetry}</Trans>
            </span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold font-geist">COUNTERS &rarr;</span>
          </div>
        </Link>

        {/* 7. Inquiries / Pesan Masuk (Sisanya di baris ke-3) */}
        <Link
          href="/admin/messages"
          className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-4 shadow-sm dark:shadow-md transition-all hover:border-[#800020] dark:hover:border-[#6b081e] flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
                <Trans>{t.admin.overview.inboxMessages}</Trans>
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
                  {totalMessagesCount}
                </span>
                {unreadMessagesCount > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-100 dark:bg-[#6b081e] text-[#800020] dark:text-[#ffb2b6] text-[10px] font-bold border border-rose-200 dark:border-[#800020]/50 font-geist">
                    {unreadMessagesCount} <Trans>{t.admin.overview.unreadStatus}</Trans>
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium font-geist">
                    <Trans>{t.admin.overview.readStatus}</Trans>
                  </span>
                )}
              </div>
            </div>
            <div className="p-2 rounded-lg bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40 group-hover:scale-105 transition-transform">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[10px] text-zinc-500 dark:text-[#71717a]">
            <span>
              <Trans>{t.admin.overview.allInquiries}</Trans>
            </span>
            <span className="text-[#800020] dark:text-[#ffb2b6] font-semibold font-geist group-hover:underline">INBOX &rarr;</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
