"use client";

import React from "react";
import { Sparkles, ImageIcon, Upload, Globe, Star } from "lucide-react";
import { Input, Dropzone, TabSwitcher } from "@/components/ui";

interface ProjectFormMediaTabProps {
  projectImageUrl: string;
  setProjectImageUrl: (val: string) => void;
  showManualUrl: boolean;
  setShowManualUrl: (val: boolean) => void;
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  title: string;
  shortDesc: string;
  category: string;
  metricHighlight: string;
}

export function ProjectFormMediaTab({
  projectImageUrl,
  setProjectImageUrl,
  showManualUrl,
  setShowManualUrl,
  isFeatured,
  setIsFeatured,
  title,
  shortDesc,
  category,
  metricHighlight,
}: ProjectFormMediaTabProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Live Preview Card */}
      <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            Pratinjau Langsung Kartu Portofolio
          </span>
          <span className="text-[10px] text-zinc-400 font-sans">
            {isFeatured ? "★ Mode Unggulan" : "Mode Standar"}
          </span>
        </div>

        {/* Card visual representation */}
        <div className="max-w-md mx-auto rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-sm overflow-hidden">
          <div className="relative aspect-video w-full bg-zinc-900 overflow-hidden">
            {projectImageUrl ? (
              <img
                src={projectImageUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-zinc-600 bg-gradient-to-br from-zinc-900 to-zinc-950">
                <ImageIcon className="w-8 h-8 opacity-40" />
                <span className="text-[10px]">Preview Gambar Cover</span>
              </div>
            )}

            {/* Overlays */}
            <div className="absolute top-2 left-2">
              <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold uppercase bg-black/70 backdrop-blur-md text-white border border-white/10">
                {category || "KATEGORI"}
              </span>
            </div>

            {metricHighlight && (
              <div className="absolute top-2 right-2">
                <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {metricHighlight}
                </span>
              </div>
            )}

            {isFeatured && (
              <div className="absolute bottom-2 right-2 p-1 rounded-full bg-amber-500 text-black shadow-md">
                <Star className="w-3 h-3 fill-black" />
              </div>
            )}
          </div>

          <div className="p-3">
            <h4 className="font-semibold text-xs text-zinc-900 dark:text-white line-clamp-1">
              {title || "Judul Proyek Anda"}
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-1">
              {shortDesc || "Deskripsi singkat preview proyek portofolio..."}
            </p>
          </div>
        </div>
      </div>

      {/* Image Upload Dropzone / URL Input */}
      <div className="flex flex-col gap-2">
        <input type="hidden" name="imageUrl" value={projectImageUrl} />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-purple-500" />
            Gambar Cover / Screenshot Proyek (Rasio 16:9)
          </span>
          <TabSwitcher<"upload" | "url">
            tabs={[
              {
                id: "upload",
                label: "Upload File",
                icon: <Upload className="w-3.5 h-3.5" />,
              },
              {
                id: "url",
                label: "Input URL",
                icon: <Globe className="w-3.5 h-3.5" />,
              },
            ]}
            activeTab={showManualUrl ? "url" : "upload"}
            onChange={(val) => setShowManualUrl(val === "url")}
            size="sm"
          />
        </div>

        {showManualUrl ? (
          <Input
            placeholder="https://images.unsplash.com/... atau tautan CDN eksternal"
            value={projectImageUrl}
            onChange={(e) => setProjectImageUrl(e.target.value)}
            leftIcon={<ImageIcon className="w-4 h-4 text-indigo-500" />}
            helperText="Masukkan tautan langsung gambar cover proyek (JPG, PNG, WebP)."
          />
        ) : (
          <Dropzone
            uploadFolder="projects"
            accept="image/png,image/jpeg,image/webp,image/avif"
            maxSizeMB={15}
            value={projectImageUrl}
            onChange={setProjectImageUrl}
            enableCropper={true}
            cropShape="landscape"
            cropperTitle="Sesuaikan &amp; Crop Screenshot Proyek (16:9)"
            aspectRatioPreview="landscape"
            helperText="Tarik &amp; lepas file screenshot cover proyek ke sini. Mendukung pemotongan rasio 16:9."
          />
        )}
      </div>

      {/* Featured Project Toggle */}
      <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center justify-between gap-4">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 shrink-0 mt-0.5">
            <Star className="w-4 h-4 fill-amber-500/30" />
          </div>
          <div>
            <span className="text-xs font-semibold text-zinc-900 dark:text-white">
              Tandai Sebagai Proyek Unggulan (Featured)
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Proyek unggulan akan mendapatkan prioritas sorotan di beranda utama dan urutan teratas portofolio.
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-zinc-300 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
        </label>
      </div>
    </div>
  );
}
