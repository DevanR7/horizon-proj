"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Layers,
  Sparkles,
  Hash,
  ArrowLeft,
  CheckCircle2,
  FolderTree,
  FileText,
  Star,
  Gauge,
  Sliders,
} from "lucide-react";
import {
  Button,
  Input,
  CustomSelect,
  SelectOption,
  TechIcon,
  TECH_ICON_SELECT_OPTIONS,
  matchTechIcon,
  Dropzone,
  TabSwitcher,
  TabPanel,
  ExpandableCard,
  RichTextEditor,
  Switch,
  Chip,
  toast,
} from "@/components/ui";
import { AdminFloatingBar, AdminBackButton, InlineAITranslateAssist, AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { saveSkillAction } from "../actions";

export interface SkillFormData {
  id?: number;
  name: string;
  category: string | null;
  iconName: string | null;
  imageUrl?: string | null;
  order: number;
  description?: string | null;
  isFeatured?: boolean;
  proficiency?: number | null;
}

interface SkillFormProps {
  initialSkill?: SkillFormData | null;
  mode: "create" | "edit";
}

const iconOptions: SelectOption[] = TECH_ICON_SELECT_OPTIONS.map((opt) => ({
  value: opt.value,
  label: opt.label,
  icon: (
    <div className="w-5 h-5 rounded-md bg-zinc-100 dark:bg-white/5 border border-zinc-200/80 dark:border-white/10 flex items-center justify-center p-0.5 shrink-0 shadow-xs">
      <TechIcon name={opt.value} className="w-3.5 h-3.5" />
    </div>
  ),
}));

export const TECH_SUGGESTIONS = [
  "NEXT.JS",
  "REACT",
  "TYPESCRIPT",
  "VUE.JS",
  "LARAVEL",
  "PHP",
  "PYTHON",
  "GO",
  "FLUTTER",
  "TAILWIND CSS",
  "POSTGRESQL",
  "MYSQL",
  "DOCKER",
  "REDIS",
  "MONGODB",
  "PRISMA",
];

export const CATEGORY_SUGGESTIONS = [
  "Frontend",
  "Backend",
  "Fullstack",
  "Database & Storage",
  "DevOps & Cloud",
  "Architecture & Systems",
];

interface SkillPageFormValues {
  name: string;
  category: string;
  customImageUrl: string;
  iconMode: "brand" | "upload";
  proficiency: number;
}

export function SkillForm({ initialSkill, mode }: SkillFormProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const sDict = t.admin.skills;
  const [isPending, startTransition] = useTransition();

  // Controlled form state
  const [name, setName] = useState(initialSkill?.name || "");
  const [category, setCategory] = useState(initialSkill?.category || "Frontend");
  const [order, setOrder] = useState(initialSkill?.order ?? 0);
  const [selectedIcon, setSelectedIcon] = useState(
    initialSkill?.iconName || "Nextjs"
  );
  const [customImageUrl, setCustomImageUrl] = useState<string>(
    initialSkill?.imageUrl || ""
  );
  const [iconMode, setIconMode] = useState<"brand" | "upload">(
    initialSkill?.imageUrl ? "upload" : "brand"
  );
  const [description, setDescription] = useState(
    initialSkill?.description || ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialSkill?.isFeatured ?? false
  );
  const [proficiency, setProficiency] = useState<number>(
    initialSkill?.proficiency ?? 85
  );

  const skillValidationSchema = useMemo<FormValidationSchema<SkillPageFormValues>>(() => ({
    name: {
      label: sDict.fieldName || "Nama Keahlian / Teknologi",
      required: sDict.valNameRequired || "Nama keahlian atau teknologi wajib diisi.",
      elementId: "skill-page-name-input",
    },
    category: {
      label: sDict.fieldCategory || "Kategori Keahlian",
      required: "Kategori keahlian wajib diisi.",
      elementId: "skill-page-category-input",
    },
    customImageUrl: {
      label: "Berkas Logo Custom",
      dependsOn: (vals) => vals.iconMode === "upload",
      required: "Berkas logo wajib diunggah bila memilih mode upload gambar.",
    },
    proficiency: {
      label: sDict.fieldProficiency || "Tingkat Penguasaan",
      min: [0, "Tingkat penguasaan minimal 0%."],
      max: [100, "Tingkat penguasaan maksimal 100%."],
    },
  }), [sDict]);

  const { errors, errorList, validate, clearError, clearAllErrors } =
    useAdminFormValidation<SkillPageFormValues>(skillValidationSchema, {
      alertTitle: "Data Keahlian Belum Lengkap",
    });

  const handleSelectTech = (sug: string) => {
    setName(sug);
    clearError("name");
    const matched = matchTechIcon(sug);
    if (matched) {
      setSelectedIcon(matched);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({
      name,
      category,
      customImageUrl,
      iconMode,
      proficiency,
    });
    if (!isValid) return;

    startTransition(async () => {
      const formData = new FormData();
      if (initialSkill?.id) {
        formData.set("id", initialSkill.id.toString());
      }
      formData.set("name", name.trim());
      formData.set("category", category.trim());
      formData.set("order", order.toString());
      formData.set("iconName", selectedIcon);
      formData.set("imageUrl", iconMode === "upload" ? customImageUrl : "");
      formData.set("description", description);
      formData.set("isFeatured", isFeatured ? "true" : "false");
      formData.set("proficiency", proficiency.toString());

      const res = await saveSkillAction(formData);
      if (res.success) {
        toast.success(
          mode === "create"
            ? sDict.toastCreated.replace("{name}", name)
            : sDict.toastUpdated.replace("{name}", name)
        );
        const targetId = res.id ?? initialSkill?.id;
        if (targetId) {
          router.push(`/admin/skills/${targetId}`);
        } else {
          router.push("/admin/skills");
        }
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastSaveFailed);
      }
    });
  };

  return (
    <form
      id="skill-form"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans"
    >
      {/* 1. Header & Navigation Breadcrumb (Clean without redundant top-right buttons) */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/skills"
            label={sDict.breadcrumbList}
            current={mode === "create" ? sDict.breadcrumbNew : sDict.breadcrumbEdit}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? sDict.createTitle
              : sDict.editTitle.replace("{name}", initialSkill?.name || name)}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? sDict.createSubtitle
              : sDict.editSubtitle.replace("{name}", name || "technology")}
          </p>
        </div>
      </div>

      {/* Modular Alert Banner for Incomplete Skill Fields */}
      <AdminFormAlert
        errors={errorList}
        onDismiss={clearAllErrors}
        title="Formulir Keahlian Belum Lengkap"
        description="Silakan periksa dan lengkapi kolom yang wajib diisi berikut sebelum menyimpan:"
      />

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Form Fields (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Identitas & Klasifikasi Teknologi (Expandable) */}
          <ExpandableCard
            title={sDict.tabIdentity}
            description={sDict.tabIdentityDesc}
            icon={<Layers className="w-4 h-4 text-purple-500" />}
            badge={
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
                {sDict.requiredBadge}
              </span>
            }
            defaultExpanded={true}
          >
            {/* Nama Teknologi */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>
                  {sDict.fieldName} <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {sDict.fieldNameSub}
                </span>
              </label>
              <Input
                id="skill-page-name-input"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  clearError("name");
                  const matched = matchTechIcon(val);
                  if (matched) {
                    setSelectedIcon(matched);
                  }
                }}
                error={errors.name}
                placeholder={sDict.fieldNamePlaceholder}
                leftIcon={<Layers className="w-4 h-4 text-purple-500" />}
                required
              />

              {/* Quick Suggestion Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
                  {sDict.quickTechSuggestions}
                </span>
                {TECH_SUGGESTIONS.map((sug) => (
                  <Chip
                    key={sug}
                    size="sm"
                    variant="purple"
                    selected={name.toUpperCase() === sug.toUpperCase()}
                    onClick={() => handleSelectTech(sug)}
                    label={sug}
                  />
                ))}
              </div>
            </div>

            {/* Kategori & Urutan Tampil */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-100 dark:border-white/5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {sDict.fieldCategory} <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="skill-page-category-input"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    clearError("category");
                  }}
                  error={errors.category}
                  required
                  placeholder={sDict.fieldCategoryPlaceholder}
                  leftIcon={<FolderTree className="w-4 h-4 text-sky-500" />}
                />

                {/* Category suggestions */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {CATEGORY_SUGGESTIONS.map((cat) => (
                    <Chip
                      key={cat}
                      size="xs"
                      variant="primary"
                      selected={category.toLowerCase() === cat.toLowerCase()}
                      onClick={() => setCategory(cat)}
                      label={cat}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {sDict.fieldOrder}
                </label>
                <Input
                  type="number"
                  value={order.toString()}
                  onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                  placeholder="0"
                  leftIcon={<Hash className="w-4 h-4 text-amber-500" />}
                  helperText={sDict.fieldOrderHelper}
                />
              </div>
            </div>

            {/* Tingkat Penguasaan / Proficiency Meter */}
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{sDict.fieldProficiency}</span>
                </label>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  {proficiency}%
                </span>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="5"
                  value={proficiency}
                  onChange={(e) => setProficiency(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600 cursor-pointer h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
                />
                <Input
                  type="number"
                  value={proficiency.toString()}
                  onChange={(e) => {
                    const val = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
                    setProficiency(val);
                  }}
                  className="w-20 text-center font-mono"
                />
              </div>

              {/* Progress bar visual indicator */}
              <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${proficiency}%` }}
                />
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Konfigurasi Ikon & Aset Visual (Expandable) */}
          <ExpandableCard
            title={sDict.tabVisual}
            description={sDict.tabVisualDesc}
            icon={<Sparkles className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
            className="relative z-20"
          >
            <div className="flex flex-col gap-3">
              {/* Mode Switcher Tabs */}
              <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80 dark:border-[#27272a]">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                  {sDict.iconSourceMethod}
                </span>
                <TabSwitcher<"brand" | "upload">
                  activeTab={iconMode}
                  onChange={setIconMode}
                  size="sm"
                  tabs={[
                    { id: "brand", label: sDict.iconTabBrand },
                    { id: "upload", label: sDict.iconTabUpload },
                  ]}
                />
              </div>

              <TabPanel tabKey={iconMode}>
                {iconMode === "brand" ? (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {sDict.selectBrandIconLabel}
                    </label>
                    <CustomSelect
                      options={iconOptions}
                      value={selectedIcon}
                      onChange={setSelectedIcon}
                      searchable={true}
                      searchPlaceholder="Cari brand logo (Next.js, Laravel, TypeScript...)"
                    />
                    <p className="text-[11px] text-zinc-400">
                      {sDict.brandIconNotice}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Dropzone
                      label={sDict.uploadLogoLabel}
                      uploadFolder="skills"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      maxSizeMB={5}
                      value={customImageUrl}
                      onChange={(url) => setCustomImageUrl(url || "")}
                      enableCropper={true}
                      cropShape="rect"
                      cropperTitle="Sesuaikan & Crop Logo Skill (1:1)"
                      outputSize={256}
                      aspectRatioPreview="square"
                      helperText={sDict.uploadLogoHelper}
                    />
                  </div>
                )}
              </TabPanel>
            </div>
          </ExpandableCard>

          {/* Card 3: Uraian Dokumentasi & Catatan Implementasi (Expandable + RichTextEditor) */}
          <ExpandableCard
            title={sDict.tabNotes}
            description={sDict.tabNotesDesc}
            icon={<FileText className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
            className="relative z-10"
          >
            <div className="flex flex-col gap-2">
              <RichTextEditor
                label={sDict.notesLabel}
                name="description"
                value={description}
                onChange={setDescription}
                placeholder={sDict.notesPlaceholder}
                minHeight={180}
                allowDragResize={true}
                allowExpand={true}
                expandTitle={sDict.notesExpandTitle.replace("{name}", name || "Technology")}
                headerAction={
                  <InlineAITranslateAssist
                    value={description}
                    onApply={setDescription}
                    fieldType="description"
                  />
                }
                helperText={sDict.notesHelper}
              />
            </div>
          </ExpandableCard>
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Sidebar Card 1: Status & Visibilitas Publik (Expandable + Switch) */}
          <ExpandableCard
            title={sDict.sidebarVisibilityTitle}
            description={sDict.sidebarVisibilityDesc}
            icon={<Star className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-3">
              <Switch
                checked={isFeatured}
                onChange={setIsFeatured}
                label={sDict.switchFeaturedLabel}
                description={sDict.switchFeaturedDesc}
                color="purple"
              />

              <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/5">
                <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">
                  {sDict.currentStatusLabel}
                </span>
                {isFeatured ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-geist">
                    <Star className="w-3 h-3 fill-current" />
                    {sDict.featuredBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-geist">
                    {sDict.standardBadge}
                  </span>
                )}
              </div>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 2: Live Ticker Ribbon Preview */}
          <ExpandableCard
            title={sDict.sidebarRibbonPreviewTitle}
            description={sDict.sidebarRibbonPreviewDesc}
            icon={<Sparkles className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            <div className="p-4 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/20 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-600 dark:text-purple-400 font-bold">
                  {sDict.homepageRibbonNotice}
                </span>
                {isFeatured && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
                    <Star className="w-2.5 h-2.5 fill-current" />
                    Featured
                  </span>
                )}
              </div>

              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-sm">
                <div className="w-7 h-7 flex items-center justify-center shrink-0">
                  <TechIcon
                    name={iconMode === "brand" ? selectedIcon : undefined}
                    imageUrl={iconMode === "upload" ? customImageUrl : undefined}
                    className="w-5 h-5"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-xs text-zinc-900 dark:text-white uppercase tracking-wider font-geist">
                    {name || "NAMA TEKNOLOGI"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-zinc-400 font-sans">
                      {category || sDict.categoryGeneral}
                    </span>
                    <span className="text-[9px] text-indigo-500 font-mono font-semibold">
                      • {proficiency}%
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {sDict.homepageRibbonSub}
              </p>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 3: Checklist Kelengkapan */}
          <ExpandableCard
            title={sDict.sidebarChecklistTitle}
            description={sDict.sidebarChecklistDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
              <li className="flex items-center gap-1.5">
                <span className={name ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {name ? "✓" : "○"}
                </span>
                <span>{sDict.checkNameFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={category ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {category ? "✓" : "○"}
                </span>
                <span>{sDict.checkCategoryFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={
                    iconMode === "brand" || customImageUrl
                      ? "text-emerald-500 font-bold"
                      : "text-zinc-400"
                  }
                >
                  {iconMode === "brand" || customImageUrl ? "✓" : "○"}
                </span>
                <span>{sDict.checkIconConfigured}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={
                    description && description.trim() !== "<p></p>" && description.trim() !== ""
                      ? "text-emerald-500 font-bold"
                      : "text-zinc-400"
                  }
                >
                  {description && description.trim() !== "<p></p>" && description.trim() !== ""
                    ? "✓"
                    : "○"}
                </span>
                <span>{sDict.checkNotesFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>{sDict.checkOrderRegistered.replace("{order}", String(order))}</span>
              </li>
            </ul>
          </ExpandableCard>
        </div>
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="skill-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? sDict.floatingCreateMessage
            : sDict.floatingEditMessage.replace("{name}", name || "Skill")
        }
        description={sDict.floatingShortcutHint}
        saveLabel={
          mode === "create" ? sDict.floatingCreateButton : sDict.floatingEditButton
        }
        onCancel={() => router.push("/admin/skills")}
      />
    </form>
  );
}

export default SkillForm;
