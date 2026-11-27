"use client";

import React from "react";
import { Globe, Eye, Star, CheckCircle2, ExternalLink } from "lucide-react";
import { Input, ExpandableCard, Switch, Badge } from "@/components/ui";
import {
  PartnerType,
  PARTNER_TYPE_LABELS,
  PARTNER_TYPE_BADGE_VARIANTS,
} from "../types";

interface ChecklistItem {
  label: string;
  isDone: boolean;
  required: boolean;
}

interface PartnerPublishingSidebarProps {
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  order: number;
  setOrder: (val: number) => void;
  websiteUrl: string;
  setWebsiteUrl: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
  type: PartnerType;
  previewUrl: string | null;
  name: string;
  industry: string;
  projectScope: string;
  checklist: ChecklistItem[];
  completedChecklistCount: number;
}

export function PartnerPublishingSidebar({
  isFeatured,
  setIsFeatured,
  order,
  setOrder,
  websiteUrl,
  setWebsiteUrl,
  errors,
  clearError,
  type,
  previewUrl,
  name,
  industry,
  projectScope,
  checklist,
  completedChecklistCount,
}: PartnerPublishingSidebarProps) {
  return (
    <div className="lg:col-span-4 space-y-6">
      {/* Sidebar Card 1: Pengaturan Publikasi & Website */}
      <ExpandableCard
        title="Pengaturan Publikasi & Web"
        description="Konfigurasi visibilitas dan tautan situs resmi."
        icon={<Globe className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
      >
        <div className="space-y-4 pt-1">
          {/* Featured Switch */}
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Tampilkan di Portofolio
              </span>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Logo & nama klien akan muncul di running strip / showcase About.
              </p>
            </div>
            <Switch checked={isFeatured} onChange={setIsFeatured} />
          </div>

          {/* Urutan Sort Order */}
          <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]">
            <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
              Urutan Tampilan (Sort Order)
            </label>
            <Input
              type="number"
              min={0}
              value={order}
              onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
              placeholder="1"
            />
          </div>

          {/* Website URL */}
          <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]">
            <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
              Tautan Situs Klien
            </label>
            <Input
              id="partner-form-website-url"
              type="url"
              placeholder="https://client-company.com"
              value={websiteUrl}
              onChange={(e) => {
                setWebsiteUrl(e.target.value);
                clearError("websiteUrl");
              }}
              error={errors.websiteUrl}
              leftIcon={<Globe className="w-4 h-4 text-zinc-400" />}
            />
            {websiteUrl && (
              <div className="mt-1.5 flex items-center justify-end">
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-xs"
                >
                  <span>Uji Buka Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 2: Pratinjau Kartu Portofolio */}
      <ExpandableCard
        title="Pratinjau Kartu Portofolio"
        description="Tampilan visual entitas di halaman publik."
        icon={<Eye className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
      >
        <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#16171b] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Mode Portofolio
            </span>
            <Badge variant={PARTNER_TYPE_BADGE_VARIANTS[type]} size="sm">
              {PARTNER_TYPE_LABELS[type]}
            </Badge>
          </div>

          {/* Mini Card Representation */}
          <div className="p-3 rounded-lg bg-white dark:bg-[#1f2024] border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/50 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={name || "Logo"}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="font-bold text-xs text-sky-600 dark:text-sky-400">
                  {name ? name.slice(0, 2).toUpperCase() : "LG"}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                {name || "Nama Klien / Partner"}
              </h4>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                {industry || "Sektor Industri Belum Diisi"}
              </p>
              {projectScope && (
                <p className="text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium truncate mt-0.5">
                  {projectScope}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
            <span>Status Showcase:</span>
            <span className={isFeatured ? "text-amber-500 font-semibold flex items-center gap-1" : "text-zinc-400"}>
              {isFeatured ? (
                <>
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  Unggulan Aktif
                </>
              ) : (
                "Standar (Arsip)"
              )}
            </span>
          </div>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 3: Quality Checklist Portofolio */}
      <ExpandableCard
        title="Kelengkapan Profil Portofolio"
        description={`${completedChecklistCount} dari ${checklist.length} parameter terisi`}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
        badge={
          <Badge variant={completedChecklistCount >= 5 ? "emerald" : "zinc"} size="sm">
            {Math.round((completedChecklistCount / checklist.length) * 100)}%
          </Badge>
        }
      >
        <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-2 pt-1">
          {checklist.map((item, idx) => (
            <li key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={item.isDone ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {item.isDone ? "✓" : "○"}
                </span>
                <span className={item.isDone ? "text-zinc-800 dark:text-zinc-200 font-medium" : ""}>
                  {item.label}
                </span>
              </div>
              {item.required && !item.isDone && (
                <span className="text-[9px] font-mono text-rose-500 uppercase">Wajib</span>
              )}
            </li>
          ))}
        </ul>
      </ExpandableCard>
    </div>
  );
}

