"use client";

import React from "react";
import Link from "next/link";
import {
  User,
  Edit3,
  Sparkles,
  BriefcaseBusiness,
  Award,
  GraduationCap,
  Zap,
  BarChart2,
  Layers,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface ProfileSummary {
  name?: string | null;
  title?: string | null;
  bio?: string | null;
}

interface OverviewSidebarWidgetsProps {
  profile: ProfileSummary | null;
}

export function OverviewSidebarWidgets({ profile }: OverviewSidebarWidgetsProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Developer Profile Overview Card */}
      <div className="rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-[#27272a]">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white tracking-wider flex items-center gap-2 uppercase font-geist">
            <User className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <Trans>{t.admin.overview.profileTitle}</Trans>
          </h3>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>

        <div className="mt-4 flex flex-col gap-3.5 text-xs">
          <div>
            <span className="text-[10px] text-zinc-400 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
              <Trans>{t.admin.overview.fullName}</Trans>
            </span>
            <p className="font-bold text-zinc-900 dark:text-white text-sm mt-0.5 font-geist">
              {profile?.name || <Trans>{t.admin.overview.notFilled}</Trans>}
            </p>
          </div>

          <div>
            <span className="text-[10px] text-zinc-400 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
              <Trans>{t.admin.overview.titleSpec}</Trans>
            </span>
            <div className="flex flex-wrap gap-1.5 mt-1 font-sans">
              {profile?.title ? (
                profile.title.split("//").map((item, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/30"
                  >
                    {item.trim()}
                  </span>
                ))
              ) : (
                <p className="font-medium text-zinc-700 dark:text-[#a1a1aa] mt-0.5">
                  <Trans>{t.admin.overview.notFilled}</Trans>
                </p>
              )}
            </div>
          </div>

          <div>
            <span className="text-[10px] text-zinc-400 dark:text-[#71717a] uppercase tracking-wider font-semibold font-geist">
              <Trans>{t.admin.overview.shortBio}</Trans>
            </span>
            <p className="text-zinc-600 dark:text-[#a1a1aa] leading-relaxed line-clamp-3 mt-0.5 text-xs font-sans">
              {profile?.bio || <Trans>{t.admin.overview.noBio}</Trans>}
            </p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-[#27272a]">
          <Link
            href="/admin/profile"
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1e1e24] dark:hover:bg-[#27272e] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
            <span>
              <Trans>{t.admin.overview.editProfileBtn}</Trans>
            </span>
          </Link>
        </div>
      </div>

      {/* 2. Quick Action Shortcuts */}
      <div className="rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-sm dark:shadow-md">
        <h3 className="text-xs font-bold text-zinc-900 dark:text-white tracking-wider flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-[#27272a] uppercase font-geist">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <Trans>{t.admin.overview.shortcutsTitle}</Trans>
        </h3>

        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <Link
            href="/admin/experience"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group"
          >
            <BriefcaseBusiness className="w-4 h-4 text-purple-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.overview.expShortcut}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              <Trans>{t.admin.overview.expSub}</Trans>
            </span>
          </Link>

          <Link
            href="/admin/certifications"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group"
          >
            <Award className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.overview.certShortcut}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              <Trans>{t.admin.overview.certSub}</Trans>
            </span>
          </Link>

          <Link
            href="/admin/activities"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group"
          >
            <GraduationCap className="w-4 h-4 text-sky-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.overview.actShortcut}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              <Trans>{t.admin.overview.actSub}</Trans>
            </span>
          </Link>

          <Link
            href="/admin/skills"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group"
          >
            <Zap className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.overview.skillsShortcut}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              <Trans>{t.admin.overview.skillsSub}</Trans>
            </span>
          </Link>

          <Link
            href="/admin/metrics"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group"
          >
            <BarChart2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.overview.metricsShortcut}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              <Trans>{t.admin.overview.metricsSub}</Trans>
            </span>
          </Link>

          <Link
            href="/admin/pillars-process"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group"
          >
            <Layers className="w-4 h-4 text-sky-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.overview.pillarsShortcut}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              <Trans>{t.admin.overview.pillarsSub}</Trans>
            </span>
          </Link>

          <Link
            href="/admin/social"
            className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b20] hover:bg-zinc-100 dark:hover:bg-[#222228] border border-zinc-200/80 dark:border-white/[0.06] transition-all flex flex-col gap-1 group col-span-2 sm:col-span-1"
          >
            <Share2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px] font-sans">
              <Trans>{t.admin.nav.social || "Sosial & Telemetri"}</Trans>
            </span>
            <span className="text-[10px] text-zinc-400 font-sans">
              Social links, GitHub & Discord presence
            </span>
          </Link>
        </div>
      </div>

      {/* 3. Architecture Enclave Status Card */}
      <div className="rounded-2xl bg-gradient-to-br from-rose-50/60 to-zinc-50 dark:from-[#6b081e]/15 dark:to-[#121215] border border-rose-200/60 dark:border-[#800020]/30 p-5 text-xs text-zinc-700 dark:text-[#ddc0c0] space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-zinc-900 dark:text-white flex items-center gap-1.5 font-geist text-[11px] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <Trans>{t.admin.overview.enclaveTitle}</Trans>
          </span>
          <span className="text-[10px] font-geist text-emerald-600 dark:text-emerald-400 font-bold">
            <Trans>{t.admin.overview.enclaveActive}</Trans>
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-zinc-600 dark:text-[#a1a1aa] font-sans">
          <Trans>{t.admin.overview.enclaveDesc}</Trans>
        </p>
        <div className="pt-2 border-t border-rose-200/40 dark:border-[#800020]/20 flex items-center justify-between text-[10px] font-geist text-zinc-500 dark:text-[#71717a]">
          <span><Trans>{t.admin.overview.dbPooled}</Trans></span>
          <span className="text-zinc-700 dark:text-zinc-300 font-semibold font-sans">PostgreSQL v16</span>
        </div>
      </div>
    </div>
  );
}
