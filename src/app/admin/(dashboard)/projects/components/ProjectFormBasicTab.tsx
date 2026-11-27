"use client";

import React from "react";
import {
  FolderKanban,
  Globe,
  Layers,
  TrendingUp,
  FileText,
  BookOpen,
  Wand2,
} from "lucide-react";
import { Input, Textarea } from "@/components/ui";

export const CATEGORY_GROUPS = [
  {
    group: "Sistem & IT",
    items: [
      "ENTERPRISE ERP",
      "FULL-STACK WEB APP",
      "SYSTEMS ARCHITECTURE",
      "SAAS PLATFORM",
      "API & BACKEND",
    ],
  },
  {
    group: "Marketing & Growth",
    items: [
      "DIGITAL MARKETING",
      "GROWTH CAMPAIGN",
      "PERFORMANCE ADS",
      "SEO & CONTENT STRATEGY",
      "FUNNEL OPTIMIZATION",
    ],
  },
  {
    group: "Creative & UI",
    items: [
      "UI/UX & DESIGN SYSTEM",
      "BRANDING & IDENTITY",
      "CREATIVE MEDIA & VIDEO",
      "PRODUCT PROTOTYPE",
    ],
  },
];

export const CATEGORY_SUGGESTIONS = CATEGORY_GROUPS.flatMap((g) => g.items);

export const METRIC_GROUPS = [
  {
    group: "Sistem & IT",
    items: [
      "Live Production",
      "99.98% Uptime",
      "Sub-10ms Latency",
      "Zero Split-Brain",
      "Automated Workflow",
    ],
  },
  {
    group: "Marketing & Bisnis",
    items: [
      "3.4x ROAS",
      "+185% Conversion",
      "500K+ Reach",
      "10K+ Leads",
      "+250% Growth",
    ],
  },
];

export const METRIC_SUGGESTIONS = METRIC_GROUPS.flatMap((g) => g.items);

interface ProjectFormBasicTabProps {
  title: string;
  setTitle: (val: string) => void;
  slug: string;
  setSlug: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  metricHighlight: string;
  setMetricHighlight: (val: string) => void;
  shortDesc: string;
  setShortDesc: (val: string) => void;
  fullDesc: string;
  setFullDesc: (val: string) => void;
  onGenerateSlug: () => void;
  errors?: Record<string, string>;
  clearError?: (field: string) => void;
}

export function ProjectFormBasicTab({
  title,
  setTitle,
  slug,
  setSlug,
  category,
  setCategory,
  metricHighlight,
  setMetricHighlight,
  shortDesc,
  setShortDesc,
  fullDesc,
  setFullDesc,
  onGenerateSlug,
  errors,
  clearError,
}: ProjectFormBasicTabProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Title & Slug */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            id="proj-modal-title"
            label="Judul Proyek"
            name="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearError?.("title");
            }}
            error={errors?.title}
            leftIcon={<FolderKanban className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            required
            placeholder="Contoh: ERP System - Trois Dinamika / Q3 Growth Campaign"
            helperText="Nama resmi proyek yang tampil pada judul kartu."
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Slug URL
            </label>
            <button
              type="button"
              onClick={onGenerateSlug}
              className="inline-flex items-center gap-1 text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer font-medium"
            >
              <Wand2 className="w-3 h-3" />
              Generate dari Judul
            </button>
          </div>
          <Input
            name="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            leftIcon={<Globe className="w-4 h-4 text-sky-500" />}
            placeholder="erp-trois-dinamika (auto jika kosong)"
            helperText={
              slug
                ? `Preview path: /projects/${slug}`
                : "Otomatis dibuat dari judul jika dikosongkan."
            }
          />
        </div>
      </div>

      {/* Category & Metric Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Kategori Proyek"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            leftIcon={<Layers className="w-4 h-4 text-amber-500" />}
            placeholder="ENTERPRISE ERP / DIGITAL MARKETING / UI/UX"
            helperText="Badge kategori di bagian atas kartu portofolio."
          />
          <div className="flex flex-col gap-1.5 mt-2 p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              Pilih Cepat Kategori:
            </span>
            <div className="flex flex-col gap-1">
              {CATEGORY_GROUPS.map((grp) => (
                <div key={grp.group} className="flex flex-wrap items-center gap-1">
                  <span className="text-[9px] text-zinc-400 font-medium w-16 shrink-0">
                    {grp.group}:
                  </span>
                  {grp.items.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setCategory(sug)}
                      className={`text-[10px] px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                        category === sug
                          ? "bg-[#800020] text-white font-medium"
                          : "bg-white hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Input
            label="Metrik Highlight"
            name="metricHighlight"
            value={metricHighlight}
            onChange={(e) => setMetricHighlight(e.target.value)}
            leftIcon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
            placeholder="Contoh: 3.4x ROAS / 99.98% Uptime / Live Production"
            helperText="Pill aksen performa/keunggulan di pojok kartu."
          />
          <div className="flex flex-col gap-1.5 mt-2 p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              Pilih Cepat Metrik:
            </span>
            <div className="flex flex-col gap-1">
              {METRIC_GROUPS.map((grp) => (
                <div key={grp.group} className="flex flex-wrap items-center gap-1">
                  <span className="text-[9px] text-zinc-400 font-medium w-16 shrink-0">
                    {grp.group}:
                  </span>
                  {grp.items.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setMetricHighlight(sug)}
                      className={`text-[10px] px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                        metricHighlight === sug
                          ? "bg-emerald-600 text-white font-medium"
                          : "bg-white hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Short Description */}
      <div>
        <Textarea
          id="proj-modal-short-desc"
          label="Deskripsi Singkat (Ringkasan Kartu)"
          name="shortDesc"
          value={shortDesc}
          onChange={(e) => {
            setShortDesc(e.target.value);
            clearError?.("shortDesc");
          }}
          error={errors?.shortDesc}
          leftIcon={<FileText className="w-4 h-4 text-zinc-400" />}
          required
          rows={2}
          placeholder="Ringkasan 1-2 kalimat untuk preview di kartu portofolio (misal: solusi sistem alur bisnis / kampanye pemasaran / aplikasi web)..."
          helperText="Maksimal 2-3 baris kalimat padat dan informatif."
        />
      </div>

      {/* Full Description */}
      <div>
        <Textarea
          label="Deskripsi Lengkap / Detail Eksekusi & Solusi"
          name="fullDesc"
          value={fullDesc}
          onChange={(e) => setFullDesc(e.target.value)}
          leftIcon={<BookOpen className="w-4 h-4 text-zinc-400" />}
          rows={3}
          placeholder="Penjelasan detail: latar belakang masalah, strategi solusi, arsitektur/konten/funnel yang dieksekusi, serta dampak dan metrik hasil..."
          helperText="Akan ditampilkan pada modal detail proyek dan halaman case studies."
        />
      </div>
    </div>
  );
}
