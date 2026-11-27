"use client";

import React from "react";
import {
  Layers,
  FolderTree,
  Hash,
  ImageIcon,
} from "lucide-react";
import {
  Input,
  CustomSelect,
  SelectOption,
  TechIcon,
  Dropzone,
  TabSwitcher,
  TabPanel,
  ExpandableCard,
  Chip,
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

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

interface SkillIdentityCardProps {
  name: string;
  setName: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  order: number;
  setOrder: (val: number) => void;
  selectedIcon: string;
  setSelectedIcon: (val: string) => void;
  customImageUrl: string;
  setCustomImageUrl: (val: string) => void;
  iconMode: "brand" | "upload";
  setIconMode: (val: "brand" | "upload") => void;
  errors: Record<string, string>;
  clearError: (field: any) => void;
  handleSelectTech: (sug: string) => void;
  iconOptions: SelectOption[];
}

export function SkillIdentityCard({
  name,
  setName,
  category,
  setCategory,
  order,
  setOrder,
  selectedIcon,
  setSelectedIcon,
  customImageUrl,
  setCustomImageUrl,
  iconMode,
  setIconMode,
  errors,
  clearError,
  handleSelectTech,
  iconOptions,
}: SkillIdentityCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;

  return (
    <>
      {/* Card 1: Identitas & Klasifikasi Teknologi (Expandable) */}
      <ExpandableCard
        title={sDict.tabIdentity}
        description={sDict.tabIdentityDesc}
        icon={<Layers className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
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
              setName(e.target.value);
              clearError("name");
            }}
            error={errors.name}
            placeholder={sDict.fieldNamePlaceholder}
            leftIcon={<Layers className="w-4 h-4 text-zinc-400" />}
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
                variant="primary"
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
      </ExpandableCard>

      {/* Card 2: Konfigurasi Ikon & Aset Visual (Expandable) */}
      <ExpandableCard
        title={sDict.tabVisual}
        description={sDict.tabVisualDesc}
        icon={<ImageIcon className="w-4 h-4 text-amber-500" />}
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
    </>
  );
}

