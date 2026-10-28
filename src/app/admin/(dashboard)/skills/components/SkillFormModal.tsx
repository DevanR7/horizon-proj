"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Layers,
  Sparkles,
  Hash,
  ImageIcon,
  Check,
  Search,
} from "lucide-react";
import {
  Modal,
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
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";

interface SkillItem {
  id: number;
  name: string;
  category: string | null;
  iconName: string | null;
  imageUrl?: string | null;
  order: number;
}

interface SkillFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSkill: SkillItem | null;
  onSubmit: (formData: FormData) => void;
  isPending: boolean;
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

const TECH_SUGGESTIONS = [
  "NEXT.JS",
  "REACT",
  "TYPESCRIPT",
  "VUE.JS",
  "LARAVEL",
  "TAILWIND CSS",
  "POSTGRESQL",
  "MYSQL",
  "DOCKER",
  "REDIS",
  "GO",
  "PYTHON",
  "PRISMA",
];

const CATEGORY_SUGGESTIONS = [
  "Frontend",
  "Backend",
  "Fullstack",
  "Database & Storage",
  "DevOps & Cloud",
  "Architecture & Systems",
];

interface SkillModalFormValues {
  name: string;
  category: string;
  customImageUrl: string;
  iconMode: "brand" | "upload";
}

export function SkillFormModal({
  isOpen,
  onClose,
  editingSkill,
  onSubmit,
  isPending,
}: SkillFormModalProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [order, setOrder] = useState(0);
  const [selectedIcon, setSelectedIcon] = useState("Nextjs");
  const [customImageUrl, setCustomImageUrl] = useState<string>("");
  const [iconMode, setIconMode] = useState<"brand" | "upload">("brand");

  const skillValidationSchema = useMemo<FormValidationSchema<SkillModalFormValues>>(() => ({
    name: {
      label: sDict.fieldName || "Nama Skill / Teknologi",
      required: "Nama keahlian atau teknologi wajib diisi.",
      elementId: "skill-name-input",
    },
    category: {
      label: sDict.fieldCategory || "Kategori Skill",
      required: "Kategori keahlian wajib diisi.",
      elementId: "skill-category-input",
    },
    customImageUrl: {
      label: "Berkas Logo Custom",
      dependsOn: (vals) => vals.iconMode === "upload",
      required: "Berkas gambar logo wajib diunggah bila memilih mode upload custom.",
    },
  }), [sDict]);

  const { errors, errorList, validate, clearError, clearAllErrors } =
    useAdminFormValidation<SkillModalFormValues>(skillValidationSchema, {
      alertTitle: "Data Keahlian Belum Lengkap",
    });

  useEffect(() => {
    if (editingSkill) {
      setName(editingSkill.name || "");
      setCategory(editingSkill.category || "Frontend");
      setOrder(editingSkill.order ?? 0);
      setSelectedIcon(editingSkill.iconName || "Nextjs");
      setCustomImageUrl(editingSkill.imageUrl || "");
      setIconMode(editingSkill.imageUrl ? "upload" : "brand");
    } else {
      setName("");
      setCategory("Frontend");
      setOrder(0);
      setSelectedIcon("Nextjs");
      setCustomImageUrl("");
      setIconMode("brand");
    }
    clearAllErrors();
  }, [editingSkill, isOpen]);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({
      name,
      category,
      customImageUrl,
      iconMode,
    });
    if (!isValid) return;

    const formData = new FormData(e.currentTarget);
    formData.set("name", name.trim());
    formData.set("category", category.trim());
    formData.set("order", order.toString());
    formData.set("iconName", selectedIcon);
    formData.set("imageUrl", iconMode === "upload" ? customImageUrl : "");

    onSubmit(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <TechIcon
              name={iconMode === "brand" ? selectedIcon : undefined}
              imageUrl={iconMode === "upload" ? customImageUrl : undefined}
              className="w-5 h-5"
            />
          </div>
          <div>
            <span className="text-base font-bold text-zinc-900 dark:text-white">
              {editingSkill
                ? sDict.editTitle.replace("{name}", editingSkill.name)
                : sDict.createTitle}
            </span>
            <p className="text-xs text-zinc-400 font-normal mt-0.5">
              {sDict.homepageRibbonSub}
            </p>
          </div>
        </div>
      }
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="text-[11px] text-zinc-400 hidden sm:inline">
            {sDict.homepageRibbonNotice}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              {sDict.cancelBtn}
            </Button>
            <Button
              type="submit"
              form="skill-modal-form"
              variant="primary"
              size="sm"
              isLoading={isPending}
              leftIcon={<Check className="w-4 h-4" />}
            >
              {editingSkill ? sDict.floatingEditButton : sDict.floatingCreateButton}
            </Button>
          </div>
        </div>
      }
    >
      <form
        id="skill-modal-form"
        onSubmit={handleFormSubmit}
        noValidate
        className="flex flex-col gap-4 text-xs"
      >
        {editingSkill && <input type="hidden" name="id" value={editingSkill.id} />}

        {/* Modular Alert Banner for Incomplete Skill Fields */}
        <AdminFormAlert
          errors={errorList}
          onDismiss={clearAllErrors}
          compact
          title="Data Keahlian Belum Lengkap"
          description="Silakan periksa dan lengkapi kolom berikut sebelum menyimpan:"
        />

        {/* 1. Skill Name */}
        <div>
          <Input
            id="skill-name-input"
            label={sDict.fieldName}
            name="name"
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              clearError("name");
              const matched = matchTechIcon(val);
              if (matched) setSelectedIcon(matched);
            }}
            error={errors.name}
            leftIcon={<Layers className="w-4 h-4 text-purple-500" />}
            required
            placeholder={sDict.fieldNamePlaceholder}
            helperText={sDict.fieldNameSub}
          />
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="text-[10px] text-zinc-400">{sDict.quickTechSuggestions}</span>
            {TECH_SUGGESTIONS.slice(0, 7).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => {
                  setName(sug);
                  clearError("name");
                  const matched = matchTechIcon(sug);
                  if (matched) setSelectedIcon(matched);
                }}
                className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Category & Order */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Input
              id="skill-category-input"
              label={sDict.fieldCategory}
              name="category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                clearError("category");
              }}
              error={errors.category}
              required
              leftIcon={<Sparkles className="w-4 h-4 text-sky-500" />}
              placeholder={sDict.fieldCategoryPlaceholder}
              helperText={sDict.tabIdentityDesc}
            />
            <div className="flex flex-wrap items-center gap-1 mt-1.5">
              {CATEGORY_SUGGESTIONS.slice(0, 3).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    clearError("category");
                  }}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Input
              type="number"
              label={sDict.fieldOrder}
              name="order"
              value={order.toString()}
              onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
              leftIcon={<Hash className="w-4 h-4 text-amber-500" />}
              helperText={sDict.fieldOrderHelper}
            />
          </div>
        </div>

        {/* 3. Icon Choice: Official Brand SVG vs Custom Logo Upload */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-200 dark:border-[#27272a]/60">
            <span className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              {sDict.cardVisualAssetTitle}
            </span>

            {/* Mode Switcher Tabs */}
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
              <div>
                <label className="block text-zinc-600 dark:text-zinc-400 text-[11px] mb-1.5 font-medium">
                  {sDict.selectBrandIconLabel}
                </label>
                <CustomSelect
                  options={iconOptions}
                  value={selectedIcon}
                  onChange={setSelectedIcon}
                  searchable={true}
                  searchPlaceholder="Cari brand logo..."
                />
              </div>
            ) : (
              <div>
                <label className="block text-zinc-600 dark:text-zinc-400 text-[11px] mb-1.5 font-medium">
                  {sDict.uploadLogoLabel}
                </label>
                <Dropzone
                  uploadFolder="skills"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  maxSizeMB={5}
                  value={customImageUrl}
                  onChange={setCustomImageUrl}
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

        {/* 4. Live Running Ribbon Badge Preview */}
        <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider block">
              {sDict.homepageRibbonNotice}
            </span>
            <span className="text-[11px] text-zinc-400">
              {sDict.homepageRibbonSub}
            </span>
          </div>

          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs">
            <div className="w-5 h-5 flex items-center justify-center">
              <TechIcon
                name={iconMode === "brand" ? selectedIcon : undefined}
                imageUrl={iconMode === "upload" ? customImageUrl : undefined}
                className="w-4 h-4"
              />
            </div>
            <span className="font-bold text-xs text-zinc-900 dark:text-white uppercase tracking-wider font-geist">
              {name || "NAMA SKILL"}
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
