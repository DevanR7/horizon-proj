"use client";

import React from "react";
import {
  CheckCircle2,
  Star,
  ImageIcon,
  Upload,
  Globe,
  Eye,
  FolderKanban,
  Play,
  Film,
  Video,
  Trash2,
} from "lucide-react";
import {
  Input,
  Dropzone,
  TabSwitcher,
  ExpandableCard,
  Switch,
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { stripHtml } from "@/lib/utils";

interface ProjectPublishingSidebarProps {
  mode: "create" | "edit";
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  createdAt?: Date;
  updatedAt?: Date;
  showManualUrl: boolean;
  setShowManualUrl: (val: boolean) => void;
  projectImageUrl: string;
  setProjectImageUrl: (val: string) => void;
  showManualVideoUrl: boolean;
  setShowManualVideoUrl: (val: boolean) => void;
  videoUrl: string;
  setVideoUrl: (val: string) => void;
  title: string;
  category: string;
  metricHighlight: string;
  shortDesc: string;
  demoUrl: string;
  repoUrl: string;
}

export function ProjectPublishingSidebar({
  mode,
  isFeatured,
  setIsFeatured,
  createdAt,
  updatedAt,
  showManualUrl,
  setShowManualUrl,
  projectImageUrl,
  setProjectImageUrl,
  showManualVideoUrl,
  setShowManualVideoUrl,
  videoUrl,
  setVideoUrl,
  title,
  category,
  metricHighlight,
  shortDesc,
  demoUrl,
  repoUrl,
}: ProjectPublishingSidebarProps) {
  const { t, language } = useLanguage();

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* Sidebar Card 1: Penerbitan & Status */}
      <ExpandableCard
        title={t.admin.projects.sidebarStatusTitle}
        description={t.admin.projects.sidebarStatusDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
        defaultExpanded={true}
      >
        {/* Featured Switch */}
        <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
          <Switch
            checked={isFeatured}
            onChange={setIsFeatured}
            label={t.admin.projects.fieldFeatured}
            description={t.admin.projects.fieldFeaturedDesc}
            color="amber"
            icon={
              <Star
                className={`w-4 h-4 ${
                  isFeatured
                    ? "fill-amber-500 text-amber-500"
                    : "text-zinc-400"
                }`}
              />
            }
          />
        </div>

        {/* Audit info if edit */}
        {mode === "edit" && createdAt && (
          <div className="pt-2 border-t border-zinc-100 dark:border-white/5 text-[10px] text-zinc-400 flex flex-col gap-1">
            <div className="flex justify-between">
              <span>{t.admin.projects.dateCreated}:</span>
              <span className="font-mono text-zinc-600 dark:text-zinc-300">
                {new Date(createdAt).toLocaleDateString(
                  language === "id" ? "id-ID" : "en-US",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }
                )}
              </span>
            </div>
            {updatedAt && (
              <div className="flex justify-between">
                <span>{t.admin.projects.lastUpdated}:</span>
                <span className="font-mono text-zinc-600 dark:text-zinc-300">
                  {new Date(updatedAt).toLocaleDateString(
                    language === "id" ? "id-ID" : "en-US",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </ExpandableCard>

      {/* Sidebar Card 2: Visual Media & Live Card Preview */}
      <ExpandableCard
        title={t.admin.projects.sidebarMediaTitle}
        description={t.admin.projects.sidebarMediaDesc}
        icon={<ImageIcon className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
        headerActions={
          <TabSwitcher<"upload" | "url">
            tabs={[
              {
                id: "upload",
                label: t.admin.projects.tabUpload,
                icon: <Upload className="w-3 h-3" />,
              },
              {
                id: "url",
                label: t.admin.projects.tabUrl,
                icon: <Globe className="w-3 h-3" />,
              },
            ]}
            activeTab={showManualUrl ? "url" : "upload"}
            onChange={(val) => setShowManualUrl(val === "url")}
            size="sm"
          />
        }
      >
        {/* Image Uploader */}
        <div className="flex flex-col gap-2">
          {showManualUrl ? (
            <Input
              placeholder={t.admin.projects.urlPlaceholder}
              value={projectImageUrl}
              onChange={(e) => setProjectImageUrl(e.target.value)}
              leftIcon={<ImageIcon className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
              helperText={t.admin.projects.urlHelper}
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
              cropperTitle={t.admin.projects.cropCoverTitle}
              outputSize={1920}
              aspectRatioPreview="landscape"
              helperText={
                language === "id"
                  ? "Tarik & lepas screenshot proyek (16:9). Mendukung crop Full HD (1920×1080) atau opsi 'Gunakan Foto Asli' tanpa kompresi kanvas."
                  : "Upload 16:9 screenshot. Supports Full HD crop (1920x1080) or 'Use Original' without canvas compression."
              }
            />
          )}
        </div>

        {/* Interactive Live Card Preview */}
        <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <Eye className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />
            {t.admin.projects.cardPreviewTitle}
          </span>

          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-white/10 overflow-hidden shadow-xs">
            {/* Visual Image container */}
            <div className="relative aspect-video w-full bg-zinc-950 overflow-hidden">
              {projectImageUrl ? (
                <img
                  src={projectImageUrl}
                  alt="Cover Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-zinc-600">
                  <FolderKanban className="w-8 h-8 opacity-40 text-[#800020] dark:text-[#ffb2b6]" />
                  <span className="text-[10px] font-mono">
                    {t.admin.projects.noCoverAssigned}
                  </span>
                </div>
              )}

              {/* Badges Overlays */}
              <div className="absolute top-2 left-2 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold uppercase bg-black/75 backdrop-blur-md text-white border border-white/10">
                  {category || (language === "id" ? "KATEGORI" : "CATEGORY")}
                </span>
                {videoUrl && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold bg-[#800020]/90 backdrop-blur-md text-white border border-[#800020]/40 flex items-center gap-1">
                    <Play className="w-2.5 h-2.5 fill-white" />
                    Video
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

            {/* Card Title & Desc in Preview */}
            <div className="p-3">
              <h4 className="font-bold text-xs text-zinc-900 dark:text-white line-clamp-1">
                {title || t.admin.projects.previewTitleDefault}
              </h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                {stripHtml(shortDesc) || t.admin.projects.previewDescDefault}
              </p>
            </div>
          </div>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 3: Video Demo Proyek */}
      <ExpandableCard
        title={
          language === "id"
            ? "Video Demo Proyek (Opsional)"
            : "Project Demo Video (Optional)"
        }
        description={
          language === "id"
            ? "Unggah rekaman MP4/WebM atau cantumkan tautan YouTube/Loom."
            : "Upload MP4/WebM recording or provide YouTube/Loom link."
        }
        icon={<Film className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={Boolean(videoUrl)}
        headerActions={
          <TabSwitcher<"upload" | "url">
            tabs={[
              {
                id: "upload",
                label: "Upload",
                icon: <Upload className="w-3.5 h-3.5" />,
              },
              {
                id: "url",
                label: "URL",
                icon: <Globe className="w-3.5 h-3.5" />,
              },
            ]}
            activeTab={showManualVideoUrl ? "url" : "upload"}
            onChange={(val) => setShowManualVideoUrl(val === "url")}
            size="sm"
          />
        }
      >
        <div className="flex flex-col gap-2.5">
          {showManualVideoUrl ? (
            <Input
              placeholder="https://www.youtube.com/watch?v=... atau https://www.loom.com/share/..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              leftIcon={<Video className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
              helperText={
                language === "id"
                  ? "Mendukung tautan YouTube, Loom, Vimeo, atau MP4 direct streaming."
                  : "Supports YouTube, Loom, Vimeo, or direct MP4 streams."
              }
            />
          ) : (
            <Dropzone
              uploadFolder="videos"
              accept="video/mp4,video/webm,video/quicktime"
              maxSizeMB={100}
              value={videoUrl}
              onChange={setVideoUrl}
              enableCropper={false}
              aspectRatioPreview="landscape"
              helperText={
                language === "id"
                  ? "Unggah file video MP4 atau WebM (Maksimal 100 MB). Cover statis di atas akan menjadi poster video."
                  : "Upload MP4 or WebM video (Max 100 MB). Static cover above acts as poster."
              }
            />
          )}

          {videoUrl && (
            <div className="p-2.5 rounded-xl bg-black/40 border border-zinc-200 dark:border-zinc-800 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-zinc-300 flex items-center gap-1">
                  <Play className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />
                  Pratinjau Video
                </span>
                <button
                  type="button"
                  onClick={() => setVideoUrl("")}
                  className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Hapus
                </button>
              </div>
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black border border-white/10">
                {videoUrl.includes("youtube.com/watch?v=") ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${videoUrl.split("v=")[1]?.split("&")[0]}`}
                    title="Video Preview"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : videoUrl.includes("youtu.be/") ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${videoUrl.split("youtu.be/")[1]?.split("?")[0]}`}
                    title="Video Preview"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : videoUrl.includes("loom.com/share/") ? (
                  <iframe
                    src={`https://www.loom.com/embed/${videoUrl.split("share/")[1]?.split("?")[0]}`}
                    title="Video Preview"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={videoUrl}
                    poster={projectImageUrl || undefined}
                    controls
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </ExpandableCard>

      {/* Sidebar Card 4: Quality Checklist */}
      <ExpandableCard
        title={t.admin.projects.sidebarChecklistTitle}
        description={t.admin.projects.sidebarChecklistDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
      >
        <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
          <li className="flex items-center gap-1.5">
            <span className={title ? "text-emerald-500" : "text-zinc-400"}>
              {title ? "✓" : "○"}
            </span>
            <span>{t.admin.projects.checkTitleClear}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={projectImageUrl ? "text-emerald-500" : "text-zinc-400"}>
              {projectImageUrl ? "✓" : "○"}
            </span>
            <span>{t.admin.projects.checkCoverProvided}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={metricHighlight ? "text-emerald-500" : "text-zinc-400"}>
              {metricHighlight ? "✓" : "○"}
            </span>
            <span>{t.admin.projects.checkMetricHighlighted}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={demoUrl || repoUrl ? "text-emerald-500" : "text-zinc-400"}>
              {demoUrl || repoUrl ? "✓" : "○"}
            </span>
            <span>{t.admin.projects.checkLinksActive}</span>
          </li>
        </ul>
      </ExpandableCard>
    </div>
  );
}

