"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export interface AdminLoginNavProps {
  className?: string;
}

export function AdminLoginNav({ className }: AdminLoginNavProps) {
  const { t } = useLanguage();

  return (
    <nav className={cn("w-full flex items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-zinc-200/80 dark:border-white/[0.08]", className)}>
      {/* Return to Public Site */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-100/90 hover:bg-zinc-200/90 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-white/[0.08] text-xs font-geist font-medium transition-colors shadow-2xs group cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        <span>
          <Trans>{t.admin.login.returnToPublic}</Trans>
        </span>
      </Link>

      {/* Language & Theme Controls - Single clean wrapper without double borders */}
      <div className="flex items-center gap-2">
        <LanguageToggle variant="admin" />
        <ThemeToggle className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-100/90 hover:bg-zinc-200/90 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-200 shadow-2xs flex items-center justify-center transition-colors cursor-pointer" />
      </div>
    </nav>
  );
}
