"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ExternalLink,
  PlusCircle,
  ChevronDown,
  FolderKanban,
  Award,
  GraduationCap,
  BriefcaseBusiness,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function OverviewHeader() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative rounded-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] p-6 sm:p-8 shadow-sm dark:shadow-xl font-sans">
      {/* Background ambient glow diisolasi dengan overflow-hidden agar dropdown tidak terpotong */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-rose-200/40 dark:bg-[#6b081e]/20 blur-3xl" />
        <div className="absolute right-1/3 -bottom-24 w-60 h-60 rounded-full bg-rose-300/30 dark:bg-[#8e0f28]/15 blur-2xl" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-geist text-zinc-500 dark:text-[#a1a1aa] uppercase tracking-wider">
            <span>
              <Trans>{t.admin.overview.coreAdmin}</Trans>
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#800020] dark:bg-[#6b081e]" />
            <span className="text-[#800020] dark:text-[#ffb2b6] font-semibold">
              <Trans>{t.admin.overview.overviewMatrix}</Trans>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight font-geist">
            <Trans>{t.admin.overview.matrixTitle}</Trans>
          </h1>

          <p className="text-xs text-zinc-600 dark:text-[#a1a1aa] max-w-2xl leading-relaxed">
            <Trans>{t.admin.overview.matrixDesc}</Trans>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-center relative">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1b1b1e] dark:hover:bg-[#25252a] border border-zinc-200 dark:border-[#27272a] text-zinc-800 dark:text-[#e4e1e5] transition-all text-xs font-medium shadow-xs"
          >
            <ExternalLink className="w-3.5 h-3.5 text-zinc-400 dark:text-[#71717a]" />
            <span>
              <Trans>{t.admin.overview.viewPublicSite}</Trans>
            </span>
          </Link>

          {/* Quick Create Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-[#800020] to-[#990026] dark:from-[#6b081e] dark:to-[#800020] hover:brightness-110 text-white transition-all text-xs font-semibold shadow-lg shadow-[#800020]/25 border border-[#a51d35]/30 cursor-pointer active:scale-95"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>
                <Trans>{t.admin.overview.quickAdd}</Trans>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-80 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#19191d] border border-zinc-200 dark:border-[#2b2b32] shadow-xl py-1.5 z-50 text-xs font-sans animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 border-b border-zinc-100 dark:border-white/[0.06] text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-geist">
                  <Trans>{t.admin.overview.chooseEntity}</Trans>
                </div>

                <Link
                  href="/admin/projects"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-zinc-700 dark:text-zinc-200 hover:bg-rose-50/70 dark:hover:bg-[#6b081e]/30 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-rose-500" />
                  <span>
                    <Trans>{t.admin.overview.projectEntity}</Trans>
                  </span>
                </Link>

                <Link
                  href="/admin/certifications"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <Award className="w-3.5 h-3.5 text-emerald-500" />
                  <span>
                    <Trans>{t.admin.overview.certEntity}</Trans>
                  </span>
                </Link>

                <Link
                  href="/admin/activities"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-zinc-700 dark:text-zinc-200 hover:bg-sky-50/70 dark:hover:bg-sky-950/30 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-sky-500" />
                  <span>
                    <Trans>{t.admin.overview.activityEntity}</Trans>
                  </span>
                </Link>

                <Link
                  href="/admin/experience"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-zinc-700 dark:text-zinc-200 hover:bg-purple-50/70 dark:hover:bg-purple-950/30 hover:text-purple-700 dark:hover:text-purple-400 transition-colors"
                >
                  <BriefcaseBusiness className="w-3.5 h-3.5 text-purple-500" />
                  <span>
                    <Trans>{t.admin.overview.experienceEntity}</Trans>
                  </span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
