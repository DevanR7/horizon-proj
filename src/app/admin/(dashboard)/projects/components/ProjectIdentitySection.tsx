"use client";

import React from "react";
import { FolderKanban, Wand2, Globe, TrendingUp } from "lucide-react";
import { Input, Button, ExpandableCard, Chip } from "@/components/ui";
import { CATEGORY_GROUPS, METRIC_GROUPS } from "./ProjectFormBasicTab";
import { useLanguage } from "@/context/LanguageContext";

interface ProjectIdentitySectionProps {
  title: string;
  setTitle: (val: string) => void;
  slug: string;
  setSlug: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  metricHighlight: string;
  setMetricHighlight: (val: string) => void;
  onGenerateSlug: () => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProjectIdentitySection({
  title,
  setTitle,
  slug,
  setSlug,
  category,
  setCategory,
  metricHighlight,
  setMetricHighlight,
  onGenerateSlug,
  errors,
  clearError,
}: ProjectIdentitySectionProps) {
  const { t, language } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.projects.tabIdentity}
      description={t.admin.projects.tabIdentityDesc}
      icon={<FolderKanban className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
      defaultExpanded={true}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Judul Proyek */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {t.admin.projects.fieldTitle} <span className="text-rose-500">*</span>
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
          />
        </div>

        {/* Slug URL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span>
              {t.admin.projects.fieldSlug} <span className="text-rose-500">*</span>
            </span>
            <span className="text-[10px] text-zinc-400 font-normal">
              {language === "id" ? "URL unik SEO" : "Unique SEO slug"}
            </span>
          </label>
          <div className="flex gap-2">
            <Input
              placeholder={t.admin.projects.fieldSlugPlaceholder}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="flex-1"
              required
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onGenerateSlug}
              title={t.admin.projects.generateSlug}
              leftIcon={<Wand2 className="w-3.5 h-3.5" />}
            >
              Auto
            </Button>
          </div>
        </div>
      </div>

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
                    variant="primary"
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
            leftIcon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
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
  );
}
