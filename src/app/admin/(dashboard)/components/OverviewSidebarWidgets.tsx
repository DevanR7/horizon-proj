"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  Edit3,
  Compass,
  BriefcaseBusiness,
  Award,
  GraduationCap,
  Zap,
  BarChart2,
  Layers,
  Share2,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { parseProfileTitles } from "@/lib/profile-titles";
import { SystemDiagnosticsModal } from "./SystemDiagnosticsModal";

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
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Developer Profile Overview Card */}
      <div className="rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-[#27272a]">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white tracking-wider flex items-center gap-2 uppercase font-geist">
            <User className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <Trans>{t.admin.overview.profileTitle}</Trans>
          </h3>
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
                parseProfileTitles(profile.title).map((item, idx) => (
                  <span
                    key={item.id || idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 dark:bg-[#1f1f22] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-[#27272a]"
                  >
                    {item.isHeadline && (
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" title="Headline On" />
                    )}
                    <span>{item.title}</span>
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
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1e1e24] dark:hover:bg-[#27272e] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
            <span>
              <Trans>{t.admin.overview.editProfileBtn}</Trans>
            </span>
          </Link>
        </div>
      </div>

      {/* 2. Platform Status & System Health Card */}
      <div className="rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 text-xs text-zinc-700 dark:text-zinc-300 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-[#27272a]">
          <span className="font-bold text-zinc-900 dark:text-white flex items-center gap-1.5 font-geist text-[11px] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <Trans>{t.admin.overview.enclaveTitle}</Trans>
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-geist text-emerald-600 dark:text-emerald-400 font-bold">
              <Trans>{t.admin.overview.enclaveActive}</Trans>
            </span>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-zinc-600 dark:text-[#a1a1aa] font-sans">
          <Trans>{t.admin.overview.enclaveDesc}</Trans>
        </p>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px] font-sans text-zinc-500 dark:text-[#71717a]">
            <span>Database Service</span>
            <span className="text-zinc-800 dark:text-zinc-200 font-semibold font-geist">PostgreSQL v16</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-sans text-zinc-500 dark:text-[#71717a]">
            <span>Content Pipeline</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-geist">On-Demand ISR</span>
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]">
          <button
            type="button"
            onClick={() => setIsDiagnosticsOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-[#1a1a20] dark:hover:bg-[#222228] border border-zinc-200 dark:border-[#27272a] text-zinc-800 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs group cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
          >
            <Activity className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] group-hover:scale-105 transition-transform" />
            <span>Diagnostik & Status Sistem</span>
          </button>
        </div>
      </div>

      <SystemDiagnosticsModal
        isOpen={isDiagnosticsOpen}
        onClose={() => setIsDiagnosticsOpen(false)}
      />
    </div>
  );
}
