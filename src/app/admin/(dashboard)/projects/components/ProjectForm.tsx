"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderKanban, ExternalLink } from "lucide-react";
import { toast } from "@/components/ui";
import { stripHtml } from "@/lib/utils";
import {
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { saveProjectAction } from "../actions";
import { useLanguage } from "@/context/LanguageContext";
import { ProjectIdentitySection } from "./ProjectIdentitySection";
import { ProjectNarrativeSection } from "./ProjectNarrativeSection";
import { ProjectTechLinksSection } from "./ProjectTechLinksSection";
import { ProjectPublishingSidebar } from "./ProjectPublishingSidebar";

export interface ProjectFormData {
  id?: number;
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
  images?: { imageUrl: string }[];
  createdAt?: Date;
  updatedAt?: Date;
}

interface ProjectFormProps {
  initialProject?: ProjectFormData | null;
  mode: "create" | "edit";
}

const projectValidationSchema: FormValidationSchema = {
  title: {
    required: true,
    label: "Judul Proyek",
    minLength: 3,
    elementId: "project-form-title",
  },
  shortDesc: {
    label: "Deskripsi Singkat",
    elementId: "project-form-short-desc",
    custom: (val) => {
      const plain = stripHtml(String(val || "")).trim();
      if (!plain) return "Deskripsi Singkat wajib diisi.";
      return plain.length < 10 ? "Deskripsi Singkat minimal terdiri dari 10 karakter." : null;
    },
  },
  demoUrl: {
    type: "url",
    label: "URL Live Demo",
    elementId: "project-form-demo-url",
  },
  repoUrl: {
    type: "url",
    label: "URL Repository / Case Study",
    elementId: "project-form-repo-url",
  },
};

export function ProjectForm({ initialProject, mode }: ProjectFormProps) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Controlled form states
  const [title, setTitle] = useState(initialProject?.title || "");
  const [slug, setSlug] = useState(initialProject?.slug || "");
  const [category, setCategory] = useState(initialProject?.category || "");
  const [metricHighlight, setMetricHighlight] = useState(
    initialProject?.metricHighlight || ""
  );
  const [shortDesc, setShortDesc] = useState(initialProject?.shortDesc || "");
  const [fullDesc, setFullDesc] = useState(initialProject?.fullDesc || "");
  const [techStack, setTechStack] = useState(initialProject?.techStack || "");
  const [demoUrl, setDemoUrl] = useState(initialProject?.demoUrl || "");
  const [repoUrl, setRepoUrl] = useState(initialProject?.repoUrl || "");
  const [videoUrl, setVideoUrl] = useState(initialProject?.videoUrl || "");
  const [showManualVideoUrl, setShowManualVideoUrl] = useState(
    Boolean(initialProject?.videoUrl && !initialProject.videoUrl.startsWith("/uploads/"))
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProject?.isFeatured || false
  );
  const [projectImageUrl, setProjectImageUrl] = useState(
    initialProject?.images?.[0]?.imageUrl || ""
  );
  const [showManualUrl, setShowManualUrl] = useState(false);

  // Modular Form Validation
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(projectValidationSchema, {
      showToastOnInvalid: true,
    });

  // Auto-generate slug from title
  const handleGenerateSlug = () => {
    if (!title.trim()) {
      toast.error(
        language === "id"
          ? "Isi judul proyek terlebih dahulu."
          : "Enter project title first."
      );
      return;
    }
    const generated = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generated);
    toast.success(
      language === "id"
        ? "Slug berhasil dibuat otomatis!"
        : "Slug generated automatically!"
    );
  };

  // Add or toggle tech stack tag
  const handleAddTech = (tech: string) => {
    const list = techStack
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (list.map((t) => t.toLowerCase()).includes(tech.toLowerCase())) {
      const updated = list
        .filter((t) => t.toLowerCase() !== tech.toLowerCase())
        .join(", ");
      setTechStack(updated);
    } else {
      const updated = list.length > 0 ? `${techStack}, ${tech}` : tech;
      setTechStack(updated);
    }
  };

  // Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      title,
      shortDesc,
      demoUrl,
      repoUrl,
    });
    if (!isValid) return;

    startTransition(async () => {
      const formData = new FormData();
      if (initialProject?.id) {
        formData.set("id", String(initialProject.id));
      }
      formData.set("title", title);
      formData.set("slug", slug);
      formData.set("category", category);
      formData.set("metricHighlight", metricHighlight);
      formData.set("shortDesc", shortDesc);
      formData.set("fullDesc", fullDesc);
      formData.set("techStack", techStack);
      formData.set("demoUrl", demoUrl);
      formData.set("repoUrl", repoUrl);
      formData.set("imageUrl", projectImageUrl);
      formData.set("videoUrl", videoUrl);
      if (isFeatured) {
        formData.set("isFeatured", "on");
      }

      const res = await saveProjectAction(formData);
      if (res.success) {
        toast.success(
          mode === "create"
            ? language === "id"
              ? `Proyek "${title}" berhasil dibuat!`
              : `Project "${title}" successfully created!`
            : language === "id"
            ? `Perubahan proyek "${title}" berhasil disimpan!`
            : `Changes to project "${title}" successfully saved!`
        );
        const targetId = res.id ?? initialProject?.id;
        if (targetId) {
          router.push(`/admin/projects/${targetId}`);
        } else {
          router.push("/admin/projects");
        }
        router.refresh();
      } else {
        toast.error(
          res.error ||
            (language === "id"
              ? "Gagal menyimpan proyek."
              : "Failed to save project.")
        );
      }
    });
  };

  return (
    <form
      id="project-form"
      onSubmit={handleSubmit}
      className="flex flex-col gap-8 pb-28 max-w-7xl mx-auto"
    >
      {/* 1. Header Toolbar */}
      <div className="flex flex-col gap-4">
        <AdminBackButton
          href="/admin/projects"
          label={t.admin.projects.backToList}
        />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-zinc-100 dark:bg-[#1f1f22] text-[#800020] dark:text-[#ffb2b6] border border-zinc-200 dark:border-[#27272a]">
                <FolderKanban className="w-6 h-6" />
              </span>
              <span>
                {mode === "create"
                  ? t.admin.projects.createTitle
                  : t.admin.projects.editTitle}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {mode === "create"
                ? t.admin.projects.createSubtitle
                : `${t.admin.projects.editSubtitle}: ${initialProject?.title}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/projects"
              target="_blank"
              className="px-3 py-1.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors flex items-center gap-1.5"
            >
              <span>{t.admin.projects.viewPublic}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Global Form Validation Error Alert */}
      <AdminFormAlert errors={errorList} onDismiss={clearAllErrors} />

      {/* 2. Main Form Grid Layout (8 Cols Left, 4 Cols Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* === LEFT COLUMN: Content Architecture (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Section 1: Identitas & Klasifikasi Proyek */}
          <ProjectIdentitySection
            title={title}
            setTitle={setTitle}
            slug={slug}
            setSlug={setSlug}
            category={category}
            setCategory={setCategory}
            metricHighlight={metricHighlight}
            setMetricHighlight={setMetricHighlight}
            onGenerateSlug={handleGenerateSlug}
            errors={errors}
            clearError={clearError}
          />

          {/* Section 2: Narasi Studi Kasus & Deskripsi Lengkap */}
          <ProjectNarrativeSection
            shortDesc={shortDesc}
            setShortDesc={setShortDesc}
            fullDesc={fullDesc}
            setFullDesc={setFullDesc}
            errors={errors}
            clearError={clearError}
          />

          {/* Section 3: Stack Teknologi & Tautan Eksternal */}
          <ProjectTechLinksSection
            techStack={techStack}
            setTechStack={setTechStack}
            demoUrl={demoUrl}
            setDemoUrl={setDemoUrl}
            repoUrl={repoUrl}
            setRepoUrl={setRepoUrl}
            onAddTech={handleAddTech}
            errors={errors}
            clearError={clearError}
          />
        </div>

        {/* === RIGHT COLUMN: Publishing & Media Sidebar (4 Cols) === */}
        <ProjectPublishingSidebar
          mode={mode}
          isFeatured={isFeatured}
          setIsFeatured={setIsFeatured}
          createdAt={initialProject?.createdAt}
          updatedAt={initialProject?.updatedAt}
          showManualUrl={showManualUrl}
          setShowManualUrl={setShowManualUrl}
          projectImageUrl={projectImageUrl}
          setProjectImageUrl={setProjectImageUrl}
          showManualVideoUrl={showManualVideoUrl}
          setShowManualVideoUrl={setShowManualVideoUrl}
          videoUrl={videoUrl}
          setVideoUrl={setVideoUrl}
          title={title}
          category={category}
          metricHighlight={metricHighlight}
          shortDesc={shortDesc}
          demoUrl={demoUrl}
          repoUrl={repoUrl}
        />
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="project-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? t.admin.projects.floatingCreateMessage
            : `${t.admin.projects.floatingEditMessage} ${title || t.admin.projects.previewTitleDefault}`
        }
        description={t.admin.projects.floatingShortcutHint}
        saveLabel={
          mode === "create"
            ? t.admin.projects.floatingCreateButton
            : t.admin.projects.floatingEditButton
        }
        cancelLabel={t.admin.projects.cancelBtn}
        onCancel={() => router.push("/admin/projects")}
      />
    </form>
  );
}
