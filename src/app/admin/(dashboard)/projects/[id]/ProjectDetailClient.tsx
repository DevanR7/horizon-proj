"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FolderKanban,
  ArrowLeft,
  Edit2,
  Trash2,
  Star,
  Globe,
  GitBranch,
  ExternalLink,
  Copy,
  Check,
  Calendar,
  Layers,
  Sparkles,
  Clock,
  Hash,
  ImageIcon,
  Code,
  Sliders,
  Film,
  Play,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  ExpandableCard,
  toast,
} from "@/components/ui";
import { AdminFloatingActionButton, AdminBackButton, AdminActionMenu } from "@/components/admin";
import { useLanguage, Trans } from "@/context/LanguageContext";
import {
  deleteProjectAction,
  toggleProjectFeaturedAction,
  duplicateProjectAction,
} from "../actions";

interface ProjectDetailData {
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
  order: number;
  images: { imageUrl: string; caption?: string | null }[];
  createdAt: Date;
  updatedAt: Date;
}

export function ProjectDetailClient({ project }: { project: ProjectDetailData }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isFeatured, setIsFeatured] = useState(project.isFeatured);

  const cover = project.images?.[0]?.imageUrl;
  const techs = project.techStack
    ? project.techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const handleCopySlug = () => {
    navigator.clipboard.writeText(project.slug);
    setCopied(true);
    toast.success(t.admin.projects.slugCopiedToast);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleFeatured = async () => {
    const nextStatus = !isFeatured;
    setIsFeatured(nextStatus);
    const res = await toggleProjectFeaturedAction(project.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? t.admin.projects.toastFeaturedOn
          : t.admin.projects.toastFeaturedOff
      );
      router.refresh();
    } else {
      setIsFeatured(!nextStatus);
      toast.error(res.error || t.admin.projects.toastFeaturedFailed);
    }
  };

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicateProjectAction(project.id);
      if (res.success && res.project) {
        toast.success(t.admin.projects.toastDuplicated);
        router.push(`/admin/projects/${res.project.id}`);
        router.refresh();
      } else {
        toast.error(res.error || t.admin.projects.toastDuplicateFailed);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteProjectAction(project.id);
      if (res.success) {
        toast.success(t.admin.projects.toastDeleted);
        router.push("/admin/projects");
        router.refresh();
      } else {
        toast.error(res.error || t.admin.projects.toastDeleteFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header Navigation & Breadcrumbs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-1.5">
          <AdminBackButton
            href="/admin/projects"
            label={t.admin.projects.backToList}
            current={
              <span className="inline-flex items-center gap-1.5 truncate max-w-xs">
                <span className="text-zinc-400 font-mono">#{project.id}</span>
                <span>/</span>
                <span>{project.title}</span>
              </span>
            }
          />

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist">
              {project.title}
            </h1>
            {isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-amber-500 bg-amber-500/10 border border-amber-500/20">
                <Star className="w-3.5 h-3.5 fill-amber-500" />
                Featured Showcase
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono text-[#800020] dark:text-[#ffb2b6]">
              /projects/{project.slug}
            </span>
            <button
              type="button"
              onClick={handleCopySlug}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              title={t.admin.projects.copySlug}
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <Link href={`/admin/projects/${project.id}/edit`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              {t.admin.projects.editTitle}
            </Button>
          </Link>

          <AdminActionMenu
            mode="button"
            label={language === "en" ? "More Actions" : "Aksi Lainnya"}
            size="sm"
            items={[
              {
                label: t.admin.projects.openPublicSite,
                icon: <ExternalLink className="w-4 h-4" />,
                href: `/projects/${project.slug}`,
                external: true,
              },
              {
                label: isFeatured
                  ? (language === "en" ? "Remove from Featured" : "Lepas dari Unggulan")
                  : (language === "en" ? "Set as Featured" : "Jadikan Unggulan"),
                icon: <Star className="w-4 h-4" />,
                onClick: handleToggleFeatured,
              },
              {
                label: t.admin.projects.duplicateTooltip,
                icon: <Copy className="w-4 h-4" />,
                onClick: handleDuplicate,
                disabled: isPending,
              },
              { separator: true },
              {
                label: t.admin.projects.deleteBtn,
                icon: <Trash2 className="w-4 h-4" />,
                variant: "danger",
                onClick: () => setDeleteDialogOpen(true),
              },
            ]}
          />
        </div>
      </div>

      {/* 2. Main Content Grid (Two Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 Cols): Narrative & Case Study Content */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card: Executive Summary & Highlights */}
          <ExpandableCard
            title={t.admin.projects.detailExecSummary}
            description={t.admin.projects.detailExecSummaryDesc}
            icon={<Sparkles className="w-4 h-4 text-purple-500" />}
            badge={
              <div className="flex items-center gap-1.5">
                {project.category && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 uppercase font-geist">
                    {project.category}
                  </span>
                )}
                {project.metricHighlight && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-geist">
                    {project.metricHighlight}
                  </span>
                )}
              </div>
            }
            defaultExpanded={true}
          >
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
              {project.shortDesc}
            </p>
          </ExpandableCard>

          {/* Card: Full Case Study / Documentation */}
          <ExpandableCard
            title={t.admin.projects.detailCaseStudy}
            description={t.admin.projects.detailCaseStudyDesc}
            icon={<Layers className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            {project.fullDesc ? (
              /<[a-z][\s\S]*>/i.test(project.fullDesc) ? (
                <div
                  className="rich-text-content text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans space-y-3"
                  dangerouslySetInnerHTML={{ __html: project.fullDesc }}
                />
              ) : (
                <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans space-y-3">
                  {project.fullDesc}
                </div>
              )
            ) : (
              <div className="p-8 text-center rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-dashed border-zinc-200 dark:border-white/10 flex flex-col items-center justify-center gap-2">
                <FolderKanban className="w-8 h-8 text-zinc-400 opacity-40" />
                <span className="text-xs text-zinc-500 font-medium">
                  {t.admin.projects.noCaseStudyYet}
                </span>
                <Link href={`/admin/projects/${project.id}/edit`}>
                  <Button variant="secondary" size="xs" leftIcon={<Edit2 className="w-3 h-3" />}>
                    {t.admin.projects.addCaseStudyBtn}
                  </Button>
                </Link>
              </div>
            )}
          </ExpandableCard>

          {/* Card: Tech Stack & Tools Ecosystem */}
          <ExpandableCard
            title={t.admin.projects.detailTechTools}
            description={t.admin.projects.detailTechToolsDesc}
            icon={<Code className="w-4 h-4 text-emerald-500" />}
            badge={
              techs.length > 0 ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                  {techs.length} tools
                </span>
              ) : undefined
            }
            defaultExpanded={true}
          >
            {techs.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {techs.map((tech, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-geist font-medium px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-zinc-400 italic">{t.admin.projects.noTechLogged}</span>
            )}
          </ExpandableCard>

          {/* Card: External Production Links */}
          <ExpandableCard
            title={t.admin.projects.detailLinks}
            description={t.admin.projects.detailLinksDesc}
            icon={<Globe className="w-4 h-4 text-blue-500" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Demo URL */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase block">
                      {t.admin.projects.liveProdUrl}
                    </span>
                    {project.demoUrl ? (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline truncate block"
                      >
                        {project.demoUrl}
                      </a>
                    ) : (
                      <span className="text-xs text-zinc-400 italic">{t.admin.projects.notAvailable}</span>
                    )}
                  </div>
                </div>

                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              {/* Repo URL */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500 shrink-0">
                    <GitBranch className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase block">
                      {t.admin.projects.repoDocUrl}
                    </span>
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline truncate block"
                      >
                        {project.repoUrl}
                      </a>
                    ) : (
                      <span className="text-xs text-zinc-400 italic">{t.admin.projects.notAvailable}</span>
                    )}
                  </div>
                </div>

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg text-purple-500 hover:bg-purple-500/10 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </ExpandableCard>
        </div>

        {/* Right Column (4 Cols): Visual Media & Audit Metadata */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Cover Screenshot Card */}
          <ExpandableCard
            title={t.admin.projects.detailCover}
            description={t.admin.projects.detailCoverDesc}
            icon={<ImageIcon className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            <div className="relative aspect-video w-full rounded-xl bg-zinc-900 border border-zinc-200 dark:border-white/10 overflow-hidden shadow-xs">
              {cover ? (
                <img src={cover} alt={project.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-500">
                  <FolderKanban className="w-8 h-8 opacity-40 text-purple-400" />
                  <span className="text-xs font-mono">{t.admin.projects.noCoverText}</span>
                </div>
              )}
            </div>
          </ExpandableCard>

          {/* Video Demo Card */}
          {project.videoUrl && (
            <ExpandableCard
              title={language === "id" ? "Video Demo Proyek" : "Project Demo Video"}
              description={language === "id" ? "Pemutar video demo interaktif proyek." : "Interactive project demo video player."}
              icon={<Film className="w-4 h-4 text-purple-400" />}
              defaultExpanded={true}
            >
              <div className="relative aspect-video w-full rounded-xl bg-black border border-zinc-200 dark:border-white/10 overflow-hidden shadow-xs">
                {project.videoUrl.includes("youtube.com/watch?v=") ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${project.videoUrl.split("v=")[1]?.split("&")[0]}`}
                    title={project.title}
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : project.videoUrl.includes("youtu.be/") ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${project.videoUrl.split("youtu.be/")[1]?.split("?")[0]}`}
                    title={project.title}
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : project.videoUrl.includes("loom.com/share/") ? (
                  <iframe
                    src={`https://www.loom.com/embed/${project.videoUrl.split("share/")[1]?.split("?")[0]}`}
                    title={project.title}
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={project.videoUrl}
                    poster={cover || undefined}
                    controls
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
            </ExpandableCard>
          )}

          {/* Quick Controls Card */}
          <ExpandableCard
            title={t.admin.projects.detailQuickActions}
            description={t.admin.projects.detailQuickActionsDesc}
            icon={<Sliders className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant={isFeatured ? "primary" : "secondary"}
                size="sm"
                onClick={handleToggleFeatured}
                leftIcon={<Star className={`w-3.5 h-3.5 ${isFeatured ? "fill-white" : ""}`} />}
                className="w-full justify-center"
              >
                {isFeatured ? t.admin.projects.unmarkFeatured : t.admin.projects.markFeatured}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleDuplicate}
                disabled={isPending}
                leftIcon={<Copy className="w-3.5 h-3.5" />}
                className="w-full justify-center"
              >
                {t.admin.projects.duplicateProject}
              </Button>

              <Link href={`/admin/projects/${project.id}/edit`} className="w-full">
                <Button variant="secondary" size="sm" leftIcon={<Edit2 className="w-3.5 h-3.5" />} className="w-full justify-center">
                  {t.admin.projects.openFullEditor}
                </Button>
              </Link>
            </div>
          </ExpandableCard>

          {/* Audit Metadata Card */}
          <ExpandableCard
            title={t.admin.projects.detailAuditMeta}
            description={t.admin.projects.detailAuditMetaDesc}
            icon={<Clock className="w-4 h-4 text-zinc-400" />}
            defaultExpanded={true}
          >
            <div className="space-y-2 text-zinc-600 dark:text-zinc-400 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.projects.dbId}
                </span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">
                  #{project.id}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.projects.dateCreated}:
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(project.createdAt).toLocaleDateString(
                    language === "id" ? "id-ID" : "en-US",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.projects.lastUpdated}:
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(project.updatedAt).toLocaleDateString(
                    language === "id" ? "id-ID" : "en-US",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-zinc-400" />
                  {t.admin.projects.priorityOrder}
                </span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  #{project.order}
                </span>
              </div>
            </div>
          </ExpandableCard>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title={t.admin.projects.deleteProjectModalTitle}
        description={t.admin.projects.deleteProjectModalDesc.replace("{title}", project.title)}
        confirmText={t.admin.projects.deleteProjectConfirmBtn}
        cancelText={t.admin.projects.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* Floating Action Button (FAB) for Edit Action & Scroll-to-Top */}
      <AdminFloatingActionButton
        href={`/admin/projects/${project.id}/edit`}
        label={t.admin.projects.editProject}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
      />
    </div>
  );
}
