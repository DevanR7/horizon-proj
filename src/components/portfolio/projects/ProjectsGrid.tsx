"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import type { ProjectCardData, ProjectsGridProps } from "./types";
import { ProjectsFilterToolbar } from "./ProjectsFilterToolbar";
import { ProjectGridCard } from "./ProjectGridCard";
import { ProjectShowcaseCard } from "./ProjectShowcaseCard";
import dynamic from "next/dynamic";

const ProjectDetailModal = dynamic(
  () => import("./ProjectDetailModal").then((m) => m.ProjectDetailModal),
  { ssr: false }
);

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  const { t } = useLanguage();

  // Filter States
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("ALL");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "showcase">("grid");

  // Modal State
  const [activeProject, setActiveProject] = useState<ProjectCardData | null>(null);
  const [cachedProject, setCachedProject] = useState<ProjectCardData | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Extract all unique categories dynamically
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      const cat = p.category?.trim();
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [projects]);

  // Extract all unique technologies
  const allTechStacks = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      p.techStack.forEach((tech) => {
        const cleaned = tech.trim();
        if (cleaned) set.add(cleaned);
      });
    });
    return Array.from(set);
  }, [projects]);

  // Filtered Projects Logic
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // 1. Dynamic Category Tab Filter
      if (activeCategoryTab !== "ALL") {
        const matchesCategory =
          project.category.toLowerCase() === activeCategoryTab.toLowerCase();
        if (!matchesCategory) return false;
      }

      // 2. Tech Chip Filter
      if (selectedTech) {
        const hasTech = project.techStack.some(
          (t) => t.toLowerCase() === selectedTech.toLowerCase()
        );
        if (!hasTech) return false;
      }

      // 3. Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = project.title.toLowerCase().includes(q);
        const matchDesc = project.description.toLowerCase().includes(q);
        const matchCategory = project.category.toLowerCase().includes(q);
        const matchMetric = project.metric.toLowerCase().includes(q);
        const matchTech = project.techStack.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchCategory && !matchMetric && !matchTech) {
          return false;
        }
      }

      return true;
    });
  }, [projects, activeCategoryTab, selectedTech, searchQuery]);

  // Deep-link from URL hash on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "").trim();
    if (hash) {
      const matched = projects.find(
        (p) => p.slug === hash || p.id === hash || p.id === `db-${hash}`
      );
      if (matched) {
        setActiveProject(matched);
        setCachedProject(matched);
      }
    }
  }, [projects]);

  // Keyboard navigation for image carousel (Left/Right arrow)
  useEffect(() => {
    if (!activeProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        if (activeProject.images && activeProject.images.length > 1) {
          setActiveImageIdx((prev) =>
            prev === 0 ? (activeProject.images?.length || 1) - 1 : prev - 1
          );
        }
      } else if (e.key === "ArrowRight") {
        if (activeProject.images && activeProject.images.length > 1) {
          setActiveImageIdx((prev) =>
            prev === (activeProject.images?.length || 1) - 1 ? 0 : prev + 1
          );
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProject]);

  const handleOpenModal = (project: ProjectCardData) => {
    setActiveProject(project);
    setCachedProject(project);
    setActiveImageIdx(0);
    setCopiedLink(false);
    if (typeof window !== "undefined") {
      history.replaceState(null, "", `#${project.slug || project.id}`);
    }
  };

  const handleCloseModal = () => {
    setActiveProject(null);
    if (typeof window !== "undefined" && window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const handleCopyProjectLink = () => {
    const current = activeProject || cachedProject;
    if (typeof window !== "undefined" && current) {
      const url = `${window.location.origin}/projects#${current.slug || current.id}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const resetAllFilters = () => {
    setActiveCategoryTab("ALL");
    setSelectedTech(null);
    setSearchQuery("");
  };

  const getCategoryCount = (cat: string) => {
    return projects.filter((p) => p.category?.toLowerCase() === cat.toLowerCase()).length;
  };

  return (
    <div className="w-full">
      {/* 1. Show Off Filter Toolbar */}
      <ProjectsFilterToolbar
        projectsCount={projects.length}
        filteredCount={filteredProjects.length}
        allCategories={allCategories}
        activeCategoryTab={activeCategoryTab}
        setActiveCategoryTab={setActiveCategoryTab}
        getCategoryCount={getCategoryCount}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        viewMode={viewMode}
        setViewMode={setViewMode}
        allTechStacks={allTechStacks}
        selectedTech={selectedTech}
        setSelectedTech={setSelectedTech}
      />

      {/* 2. Projects Exhibition Area */}
      <AnimatePresence mode="wait">
        {filteredProjects.length === 0 ? (
          /* Empty State */
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="py-20 text-center rounded-3xl bg-white/60 dark:bg-[#1C1917]/50 border border-stone-200/80 dark:border-[#2E2A27] backdrop-blur-md"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#C29B72]/10 text-[#8f663c] dark:text-[#e9bf93] flex items-center justify-center mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-geist text-lg font-bold text-[#1e1b19] dark:text-[#F5F2EB] mb-2">
              <Trans>{t.casesPage.noResultsTitle}</Trans>
            </h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 font-light max-w-md mx-auto mb-6">
              <Trans>{t.casesPage.noResultsDesc}</Trans>
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-5 py-2.5 rounded-xl bg-[#C29B72] text-[#141211] text-xs font-semibold hover:bg-[#d4ad84] shadow-md shadow-[#C29B72]/20 transition-all cursor-pointer"
            >
              <Trans>{t.casesPage.resetFilter}</Trans>
            </button>
          </motion.div>
        ) : viewMode === "grid" ? (
          /* Grid View (Show Off Cards) */
          <motion.div
            key="grid-container"
            layout="position"
            className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout="position"
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.92,
                    y: 12,
                    transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
                  }}
                  transition={{
                    duration: 0.32,
                    ease: [0.22, 1, 0.36, 1],
                    layout: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  }}
                  className="h-full"
                >
                  <ProjectGridCard
                    project={project}
                    selectedTech={selectedTech}
                    onOpenModal={handleOpenModal}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* Panoramic Showcase View (Full-Width Showcase Cards) */
          <motion.div
            key="showcase-container"
            layout="position"
            className="relative space-y-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout="position"
                  initial={{ opacity: 0, scale: 0.96, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.94,
                    y: 12,
                    transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
                  }}
                  transition={{
                    duration: 0.32,
                    ease: [0.22, 1, 0.36, 1],
                    layout: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  }}
                  className="w-full"
                >
                  <ProjectShowcaseCard
                    project={project}
                    selectedTech={selectedTech}
                    onOpenModal={handleOpenModal}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Project Detail Modal (Lazy-Loaded) */}
      {Boolean(activeProject || cachedProject) && (
      <ProjectDetailModal
        project={activeProject || cachedProject}
        isOpen={Boolean(activeProject)}
        onClose={handleCloseModal}
        activeImageIdx={activeImageIdx}
        setActiveImageIdx={setActiveImageIdx}
        copiedLink={copiedLink}
        onCopyLink={handleCopyProjectLink}
      />
      )}
    </div>
  );
}
