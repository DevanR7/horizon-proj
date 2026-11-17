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
    view?: "grid" | "showcase";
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

    if (vm && vm !== "grid") {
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

  const handleViewModeChange = (mode: "grid" | "showcase") => {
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
    const urlView = params.get("view");

    if (
      urlCategory &&
      (urlCategory.toUpperCase() === "ALL" ||
        allCategories.some((c) => c.toLowerCase() === urlCategory.toLowerCase()))
    ) {
      setActiveCategoryTab(urlCategory);
    }
    if (urlTech) setSelectedTech(urlTech);
    if (urlQ) setSearchQuery(urlQ);
    if (urlView === "showcase" || urlView === "grid") setViewMode(urlView);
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
      const urlView = params.get("view");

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
      if (urlView === "showcase" || urlView === "grid") setViewMode(urlView);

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

  // Keyboard navigation for image carousel (Left/Right arrow)
  useEffect(() => {
    if (!activeProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept arrow keys if user is typing in an input field
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isInput) return;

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
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="py-20 text-center rounded-3xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-geist text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
              <Trans>{t.casesPage.noResultsTitle}</Trans>
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 font-light max-w-md mx-auto mb-6">
              <Trans>{t.casesPage.noResultsDesc}</Trans>
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold shadow-xs transition-all cursor-pointer"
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
