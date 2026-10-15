"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function AdminLoginNav() {
  const { t } = useLanguage();

  return (
    <div className="flex items-center justify-between gap-4 pb-6">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-geist font-medium text-xs text-zinc-500 hover:text-zinc-900 dark:text-[#A1A1AA] dark:hover:text-white tracking-widest uppercase transition-colors group"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
        <span>
          <Trans>{t.admin.login.returnToPublic}</Trans>
        </span>
      </Link>

      <div className="flex items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#27272A] font-geist text-[10px] text-zinc-600 dark:text-[#A1A1AA]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-[#ffb2b6] animate-pulse" />
          <span className="tracking-wider uppercase text-zinc-900 dark:text-white font-medium">
            <Trans>{t.admin.login.gatewayStatus}</Trans>
          </span>
        </div>

        <LanguageToggle variant="admin" />

        <ThemeToggle className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-[#27272A] bg-zinc-50 dark:bg-[#131316]" />
      </div>
    </div>
  );
}
