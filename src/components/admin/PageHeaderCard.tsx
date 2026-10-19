"use client";

import React from "react";
import { Sliders, Sparkles, Languages, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui";
import { PageHeaderItem, DEFAULT_PAGE_HEADERS } from "@/lib/page-headers-types";
import Link from "next/link";

interface PageHeaderCardProps {
  pageKey: "about" | "process" | "case-studies" | "projects" | "experience" | "contact" | "certificates" | "activities" | string;
  header: PageHeaderItem;
  onEdit: () => void;
  publicPath?: string;
  className?: string;
}

export function PageHeaderCard({
  pageKey,
  header,
  onEdit,
  publicPath,
  className = "",
}: PageHeaderCardProps) {
  const fallback = DEFAULT_PAGE_HEADERS[pageKey] || { pageKey };

  const tag = header.tagId || header.tag || fallback.tagId || fallback.tag;
  const badge = header.badgeId || header.badge || fallback.badgeId || fallback.badge;
  const heading = header.headingId || header.heading || fallback.headingId || fallback.heading;
  const subheading = header.subheadingId || header.subheading || fallback.subheadingId || fallback.subheading;

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-white/[0.08] backdrop-blur-md shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:border-purple-500/30 ${className}`}
    >
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
            <Sparkles className="w-3 h-3" />
            {tag || "Header Tag"}
          </span>
          {badge && (
            <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
              • {badge}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <Languages className="w-3 h-3" />
            ID & EN
          </span>
        </div>

        <h3 className="font-geist text-sm sm:text-base font-semibold text-zinc-900 dark:text-white line-clamp-1">
          {heading}
        </h3>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 max-w-3xl leading-relaxed">
          {subheading}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {publicPath && (
          <Link href={publicPath} target="_blank">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
              className="text-xs"
            >
              Lihat Web
            </Button>
          </Link>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={onEdit}
          leftIcon={<Sliders className="w-3.5 h-3.5 text-purple-500" />}
          className="text-xs border-purple-500/20 hover:border-purple-500/40"
        >
          Kustomisasi Header
        </Button>
      </div>
    </div>
  );
}
