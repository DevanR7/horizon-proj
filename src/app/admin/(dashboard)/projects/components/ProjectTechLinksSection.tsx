"use client";

import React from "react";
import { Globe, GitBranch, ExternalLink } from "lucide-react";
import { Input, ExpandableCard, Chip } from "@/components/ui";
import { TOOL_GROUPS } from "./ProjectFormTechTab";
import { useLanguage } from "@/context/LanguageContext";

interface ProjectTechLinksSectionProps {
  techStack: string;
  setTechStack: (val: string) => void;
  demoUrl: string;
  setDemoUrl: (val: string) => void;
  repoUrl: string;
  setRepoUrl: (val: string) => void;
  onAddTech: (tech: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProjectTechLinksSection({
  techStack,
  setTechStack,
  demoUrl,
  setDemoUrl,
  repoUrl,
  setRepoUrl,
  onAddTech,
  errors,
  clearError,
}: ProjectTechLinksSectionProps) {
  const { t, language } = useLanguage();

  const parsedTechs = techStack
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <ExpandableCard
      title={
        language === "id"
          ? "3. Stack Teknologi & Tautan Eksternal"
          : "3. Tech Stack & External Links"
      }
      description={
        language === "id"
          ? "Konfigurasi tools/framework, URL live deployment, dan repositori dokumen."
          : "Configure tools/frameworks, live deployment URLs, and repositories."
      }
      icon={<span className="w-2 h-2 rounded-full bg-emerald-500" />}
      badge={
        parsedTechs.length > 0 ? (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6]">
            {parsedTechs.length} tools
          </span>
        ) : undefined
      }
      defaultExpanded={true}
    >
      {/* Tech Stack Input */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {t.admin.projects.fieldTechStack} <span className="text-rose-500">*</span>
          </span>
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
                variant="primary"
                selected={true}
                onRemove={() => onAddTech(tech)}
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
                        variant="primary"
                        selected={isSelected}
                        prefix={isSelected ? "✓" : "+"}
                        onClick={() => onAddTech(item)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* External URLs (Demo & Repo) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-zinc-100 dark:border-white/5">
        {/* Demo URL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span>{t.admin.projects.fieldDemoUrl}</span>
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-zinc-500 hover:text-[#800020] dark:hover:text-[#ffb2b6] hover:underline flex items-center gap-0.5"
              >
                <span>{t.admin.projects.testLink}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </label>
          <Input
            id="project-form-demo-url"
            placeholder="https://myproject.com"
            value={demoUrl}
            onChange={(e) => {
              setDemoUrl(e.target.value);
              clearError("demoUrl");
            }}
            error={errors.demoUrl}
            leftIcon={<Globe className="w-4 h-4 text-emerald-500" />}
          />
        </div>

        {/* Repository URL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
            <span>{t.admin.projects.fieldRepoUrl}</span>
            {repoUrl && (
              <a
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-zinc-500 hover:text-[#800020] dark:hover:text-[#ffb2b6] hover:underline flex items-center gap-0.5"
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
            leftIcon={<GitBranch className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />}
          />
        </div>
      </div>
    </ExpandableCard>
  );
}

