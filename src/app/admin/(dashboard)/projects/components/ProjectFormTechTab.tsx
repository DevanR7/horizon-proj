"use client";

import React from "react";
import { Code, Globe, ExternalLink, Plus } from "lucide-react";
import { Input, GithubIcon } from "@/components/ui";

export const TOOL_GROUPS = [
  {
    category: "Web & Frameworks",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "Vue.js",
      "Laravel",
      "Inertia.js",
      "Tailwind CSS",
      "PostgreSQL",
      "Docker",
      "Node.js",
      "Prisma",
    ],
  },
  {
    category: "Marketing & Growth",
    items: [
      "Meta Ads",
      "Google Analytics",
      "SEO / SEM",
      "TikTok Ads",
      "HubSpot / CRM",
      "Looker Studio",
      "Google Tag Manager",
      "Copywriting",
    ],
  },
  {
    category: "Design & Creative",
    items: [
      "Figma",
      "Adobe Photoshop",
      "Premiere Pro",
      "CapCut",
      "Canva",
      "UI/UX Design",
    ],
  },
  {
    category: "Sistem & Workflow",
    items: [
      "Notion",
      "ERP / Odoo",
      "BPMN Flowchart",
      "SQL Analysis",
      "Zapier / Automation",
    ],
  },
];

export const TECH_SUGGESTIONS = TOOL_GROUPS.flatMap((g) => g.items);

interface ProjectFormTechTabProps {
  techStack: string;
  setTechStack: (val: string) => void;
  demoUrl: string;
  setDemoUrl: (val: string) => void;
  repoUrl: string;
  setRepoUrl: (val: string) => void;
  onAddTech: (tech: string) => void;
  errors?: Record<string, string>;
  clearError?: (field: string) => void;
}

export function ProjectFormTechTab({
  techStack,
  setTechStack,
  demoUrl,
  setDemoUrl,
  repoUrl,
  setRepoUrl,
  onAddTech,
  errors,
  clearError,
}: ProjectFormTechTabProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Tech Stack */}
      <div>
        <Input
          label="Tools &amp; Tech Stack (Pisahkan dengan koma)"
          name="techStack"
          value={techStack}
          onChange={(e) => setTechStack(e.target.value)}
          leftIcon={<Code className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
          placeholder="Next.js, Meta Ads, Figma, Google Analytics, PostgreSQL"
          helperText="Ketik nama teknologi, platform ads, atau software desain dipisahkan dengan koma atau klik rekomendasi di bawah."
        />

        <div className="mt-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 flex flex-col gap-2.5">
          <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 block uppercase tracking-wider">
            Klik untuk menambahkan Tools / Stack:
          </span>

          <div className="flex flex-col gap-2">
            {TOOL_GROUPS.map((grp) => (
              <div key={grp.category} className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                <span className="text-[10px] font-semibold text-[#800020] dark:text-[#ffb2b6] w-32 shrink-0">
                  {grp.category}:
                </span>
                <div className="flex flex-wrap gap-1">
                  {grp.items.map((tech) => (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => onAddTech(tech)}
                      className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white hover:bg-[#800020]/10 text-zinc-700 hover:text-[#800020] dark:bg-zinc-800 dark:hover:bg-[#800020]/20 dark:text-zinc-300 dark:hover:text-[#ffb2b6] border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      {tech}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Demo URL & Repo URL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div>
          <Input
            id="proj-modal-demo-url"
            type="url"
            label="URL Publikasi / Live Demo / Landing Page"
            name="demoUrl"
            value={demoUrl}
            onChange={(e) => {
              setDemoUrl(e.target.value);
              clearError?.("demoUrl");
            }}
            error={errors?.demoUrl}
            leftIcon={<Globe className="w-4 h-4 text-emerald-500" />}
            placeholder="https://example.com/project atau tautan publik"
            helperText="Tautan langsung ke website, landing page kampanye, atau media publik."
          />
          {demoUrl && (
            <div className="mt-1">
              <a
                href={demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                Uji Buka Tautan Publikasi
              </a>
            </div>
          )}
        </div>

        <div>
          <Input
            id="proj-modal-repo-url"
            type="url"
            label="URL Repository / Dokumentasi / Case Study Deck"
            name="repoUrl"
            value={repoUrl}
            onChange={(e) => {
              setRepoUrl(e.target.value);
              clearError?.("repoUrl");
            }}
            error={errors?.repoUrl}
            leftIcon={<GithubIcon className="w-4 h-4 text-zinc-400" />}
            placeholder="https://github.com/... atau link Drive/Notion/Deck"
            helperText="Tautan ke repositori GitHub, dokumen analisa, atau presentasi kampanye (opsional)."
          />
          {repoUrl && (
            <div className="mt-1">
              <a
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400 hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                Uji Buka Dokumen / Repo
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
