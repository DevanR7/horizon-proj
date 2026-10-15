"use client";

import { ShieldCheck } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function AdminLoginSecurityFooter() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-zinc-200 dark:border-[#27272A]/50 text-zinc-500 dark:text-[#A1A1AA] text-xs font-sans">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
        <span className="tracking-wider font-geist font-medium">
          <Trans>{t.admin.login.securityBadge}</Trans>
        </span>
      </div>
      <span className="tracking-wider text-zinc-400 dark:text-[#A1A1AA]/60 font-geist">
        <Trans>{t.admin.login.isoCompliant}</Trans>
      </span>
    </div>
  );
}
