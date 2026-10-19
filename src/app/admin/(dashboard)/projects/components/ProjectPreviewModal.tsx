"use client";

import React from "react";
import {
  FolderKanban,
  Star,
  Globe,
  GitBranch,
  Layers,
  Sparkles,
  ExternalLink,
  Edit2,
  Calendar,
  Code,
  Copy,
  Check,
} from "lucide-react";
import { Modal, Button, Badge, toast } from "@/components/ui";

interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  metricHighlight?: string | null;
  shortDesc: string;
  fullDesc: string | null;
  demoUrl: string | null;
  repoUrl: string | null;
  videoUrl?: string | null;
  techStack: string;
  isFeatured: boolean;
  images: { imageUrl: string }[];
  createdAt: Date;
}

interface ProjectPreviewModalProps {
  project: ProjectItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (project: ProjectItem) => void;
}

export function ProjectPreviewModal({
  project,
  isOpen,
  onClose,
  onEdit,
}: ProjectPreviewModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!project) return null;

  const coverUrl = project.images?.[0]?.imageUrl || "";
  const techs = project.techStack
    ? project.techStack.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  const handleCopySlug = () => {
    navigator.clipboard.writeText(project.slug);
    setCopied(true);
    toast.success("Slug berhasil disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-zinc-900 dark:text-white">
                {project.title}
              </span>
              {project.isFeatured && (
                <span
                  title="Proyek Unggulan"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full"
                >
                  <Star className="w-3 h-3 fill-amber-500" />
                  Featured
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-400">
              <span className="font-geist font-medium text-[#800020] dark:text-[#ffb2b6]">
                /{project.slug}
              </span>
              <button
                type="button"
                onClick={handleCopySlug}
                className="hover:text-zinc-200 transition-colors cursor-pointer"
                title="Salin slug"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>
      }
      description="Pratinjau detail arsitektur, gambar, dan tautan deployment proyek."
      maxWidth="2xl"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              Ditambahkan:{" "}
              {new Date(project.createdAt).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                onEdit(project);
              }}
            >
              Edit Proyek
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Cover Screenshot */}
        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-zinc-900 border border-zinc-200 dark:border-[#27272a]">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 text-zinc-500">
              <FolderKanban className="w-12 h-12 text-zinc-700" />
              <span className="text-xs">Tidak ada screenshot cover</span>
            </div>
          )}

          {/* Overlaid Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            {project.category && (
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-geist font-semibold uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/10 shadow-sm">
                {project.category}
              </span>
            )}
          </div>

          {project.metricHighlight && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-geist font-semibold bg-emerald-500/20 backdrop-blur-md text-emerald-400 border border-emerald-500/30 shadow-sm">
                <Sparkles className="w-3 h-3" />
                {project.metricHighlight}
              </span>
            </div>
          )}
        </div>

        {/* External Links Bar */}
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-zinc-50 dark:bg-[#131316] border border-zinc-200 dark:border-[#27272a]">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mr-1">
            Tautan Cepat:
          </span>
          {project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Buka Live / Tautan Proyek</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
            </a>
          ) : (
            <span className="text-xs text-zinc-400 italic">- Tautan live belum tersedia -</span>
          )}

          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors ml-auto"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Buka Repository / Dokumen</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
            </a>
          )}
        </div>

        {/* Descriptions */}
        <div className="flex flex-col gap-3">
          <div>
            <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
              Ringkasan Singkat
            </h4>
            <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans bg-zinc-50 dark:bg-[#121215] p-3 rounded-xl border border-zinc-200/80 dark:border-[#27272a]">
              {project.shortDesc}
            </p>
          </div>

          {project.fullDesc && (
            <div>
              <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Deskripsi Lengkap / Detail Eksekusi &amp; Solusi
              </h4>
              <div className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line bg-zinc-50 dark:bg-[#121215] p-3.5 rounded-xl border border-zinc-200/80 dark:border-[#27272a] max-h-48 overflow-y-auto">
                {project.fullDesc}
              </div>
            </div>
          )}
        </div>

        {/* Tech Stack */}
        <div>
          <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Code className="w-3.5 h-3.5 text-purple-400" />
            Tools &amp; Teknologi ({techs.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {techs.length > 0 ? (
              techs.map((tech, idx) => (
                <Badge key={idx} variant="zinc" size="md">
                  {tech}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-zinc-400 italic">Belum ada tech stack ditentukan</span>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
