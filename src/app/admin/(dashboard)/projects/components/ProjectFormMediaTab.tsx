"use client";

import React, { useState } from "react";
import { Sparkles, ImageIcon, Upload, Globe, Star, Film, Video, Play, Trash2 } from "lucide-react";
import { Input, Dropzone, TabSwitcher, Button } from "@/components/ui";

interface ProjectFormMediaTabProps {
  projectImageUrl: string;
  setProjectImageUrl: (val: string) => void;
  showManualUrl: boolean;
  setShowManualUrl: (val: boolean) => void;
  videoUrl: string;
  setVideoUrl: (val: string) => void;
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  title: string;
  shortDesc: string;
  category: string;
  metricHighlight: string;
}

function getEmbedUrl(url: string) {
  if (!url) return "";
  if (url.includes("youtube.com/watch?v=")) {
    const id = url.split("v=")[1]?.split("&")[0];
    return `https://www.youtube.com/embed/${id}`;
  }
  if (url.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1]?.split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }
  if (url.includes("loom.com/share/")) {
    const id = url.split("share/")[1]?.split("?")[0];
    return `https://www.loom.com/embed/${id}`;
  }
  if (url.includes("vimeo.com/")) {
    const id = url.split("vimeo.com/")[1]?.split("?")[0];
    return `https://player.vimeo.com/video/${id}`;
  }
  return "";
}

export function ProjectFormMediaTab({
  projectImageUrl,
  setProjectImageUrl,
  showManualUrl,
  setShowManualUrl,
  videoUrl,
  setVideoUrl,
  isFeatured,
  setIsFeatured,
  title,
  shortDesc,
  category,
  metricHighlight,
}: ProjectFormMediaTabProps) {
  const [showManualVideoUrl, setShowManualVideoUrl] = useState(
    Boolean(videoUrl && !videoUrl.startsWith("/uploads/"))
  );

  const embedUrl = getEmbedUrl(videoUrl);
  const isDirectVideo =
    Boolean(videoUrl) &&
    (videoUrl.startsWith("/uploads/") ||
      videoUrl.endsWith(".mp4") ||
      videoUrl.endsWith(".webm") ||
      videoUrl.endsWith(".mov") ||
      videoUrl.startsWith("blob:"));

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Live Preview Card */}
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
            <div className="absolute top-2 left-2 flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold uppercase bg-black/70 backdrop-blur-md text-white border border-white/10">
                {category || "KATEGORI"}
              </span>
              {videoUrl && (
                <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold bg-purple-500/80 backdrop-blur-md text-white border border-purple-400/30 flex items-center gap-1">
                  <Play className="w-2.5 h-2.5 fill-white" />
                  Video Demo
                </span>
              )}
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

      {/* 2. Cover Image Section (Always preserved as static poster) */}
      <div className="flex flex-col gap-2">
        <input type="hidden" name="imageUrl" value={projectImageUrl} />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-purple-500" />
              Gambar Cover Statis / Screenshot Proyek (Rasio 16:9)
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Gambar ini menjadi tampilan utama kartu proyek di website dan bertindak sebagai cover/poster video demo.
            </p>
          </div>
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
            maxSizeMB={20}
            value={projectImageUrl}
            onChange={setProjectImageUrl}
            enableCropper={true}
            cropShape="landscape"
            cropperTitle="Sesuaikan &amp; Crop Screenshot Proyek (16:9 Full HD)"
            outputSize={1920}
            aspectRatioPreview="landscape"
            helperText="Tarik &amp; lepas file screenshot cover proyek (16:9). Mendukung pemotongan Full HD (1920×1080) atau pilih 'Gunakan Foto Asli' tanpa kompresi kanvas."
          />
        )}
      </div>

      {/* 3. Demo Video Upload / External Embed Section */}
      <div className="p-4 rounded-2xl bg-zinc-50/80 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-3">
        <input type="hidden" name="videoUrl" value={videoUrl} />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <Film className="w-4 h-4 text-purple-400" />
              Video Demo Proyek (Opsional)
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Video akan diputar di modal detail proyek portofolio. Gambar cover di atas akan otomatis menjadi thumbnail / poster sebelum video diputar.
            </p>
          </div>
          <TabSwitcher<"upload" | "url">
            tabs={[
              {
                id: "upload",
                label: "Upload MP4/WebM",
                icon: <Upload className="w-3.5 h-3.5" />,
              },
              {
                id: "url",
                label: "Tautan URL / Embed",
                icon: <Globe className="w-3.5 h-3.5" />,
              },
            ]}
            activeTab={showManualVideoUrl ? "url" : "upload"}
            onChange={(val) => setShowManualVideoUrl(val === "url")}
            size="sm"
          />
        </div>

        {showManualVideoUrl ? (
          <div className="flex flex-col gap-2">
            <Input
              placeholder="https://www.youtube.com/watch?v=... atau https://www.loom.com/share/... atau tautan MP4"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              leftIcon={<Video className="w-4 h-4 text-purple-400" />}
              helperText="Mendukung link YouTube, Loom, Vimeo, atau direct streaming URL (MP4/WebM)."
            />
          </div>
        ) : (
          <Dropzone
            uploadFolder="videos"
            accept="video/mp4,video/webm,video/quicktime"
            maxSizeMB={100}
            value={videoUrl}
            onChange={setVideoUrl}
            enableCropper={false}
            aspectRatioPreview="landscape"
            helperText="Unggah rekaman video demo MP4 atau WebM (Maksimal 100 MB). Gambar cover statis di atas akan otomatis digunakan sebagai poster."
          />
        )}

        {/* Video Player Live Preview if URL is set */}
        {videoUrl && (
          <div className="mt-2 p-3 rounded-xl bg-black/40 border border-zinc-200 dark:border-zinc-800 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-300 flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-purple-400" />
                Pratinjau Pemutar Video Demo
              </span>
              <button
                type="button"
                onClick={() => setVideoUrl("")}
                className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 font-medium cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Hapus Video
              </button>
            </div>

            <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black border border-white/10">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title="Demo Video Preview"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : isDirectVideo ? (
                <video
                  src={videoUrl}
                  poster={projectImageUrl || undefined}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 text-xs">
                  <span>Tautan Video: {videoUrl}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Featured Project Toggle */}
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
