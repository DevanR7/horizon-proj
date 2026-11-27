"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import type { ProjectCardData, ProjectsGridProps, ProjectViewMode } from "./types";
import { ProjectsFilterToolbar } from "./ProjectsFilterToolbar";
import { ProjectGridCard } from "./ProjectGridCard";
import { ProjectBentoHeroCard } from "./ProjectBentoHeroCard";
import { ProjectsMatrixView } from "./ProjectsMatrixView";
import dynamic from "next/dynamic";

const ProjectDetailModal = dynamic(
  () => import("./ProjectDetailModal").then((m) => m.ProjectDetailModal),
  { ssr: false }
);

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  const { t } = useLanguage();
  const prefersReduced = useReducedMotion();

  // Filter States: Default to "bento" layout
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("ALL");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ProjectViewMode>("bento");

  // Modal State
  const [activeProject, setActiveProject] = useState<ProjectCardData | null>(null);
  const [cachedProject, setCachedProject] = useState<ProjectCardData | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Extract all unique categories dynamically with case-insensitive normalization
  const allCategories = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((p) => {
      const cat = p.category?.trim();
      if (cat) {
        const lower = cat.toLowerCase();
        if (!map.has(lower)) {
          map.set(lower, cat);
        }
      }
    });
    return Array.from(map.values());
  }, [projects]);

  // Extract all unique technologies
  const allTechStacks = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((p) => {
      p.techStack.forEach((tech) => {
        const cleaned = tech.trim();
        if (cleaned) {
          const lower = cleaned.toLowerCase();
          if (!map.has(lower)) {
            map.set(lower, cleaned);
          }
        }
      });
    });
    return Array.from(map.values());
  }, [projects]);

  // Filtered Projects Logic
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // 1. Dynamic Category Tab Filter (Case-Insensitive)
      if (activeCategoryTab !== "ALL") {
        const matchesCategory =
          project.category.trim().toLowerCase() === activeCategoryTab.trim().toLowerCase();
        if (!matchesCategory) return false;
      }

      // 2. Tech Chip Filter (Case-Insensitive)
      if (selectedTech) {
        const hasTech = project.techStack.some(
          (t) => t.trim().toLowerCase() === selectedTech.trim().toLowerCase()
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

  // Sync URL search params
  const updateUrlParams = (updates: {
    category?: string;
    tech?: string | null;
    q?: string;
    view?: ProjectViewMode;
  }) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const cat = updates.category !== undefined ? updates.category : activeCategoryTab;
    const tch = updates.tech !== undefined ? updates.tech : selectedTech;
    const query = updates.q !== undefined ? updates.q : searchQuery;
    const vm = updates.view !== undefined ? updates.view : viewMode;

    if (cat && cat !== "ALL") {
      url.searchParams.set("category", cat);
    } else {
      url.searchParams.delete("category");
    }

    if (tch) {
      url.searchParams.set("tech", tch);
    } else {
      url.searchParams.delete("tech");
    }

    if (query && query.trim()) {
      url.searchParams.set("q", query.trim());
    } else {
      url.searchParams.delete("q");
    }

    if (vm && vm !== "bento") {
      url.searchParams.set("view", vm);
    } else {
      url.searchParams.delete("view");
    }

    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const handleCategoryChange = (cat: string) => {
    setActiveCategoryTab(cat);
    updateUrlParams({ category: cat });
  };

  const handleTechChange = (tech: string | null) => {
    setSelectedTech(tech);
    updateUrlParams({ tech });
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    updateUrlParams({ q });
  };

  const handleViewModeChange = (mode: ProjectViewMode) => {
    setViewMode(mode);
    updateUrlParams({ view: mode });
  };

  // Restore filter states from URL search params on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlCategory = params.get("category");
    const urlTech = params.get("tech");
    const urlQ = params.get("q");
    const urlView = params.get("view") as ProjectViewMode | null;

    if (
      urlCategory &&
      (urlCategory.toUpperCase() === "ALL" ||
        allCategories.some((c) => c.toLowerCase() === urlCategory.toLowerCase()))
    ) {
      setActiveCategoryTab(urlCategory);
    }
    if (urlTech) setSelectedTech(urlTech);
    if (urlQ) setSearchQuery(urlQ);
    if (urlView === "bento" || urlView === "grid" || urlView === "matrix") {
      setViewMode(urlView);
    }
  }, [allCategories]);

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

  // Handle browser Back/Forward navigation with popstate
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const urlCategory = params.get("category");
      const urlTech = params.get("tech");
      const urlQ = params.get("q");
      const urlView = params.get("view") as ProjectViewMode | null;

      if (
        urlCategory &&
        (urlCategory.toUpperCase() === "ALL" ||
          allCategories.some((c) => c.toLowerCase() === urlCategory.toLowerCase()))
      ) {
        setActiveCategoryTab(urlCategory);
      } else {
        setActiveCategoryTab("ALL");
      }

      setSelectedTech(urlTech || null);
      setSearchQuery(urlQ || "");
      if (urlView === "bento" || urlView === "grid" || urlView === "matrix") {
        setViewMode(urlView);
      }

      const hash = window.location.hash.replace("#", "").trim();
      if (hash) {
        const matched = projects.find(
          (p) => p.slug === hash || p.id === hash || p.id === `db-${hash}`
        );
        if (matched) {
          setActiveProject(matched);
          setCachedProject(matched);
        }
      } else {
        setActiveProject(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [allCategories, projects]);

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
      const slugKey = current.slug || current.id.replace(/^db-/, "");
      const url = `${window.location.origin}/projects/${slugKey}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const resetAllFilters = () => {
    setActiveCategoryTab("ALL");
    setSelectedTech(null);
    setSearchQuery("");
    updateUrlParams({ category: "ALL", tech: null, q: "" });
  };

  const getCategoryCount = (cat: string) => {
    return projects.filter(
      (p) => p.category?.trim().toLowerCase() === cat.trim().toLowerCase()
    ).length;
  };

  return (
    <div className="w-full">
      {/* 1. Show Off Filter Toolbar */}
      <ProjectsFilterToolbar
        projectsCount={projects.length}
        filteredCount={filteredProjects.length}
        allCategories={allCategories}
        activeCategoryTab={activeCategoryTab}
        setActiveCategoryTab={handleCategoryChange}
        getCategoryCount={getCategoryCount}
        searchQuery={searchQuery}
        setSearchQuery={handleSearchChange}
        viewMode={viewMode}
        setViewMode={handleViewModeChange}
        allTechStacks={allTechStacks}
        selectedTech={selectedTech}
        setSelectedTech={handleTechChange}
      />

      {/* 2. Projects Exhibition Area */}
      <AnimatePresence mode="wait">
        {filteredProjects.length === 0 ? (
          /* Empty State */
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="py-20 text-center rounded-2xl bg-mono-surface border border-mono-border-subtle"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/10 text-sky-700 dark:text-sky-400 flex items-center justify-center mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-geist text-lg font-semibold text-slate-900 dark:text-white mb-2">
              <Trans>{t.casesPage.noResultsTitle}</Trans>
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-sans max-w-md mx-auto mb-6">
              <Trans>{t.casesPage.noResultsDesc}</Trans>
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs font-geist font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Trans>{t.casesPage.resetFilter}</Trans>
            </button>
          </motion.div>
        ) : viewMode === "bento" ? (
          /* Bento Showcase View (Flagship Hero Card + Secondary Cards) */
          <motion.div
            key="bento-container"
            layout="position"
            className="relative flex flex-col gap-6 sm:gap-8"
          >
            {/* 1. Flagship Hero Bento Card */}
            {filteredProjects.length > 0 && (
              <motion.div
                layout="position"
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProjectBentoHeroCard
                  project={filteredProjects[0]}
                  selectedTech={selectedTech}
                  onOpenModal={handleOpenModal}
                  onSelectTech={handleTechChange}
                />
              </motion.div>
            )}

            {/* 2. Secondary Bento Grid Cards with Row-by-Row Stagger */}
            {filteredProjects.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.slice(1).map((project, idx) => (
                    <motion.div
                      key={project.id}
                      layout="position"
                      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: 10,
                              transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] },
                            }
                      }
                      transition={{
                        duration: prefersReduced ? 0 : 0.4,
                        delay: prefersReduced ? 0 : (idx % 3) * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                        layout: { duration: prefersReduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] },
                      }}
                      className="h-full"
                    >
                      <ProjectGridCard
                        project={project}
                        selectedTech={selectedTech}
                        onOpenModal={handleOpenModal}
                        onSelectTech={handleTechChange}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        ) : viewMode === "grid" ? (
          /* Grid View (3-Column Showcase Cards with Row-by-Row Stagger) */
          <motion.div
            key="grid-container"
            layout="position"
            className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  layout="position"
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: 10,
                          transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] },
                        }
                  }
                  transition={{
                    duration: prefersReduced ? 0 : 0.4,
                    delay: prefersReduced ? 0 : (idx % 3) * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                    layout: { duration: prefersReduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] },
                  }}
                  className="h-full"
                >
                  <ProjectGridCard
                    project={project}
                    selectedTech={selectedTech}
                    onOpenModal={handleOpenModal}
                    onSelectTech={handleTechChange}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* Engineering Index View */
          <motion.div
            key="matrix-container"
            layout="position"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReduced ? 0 : 0.24, ease: "easeOut" }}
            className="w-full"
          >
            <ProjectsMatrixView
              projects={filteredProjects}
              selectedTech={selectedTech}
              onOpenModal={handleOpenModal}
              onSelectTech={handleTechChange}
            />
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

export default ProjectsGrid;
