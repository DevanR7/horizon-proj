"use client";

import React from "react";
import { Sliders, ExternalLink } from "lucide-react";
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
      className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 ${className}`}
    >
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
            {tag || "Header Publik"}
          </span>
          {badge && (
            <>
              <span className="text-zinc-300 dark:text-zinc-700">&bull;</span>
              <span>{badge}</span>
            </>
          )}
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
          leftIcon={<Sliders className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />}
          className="text-xs"
        >
          Kustomisasi Header
        </Button>
      </div>
    </div>
  );
}
