"use client";

import React, { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  SelectOption,
  TechIcon,
  TECH_ICON_SELECT_OPTIONS,
  matchTechIcon,
  toast,
} from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { saveSkillAction } from "../actions";
import {
  SkillIdentityCard,
  TECH_SUGGESTIONS,
  CATEGORY_SUGGESTIONS,
} from "./SkillIdentityCard";
import { SkillProficiencyCard } from "./SkillProficiencyCard";
import { SkillPublishingSidebar } from "./SkillPublishingSidebar";

export { TECH_SUGGESTIONS, CATEGORY_SUGGESTIONS };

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

interface SkillPageFormValues {
  name: string;
  category: string;
  customImageUrl: string;
  iconMode: "brand" | "upload";
  proficiency: number;
}

export function SkillForm({ initialSkill, mode }: SkillFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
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
      alertTitle: "Formulir Keahlian Belum Lengkap",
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
      {/* 1. Header & Navigation Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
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
          <SkillIdentityCard
            name={name}
            setName={setName}
            category={category}
            setCategory={setCategory}
            order={order}
            setOrder={setOrder}
            selectedIcon={selectedIcon}
            setSelectedIcon={setSelectedIcon}
            customImageUrl={customImageUrl}
            setCustomImageUrl={setCustomImageUrl}
            iconMode={iconMode}
            setIconMode={setIconMode}
            errors={errors}
            clearError={clearError}
            handleSelectTech={handleSelectTech}
            iconOptions={iconOptions}
          />

          <SkillProficiencyCard
            proficiency={proficiency}
            setProficiency={setProficiency}
            description={description}
            setDescription={setDescription}
            name={name}
          />
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <SkillPublishingSidebar
          isFeatured={isFeatured}
          setIsFeatured={setIsFeatured}
          name={name}
          category={category}
          proficiency={proficiency}
          selectedIcon={selectedIcon}
          customImageUrl={customImageUrl}
          iconMode={iconMode}
          order={order}
          description={description}
        />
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
