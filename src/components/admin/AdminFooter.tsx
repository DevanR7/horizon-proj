"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ExternalLink, Tag } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export interface AdminFooterProps {
  appVersion?: string | null;
  adminName?: string | null;
}

export function AdminFooter({
  appVersion = "v1.0.0",
  adminName = "Devan Ramiro Putra",
}: AdminFooterProps) {
  const { t } = useLanguage();
  // Dynamic current year that automatically tracks calendar year
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full border-t border-zinc-200 dark:border-[#27272a] bg-white/60 dark:bg-[#121215]/60 backdrop-blur-md transition-colors mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left Side: Dynamic Copyright & Architect Attribution */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-xs text-zinc-500 dark:text-[#a1a1aa] text-center sm:text-left">
            <span className="font-medium">
              &copy; {currentYear} <span className="font-semibold text-zinc-800 dark:text-zinc-200">Project Horizon</span>. <Trans>{t.admin.footer.rightsReserved}</Trans>
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-[#3f3f46]">•</span>
            <span className="text-[11px] text-zinc-400 dark:text-[#71717a]">
              <Trans>{t.admin.footer.architectedBy}</Trans> <span className="text-zinc-700 dark:text-zinc-300 font-medium">{adminName}</span>
            </span>
          </div>

          {/* Right Side: Version Badge & Public Site Link */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap justify-center sm:justify-end">
            {/* Version Badge (Moved from sidebar to footer) */}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-[#1a1a1e] border border-zinc-200/80 dark:border-[#27272a] text-zinc-600 dark:text-zinc-300 text-[11px] font-geist font-medium shadow-2xs">
              <Tag className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />
              <span className="text-zinc-500 dark:text-[#71717a]"><Trans>{t.admin.footer.cmsBadge}</Trans></span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-100">{appVersion || "v1.0.0"}</span>
            </span>

            {/* Quick Public Link */}
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1b1b1e] dark:hover:bg-[#25252a] text-zinc-700 dark:text-zinc-300 text-[11px] font-medium transition-colors border border-zinc-200 dark:border-[#27272a] shadow-2xs"
              title={t.admin.footer.publicSite}
            >
              <span><Trans>{t.admin.footer.publicSite}</Trans></span>
              <ExternalLink className="w-3 h-3 text-zinc-400 dark:text-[#71717a]" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
