"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FolderKanban,
  ArrowLeft,
  Wand2,
  Globe,
  GitBranch,
  Star,
  ExternalLink,
  ImageIcon,
  Upload,
  Sparkles,
  Info,
  CheckCircle2,
  Eye,
  Film,
  Video,
  Play,
  Trash2,
} from "lucide-react";
import {
  Button,
  Input,
  Textarea,
  Dropzone,
  TabSwitcher,
  RichTextEditor,
  ExpandableCard,
  Switch,
  Chip,
  toast,
} from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  InlineAITranslateAssist,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import {
  CATEGORY_GROUPS,
  METRIC_GROUPS,
} from "./ProjectFormBasicTab";
import { TOOL_GROUPS } from "./ProjectFormTechTab";
import { saveProjectAction } from "../actions";
import { useLanguage, Trans } from "@/context/LanguageContext";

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
    required: true,
    label: "Deskripsi Singkat",
    minLength: 10,
    elementId: "project-form-short-desc",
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
      toast.error(language === "id" ? "Isi judul proyek terlebih dahulu." : "Enter project title first.");
      return;
    }
    const generated = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generated);
    toast.success(language === "id" ? "Slug berhasil dibuat otomatis!" : "Slug generated automatically!");
  };

  // Add tech stack tag
  const handleAddTech = (tech: string) => {
    const list = techStack
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (list.map((t) => t.toLowerCase()).includes(tech.toLowerCase())) {
      // Remove if already exists
      const updated = list
        .filter((t) => t.toLowerCase() !== tech.toLowerCase())
        .join(", ");
      setTechStack(updated);
    } else {
      // Add
      const updated = list.length > 0 ? `${techStack}, ${tech}` : tech;
      setTechStack(updated);
    }
  };

  const parsedTechs = techStack
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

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
            ? (language === "id" ? `Proyek "${title}" berhasil dibuat!` : `Project "${title}" successfully created!`)
            : (language === "id" ? `Perubahan proyek "${title}" berhasil disimpan!` : `Changes to project "${title}" successfully saved!`)
        );
        const targetId = res.id ?? initialProject?.id;
        if (targetId) {
          router.push(`/admin/projects/${targetId}`);
        } else {
          router.push("/admin/projects");
        }
        router.refresh();
      } else {
        toast.error(res.error || (language === "id" ? "Gagal menyimpan proyek." : "Failed to save project."));
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate id="project-form" className="flex flex-col gap-6 max-w-7xl mx-auto pb-16">
      {/* Modular Alert Banner for Incomplete Project Form */}
      <AdminFormAlert
        errors={errorList}
        onDismiss={clearAllErrors}
        title={language === "id" ? "Data Proyek Belum Lengkap" : "Incomplete Project Details"}
        description={
          language === "id"
            ? "Periksa dan lengkapi kolom-kolom berikut sebelum menyimpan proyek:"
            : "Please review and complete the following fields before saving the project:"
        }
      />

      {/* 1. Header & Navigation Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/projects"
            label={t.admin.projects.backToList}
            current={mode === "create" ? t.admin.projects.breadcrumbNew : t.admin.projects.breadcrumbEdit}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? t.admin.projects.createTitle
              : `${t.admin.projects.editTitle}: ${initialProject?.title || title}`}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? t.admin.projects.createSubtitle
              : `${t.admin.projects.editSubtitle} /${slug || "proyek"}.`}
          </p>
        </div>

        {/* Quick Top Actions */}
        {mode === "edit" && initialProject?.id && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
            <Link href={`/admin/projects/${initialProject.id}`}>
              <Button type="button" variant="secondary" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
                {t.admin.projects.viewDetail}
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Primary Workspace (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Informasi Utama & Identitas (Expandable) */}
          <ExpandableCard
            title={t.admin.projects.tabIdentity}
            description={t.admin.projects.tabIdentityDesc}
            icon={<FolderKanban className="w-4 h-4 text-purple-500" />}
            badge={
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
                {t.admin.projects.requiredBadge}
              </span>
            }
            defaultExpanded={true}
          >
            {/* Judul Proyek */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>{t.admin.projects.fieldTitle} <span className="text-rose-500">*</span></span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {title.length}/80 {t.admin.projects.charCount}
                </span>
              </label>
              <Input
                id="project-form-title"
                placeholder={t.admin.projects.fieldTitlePlaceholder}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError("title");
                }}
                error={errors.title}
                required
                leftIcon={<FolderKanban className="w-4 h-4 text-purple-500" />}
              />
            </div>

            {/* Slug URL */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.admin.projects.fieldSlug} <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSlug}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{t.admin.projects.generateSlug}</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 text-xs text-zinc-500 font-mono select-none">
                  /projects/
                </div>
                <div className="flex-1">
                  <Input
                    placeholder={t.admin.projects.fieldSlugPlaceholder}
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    required
                  />
                </div>
              </div>
              <p className="text-[11px] text-zinc-400">
                {language === "id"
                  ? "URL publik unik untuk studi kasus proyek ini."
                  : "Unique public URL for this project's case study."}
              </p>
            </div>

            {/* Kategori & Metric Highlight (Grid 2 Kolom) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Kategori */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.admin.projects.fieldCategory}
                </label>
                <Input
                  placeholder={t.admin.projects.fieldCategoryPlaceholder}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  leftIcon={<Globe className="w-4 h-4 text-blue-500" />}
                />

                {/* Suggestions pill */}
                <div className="flex flex-col gap-1 mt-1">
                  <span className="text-[10px] text-zinc-400 font-medium">
                    {language === "id" ? "Saran Kategori Cepat:" : "Quick Category Suggestions:"}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {CATEGORY_GROUPS.flatMap((g) => g.items)
                      .slice(0, 5)
                      .map((cat) => (
                        <Chip
                          key={cat}
                          label={cat}
                          size="xs"
                          variant="purple"
                          selected={category.toUpperCase() === cat.toUpperCase()}
                          onClick={() => setCategory(cat)}
                        />
                      ))}
                  </div>
                </div>
              </div>

              {/* Metric Highlight */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.admin.projects.fieldMetric}
                </label>
                <Input
                  placeholder={t.admin.projects.fieldMetricPlaceholder}
                  value={metricHighlight}
                  onChange={(e) => setMetricHighlight(e.target.value)}
                  leftIcon={<Sparkles className="w-4 h-4 text-emerald-500" />}
                />

                {/* Suggestions pill */}
                <div className="flex flex-col gap-1 mt-1">
                  <span className="text-[10px] text-zinc-400 font-medium">
                    {language === "id" ? "Saran Metrik Cepat:" : "Quick Metric Suggestions:"}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {METRIC_GROUPS.flatMap((g) => g.items)
                      .slice(0, 5)
                      .map((met) => (
                        <Chip
                          key={met}
                          label={met}
                          size="xs"
                          variant="emerald"
                          selected={metricHighlight === met}
                          onClick={() => setMetricHighlight(met)}
                        />
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Narasi Studi Kasus & Deskripsi Lengkap (Expandable) */}
          <ExpandableCard
            title={t.admin.projects.tabArch}
            description={t.admin.projects.tabArchDesc}
            icon={<Sparkles className="w-4 h-4 text-blue-500" />}
            defaultExpanded={true}
          >
            {/* Deskripsi Singkat */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <span>{t.admin.projects.fieldShortDesc} <span className="text-rose-500">*</span></span>
                  <span className="text-[11px] font-normal text-zinc-400">
                    ({shortDesc.length}/240 {t.admin.projects.charCount})
                  </span>
                </label>
                <InlineAITranslateAssist
                  value={shortDesc}
                  onApply={setShortDesc}
                  fieldType="subheading"
                />
              </div>
              <Textarea
                id="project-form-short-desc"
                rows={3}
                placeholder={t.admin.projects.fieldShortDescPlaceholder}
                value={shortDesc}
                onChange={(e) => {
                  setShortDesc(e.target.value);
                  clearError("shortDesc");
                }}
                error={errors.shortDesc}
                required
                allowDragResize={true}
              />
              <p className="text-[11px] text-zinc-400">
                {language === "id"
                  ? "Teks ini langsung muncul pada kartu portofolio dan meta preview SEO."
                  : "This text appears directly on portfolio cards and SEO preview meta."}
              </p>
            </div>

            {/* Deskripsi Lengkap / Studi Kasus */}
            <div className="flex flex-col gap-2">
              <RichTextEditor
                label={t.admin.projects.fieldFullDesc}
                placeholder={
                  language === "id"
                    ? "Uraikan studi kasus mendalam: Latar Belakang & Masalah Bisnis, Solusi Rekayasa & Arsitektur, Tantangan Teknis, dan Dampak Bisnis Terukur..."
                    : "Elaborate the in-depth case study: Background & Business Problem, Architecture & Engineering Solution, Technical Challenges, and Measurable Business Impact..."
                }
                value={fullDesc}
                onChange={setFullDesc}
                minHeight={220}
                allowExpand={true}
                expandLabel={language === "id" ? "Expand Layar Penuh" : "Expand Fullscreen"}
                expandTitle={`${t.admin.projects.caseStudyTab}: ${title || (language === "id" ? "Proyek Baru" : "New Project")}`}
                headerAction={
                  <InlineAITranslateAssist
                    value={fullDesc}
                    onApply={setFullDesc}
                    fieldType="description"
                  />
                }
                helperText={
                  language === "id"
                    ? "Format teks dengan fitur bullet, numbering, perataan (kiri, tengah, kanan, justify), dan mode layar penuh (expand)."
                    : "Format rich text with bullets, numbering, alignment, and full-screen expansion mode."
                }
              />
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/15 flex items-start gap-2 text-zinc-600 dark:text-zinc-400 text-xs">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Tip:</strong>{" "}
                  {language === "id"
                    ? "Jelaskan metrik nyata (misal: penghematan waktu, peningkatan konversi, reliabilitas sistem) agar pengunjung memahami kontribusi spesifik Anda."
                    : "Detail measurable outcomes (e.g. time saved, conversion lift, system reliability) so visitors appreciate your specific impact."}
                </span>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 3: Teknologi & Tautan Eksternal (Expandable) */}
          <ExpandableCard
            title={language === "id" ? "3. Stack Teknologi & Tautan Eksternal" : "3. Tech Stack & External Links"}
            description={language === "id" ? "Konfigurasi tools/framework, URL live deployment, dan repositori dokumen." : "Configure tools/frameworks, live deployment URLs, and repositories."}
            icon={<span className="w-2 h-2 rounded-full bg-emerald-500" />}
            badge={
              parsedTechs.length > 0 ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-300">
                  {parsedTechs.length} tools
                </span>
              ) : undefined
            }
            defaultExpanded={true}
          >

            {/* Tech Stack Input */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>{t.admin.projects.fieldTechStack} <span className="text-rose-500">*</span></span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {t.admin.projects.fieldTechStackHint}
                </span>
              </label>
              <Input
                placeholder="Next.js, TypeScript, PostgreSQL, Tailwind CSS, Docker..."
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                required
              />

              {/* Active Badges Preview */}
              {parsedTechs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedTechs.map((tech, idx) => (
                    <Chip
                      key={idx}
                      label={tech}
                      size="sm"
                      variant="purple"
                      selected={true}
                      onRemove={() => handleAddTech(tech)}
                    />
                  ))}
                </div>
              )}

              {/* Suggestion Groups */}
              <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-zinc-100 dark:border-white/5">
                <span className="text-[11px] text-zinc-400 font-medium">
                  {t.admin.projects.techStackSuggestions}
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {TOOL_GROUPS.map((grp) => (
                    <div key={grp.category} className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                        {grp.category}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {grp.items.map((item) => {
                          const isSelected = parsedTechs
                            .map((t) => t.toLowerCase())
                            .includes(item.toLowerCase());
                          return (
                            <Chip
                              key={item}
                              label={item}
                              size="xs"
                              variant="purple"
                              selected={isSelected}
                              prefix={isSelected ? "✓" : "+"}
                              onClick={() => handleAddTech(item)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* External Links: Demo & Repo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                  <span>{t.admin.projects.fieldDemoUrl}</span>
                  {demoUrl && (
                    <a
                      href={demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-emerald-500 hover:underline flex items-center gap-0.5"
                    >
                      <span>{t.admin.projects.testLink}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </label>
                <Input
                  id="project-form-demo-url"
                  placeholder="https://app.horizon.example.com"
                  value={demoUrl}
                  onChange={(e) => {
                    setDemoUrl(e.target.value);
                    clearError("demoUrl");
                  }}
                  error={errors.demoUrl}
                  leftIcon={<Globe className="w-4 h-4 text-emerald-500" />}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                  <span>{t.admin.projects.fieldRepoUrl}</span>
                  {repoUrl && (
                    <a
                      href={repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-purple-500 hover:underline flex items-center gap-0.5"
                    >
                      <span>{t.admin.projects.testLink}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </label>
                <Input
                  id="project-form-repo-url"
                  placeholder="https://github.com/DevanR7/..."
                  value={repoUrl}
                  onChange={(e) => {
                    setRepoUrl(e.target.value);
                    clearError("repoUrl");
                  }}
                  error={errors.repoUrl}
                  leftIcon={<GitBranch className="w-4 h-4 text-purple-500" />}
                />
              </div>
            </div>
          </ExpandableCard>
        </div>

        {/* === RIGHT COLUMN: Publishing & Media Sidebar (4 Cols) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Sidebar Card 1: Penerbitan & Status */}
          <ExpandableCard
            title={t.admin.projects.sidebarStatusTitle}
            description={t.admin.projects.sidebarStatusDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-purple-500" />}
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
            {mode === "edit" && initialProject?.createdAt && (
              <div className="pt-2 border-t border-zinc-100 dark:border-white/5 text-[10px] text-zinc-400 flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>{t.admin.projects.dateCreated}:</span>
                  <span className="font-mono text-zinc-600 dark:text-zinc-300">
                    {new Date(initialProject.createdAt).toLocaleDateString(
                      language === "id" ? "id-ID" : "en-US",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>
                {initialProject.updatedAt && (
                  <div className="flex justify-between">
                    <span>{t.admin.projects.lastUpdated}:</span>
                    <span className="font-mono text-zinc-600 dark:text-zinc-300">
                      {new Date(initialProject.updatedAt).toLocaleDateString(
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
            icon={<ImageIcon className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
            headerActions={
              <TabSwitcher<"upload" | "url">
                tabs={[
                  { id: "upload", label: t.admin.projects.tabUpload, icon: <Upload className="w-3 h-3" /> },
                  { id: "url", label: t.admin.projects.tabUrl, icon: <Globe className="w-3 h-3" /> },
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
                  leftIcon={<ImageIcon className="w-4 h-4 text-indigo-500" />}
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
                  helperText={language === "id" ? "Tarik & lepas screenshot proyek (16:9). Mendukung crop Full HD (1920×1080) atau opsi 'Gunakan Foto Asli' tanpa kompresi kanvas." : "Upload 16:9 screenshot. Supports Full HD crop (1920x1080) or 'Use Original' without canvas compression."}
                />
              )}
            </div>

            {/* Interactive Live Card Preview */}
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-purple-500" />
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
                      <FolderKanban className="w-8 h-8 opacity-40 text-purple-400" />
                      <span className="text-[10px] font-mono">{t.admin.projects.noCoverAssigned}</span>
                    </div>
                  )}

                  {/* Badges Overlays */}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold uppercase bg-black/75 backdrop-blur-md text-white border border-white/10">
                      {category || (language === "id" ? "KATEGORI" : "CATEGORY")}
                    </span>
                    {videoUrl && (
                      <span className="px-2 py-0.5 rounded text-[9px] font-geist font-semibold bg-purple-500/80 backdrop-blur-md text-white border border-purple-400/30 flex items-center gap-1">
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
                    {shortDesc || t.admin.projects.previewDescDefault}
                  </p>
                </div>
              </div>
            </div>
          </ExpandableCard>

          {/* Sidebar Card: Video Demo Proyek */}
          <ExpandableCard
            title={language === "id" ? "Video Demo Proyek (Opsional)" : "Project Demo Video (Optional)"}
            description={language === "id" ? "Unggah rekaman MP4/WebM atau cantumkan tautan YouTube/Loom." : "Upload MP4/WebM recording or provide YouTube/Loom link."}
            icon={<Film className="w-4 h-4 text-purple-400" />}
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
                  leftIcon={<Video className="w-4 h-4 text-purple-400" />}
                  helperText={language === "id" ? "Mendukung tautan YouTube, Loom, Vimeo, atau MP4 direct streaming." : "Supports YouTube, Loom, Vimeo, or direct MP4 streams."}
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
                  helperText={language === "id" ? "Unggah file video MP4 atau WebM (Maksimal 100 MB). Cover statis di atas akan menjadi poster video." : "Upload MP4 or WebM video (Max 100 MB). Static cover above acts as poster."}
                />
              )}

              {videoUrl && (
                <div className="p-2.5 rounded-xl bg-black/40 border border-zinc-200 dark:border-zinc-800 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-zinc-300 flex items-center gap-1">
                      <Play className="w-3 h-3 text-purple-400" />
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

          {/* Sidebar Card 3: Quality Checklist */}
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
        saveLabel={mode === "create" ? t.admin.projects.floatingCreateButton : t.admin.projects.floatingEditButton}
        cancelLabel={t.admin.projects.cancelBtn}
        onCancel={() => router.push("/admin/projects")}
      />
    </form>
  );
}
