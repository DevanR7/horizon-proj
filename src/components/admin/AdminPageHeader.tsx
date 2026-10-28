"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Trans } from "@/context/LanguageContext";

import { AdminBackButton } from "./AdminBackButton";

export interface AdminPageHeaderProps {
  category?: string;
  badgeText?: string;
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  className?: string;
}

export function AdminPageHeader({
  category,
  badgeText,
  title,
  subtitle,
  actions,
  backHref,
  backLabel,
  className,
}: AdminPageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-start justify-between gap-6 sm:gap-8 lg:gap-12 pb-2",
        className
      )}
    >
      <div className="flex flex-col gap-1.5 flex-1 min-w-0 max-w-3xl sm:max-w-4xl">
        {backHref && (
          <div className="pb-1">
            <AdminBackButton href={backHref} label={backLabel} />
          </div>
        )}
        {(category || badgeText) && (
          <div className="flex items-center gap-2 text-[11px] font-geist font-semibold text-zinc-500 dark:text-[#a1a1aa] uppercase tracking-wider">
            {category && <span><Trans>{category}</Trans></span>}
            {category && badgeText && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#800020] dark:bg-[#6b081e]" />
            )}
            {badgeText && (
              <span className="text-[#800020] dark:text-[#ffb2b6] font-semibold">
                <Trans>{badgeText}</Trans>
              </span>
            )}
          </div>
        )}

        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
          <Trans>{title}</Trans>
        </h1>

        {subtitle && (
          <div className="text-xs font-sans text-zinc-500 dark:text-[#a1a1aa] leading-relaxed">
            <Trans>{subtitle}</Trans>
          </div>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 self-start sm:pt-1 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
