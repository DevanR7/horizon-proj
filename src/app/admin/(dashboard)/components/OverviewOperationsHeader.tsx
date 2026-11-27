"use client";

import React from "react";
import Link from "next/link";
import { Briefcase, Mail } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface OverviewOperationsHeaderProps {
  unreadMessagesCount?: number;
  totalMessagesCount?: number;
}

export function OverviewOperationsHeader({
  unreadMessagesCount = 0,
  totalMessagesCount = 0,
}: OverviewOperationsHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-[#800020] dark:text-[#ffb2b6] border border-zinc-200 dark:border-[#27272a]">
          <Briefcase className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider font-sans">
            <Trans>{t.admin.overview.operationsTitle}</Trans>
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.operationsDesc}</Trans>
          </p>
        </div>
      </div>

      {unreadMessagesCount > 0 ? (
        <Link
          href="/admin/messages"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-[#6b081e]/30 dark:hover:bg-[#6b081e]/50 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40 text-xs font-semibold transition-colors font-geist focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{unreadMessagesCount} <Trans>{t.admin.overview.unreadStatus}</Trans></span>
        </Link>
      ) : (
        <Link
          href="/admin/messages"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-[#71717a] hover:text-[#800020] dark:hover:text-[#ffb2b6] font-medium font-sans transition-colors"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{totalMessagesCount} <Trans>{t.admin.nav.messages || "Pesan Masuk"}</Trans></span>
        </Link>
      )}
    </div>
  );
}
