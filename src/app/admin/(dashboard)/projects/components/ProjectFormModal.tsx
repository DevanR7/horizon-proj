"use client";

import React, { useState, useEffect } from "react";
import {
  FolderKanban,
  Code,
  ImageIcon,
  Check,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import {
  Modal,
  Button,
  TabSwitcher,
  TabPanel,
} from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { ProjectFormBasicTab } from "./ProjectFormBasicTab";
import { ProjectFormMediaTab } from "./ProjectFormMediaTab";
import { ProjectFormTechTab } from "./ProjectFormTechTab";

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  metricHighlight?: string | null;
  shortDesc: string;
  fullDesc: string | null;
  demoUrl: string | null;
  repoUrl: string | null;
  videoUrl?: string | null;
  techStack: string;
  isFeatured: boolean;
  images: { imageUrl: string }[];
  createdAt: Date;
}

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProject: ProjectItem | null;
  onSubmit: (formData: FormData) => void;
  isPending: boolean;
}

const projectValidationSchema: FormValidationSchema = {
  title: {
    required: true,
    label: "Judul Proyek",
    minLength: 3,
    tabId: "info",
    elementId: "proj-modal-title",
  },
  shortDesc: {
    required: true,
    label: "Deskripsi Singkat",
    minLength: 10,
    tabId: "info",
    elementId: "proj-modal-short-desc",
  },
  demoUrl: {
    type: "url",
    label: "URL Live Demo",
    tabId: "tech",
    elementId: "proj-modal-demo-url",
  },
  repoUrl: {
    type: "url",
    label: "URL Repository / Case Study",
    tabId: "tech",
    elementId: "proj-modal-repo-url",
  },
};

export function ProjectFormModal({
  isOpen,
  onClose,
  editingProject,
  onSubmit,
  isPending,
}: ProjectFormModalProps) {
  const [activeTab, setActiveTab] = useState<"info" | "media" | "tech">("info");

  // Controlled form states for live preview & helpers
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [metricHighlight, setMetricHighlight] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");
  const [techStack, setTechStack] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [projectImageUrl, setProjectImageUrl] = useState("");
  const [showManualUrl, setShowManualUrl] = useState(false);

  // Modular Form Validation with Tab Switching
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(projectValidationSchema, {
      showToastOnInvalid: true,
      onTabSwitch: (tabId: string) => {
        if (tabId === "info" || tabId === "media" || tabId === "tech") {
          setActiveTab(tabId);
        }
      },
    });

  useEffect(() => {
    if (editingProject) {
      setTitle(editingProject.title || "");
      setSlug(editingProject.slug || "");
      setCategory(editingProject.category || "");
      setMetricHighlight(editingProject.metricHighlight || "");
      setShortDesc(editingProject.shortDesc || "");
      setFullDesc(editingProject.fullDesc || "");
      setTechStack(editingProject.techStack || "");
      setDemoUrl(editingProject.demoUrl || "");
      setRepoUrl(editingProject.repoUrl || "");
      setVideoUrl(editingProject.videoUrl || "");
      setIsFeatured(editingProject.isFeatured || false);
      setProjectImageUrl(editingProject.images?.[0]?.imageUrl || "");
    } else {
      setTitle("");
      setSlug("");
      setCategory("");
      setMetricHighlight("");
      setShortDesc("");
      setFullDesc("");
      setTechStack("");
      setDemoUrl("");
      setRepoUrl("");
      setVideoUrl("");
      setIsFeatured(false);
      setProjectImageUrl("");
    }
    setShowManualUrl(false);
    setActiveTab("info");
    clearAllErrors();
  }, [editingProject, isOpen]);

  const handleGenerateSlug = () => {
    if (!title) return;
    const generated = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generated);
  };

  const handleAddTech = (tech: string) => {
    const list = techStack
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (!list.map((t) => t.toLowerCase()).includes(tech.toLowerCase())) {
      const updated = list.length > 0 ? `${techStack}, ${tech}` : tech;
      setTechStack(updated);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({
      title,
      shortDesc,
      demoUrl,
      repoUrl,
    });
    if (!isValid) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    formData.set("title", title);
    formData.set("slug", slug);
    formData.set("category", category);
    formData.set("metricHighlight", metricHighlight);
    formData.set("shortDesc", shortDesc);
    formData.set("fullDesc", fullDesc);
    formData.set("techStack", techStack);
    formData.set("demoUrl", demoUrl);
    formData.set("repoUrl", repoUrl);
    formData.set("imageUrl", projectImageUrl);
    if (isFeatured) {
      formData.set("isFeatured", "on");
    } else {
      formData.delete("isFeatured");
    }

    onSubmit(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-bold text-zinc-900 dark:text-white">
              {editingProject ? "Edit Proyek Portofolio" : "Tambah Proyek Baru"}
            </span>
            <p className="text-xs text-zinc-400 font-normal mt-0.5">
              Kelola informasi proyek, aset visual, tools/teknologi, dan tautan hasil karya.
            </p>
          </div>
        </div>
      }
      maxWidth="3xl"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          {/* Tab navigation indicators */}
          <div className="flex items-center gap-1.5">
            {(["info", "media", "tech"] as const).map((tabKey, idx) => {
              const isActive = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-6 bg-purple-600 dark:bg-purple-400 shadow-xs shadow-purple-500/30"
                      : "w-2 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400 dark:hover:bg-zinc-600"
                  }`}
                  title={`Langkah ${idx + 1}`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              Batal
            </Button>

            {activeTab !== "info" && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
                onClick={() =>
                  setActiveTab(activeTab === "tech" ? "media" : "info")
                }
              >
                Sebelumnya
              </Button>
            )}

            {activeTab !== "tech" ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() =>
                  setActiveTab(activeTab === "info" ? "media" : "tech")
                }
              >
                Selanjutnya
              </Button>
            ) : (
              <Button
                type="submit"
                form="project-modal-form"
                variant="primary"
                size="sm"
                isLoading={isPending}
                leftIcon={<Check className="w-4 h-4" />}
              >
                {editingProject ? "Simpan Perubahan" : "Terbitkan Proyek"}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <form
        id="project-modal-form"
        onSubmit={handleFormSubmit}
        noValidate
        className="flex flex-col gap-5 text-xs"
      >
        {editingProject && <input type="hidden" name="id" value={editingProject.id} />}

        {/* Modular Alert Banner for Incomplete Form */}
        <AdminFormAlert
          errors={errorList}
          onDismiss={clearAllErrors}
          compact
          title="Data Proyek Belum Lengkap"
          description="Periksa dan lengkapi kolom berikut sebelum menerbitkan proyek:"
        />

        {/* Tab Pills Nav */}
        <TabSwitcher<"info" | "media" | "tech">
          tabs={[
            {
              id: "info",
              label: "1. Informasi Utama",
              icon: <FolderKanban className="w-3.5 h-3.5" />,
            },
            {
              id: "media",
              label: "2. Media & Visual",
              icon: <ImageIcon className="w-3.5 h-3.5" />,
            },
            {
              id: "tech",
              label: "3. Tools & Tautan",
              icon: <Code className="w-3.5 h-3.5" />,
            },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
          fullWidth={true}
          size="md"
        />

        {/* Tab Content with Fluid Transition */}
        <TabPanel tabKey={activeTab}>
          {activeTab === "info" && (
            <ProjectFormBasicTab
              title={title}
              setTitle={setTitle}
              slug={slug}
              setSlug={setSlug}
              category={category}
              setCategory={setCategory}
              metricHighlight={metricHighlight}
              setMetricHighlight={setMetricHighlight}
              shortDesc={shortDesc}
              setShortDesc={setShortDesc}
              fullDesc={fullDesc}
              setFullDesc={setFullDesc}
              onGenerateSlug={handleGenerateSlug}
              errors={errors}
              clearError={clearError}
            />
          )}

          {activeTab === "media" && (
            <ProjectFormMediaTab
              projectImageUrl={projectImageUrl}
              setProjectImageUrl={setProjectImageUrl}
              showManualUrl={showManualUrl}
              setShowManualUrl={setShowManualUrl}
              videoUrl={videoUrl}
              setVideoUrl={setVideoUrl}
              isFeatured={isFeatured}
              setIsFeatured={setIsFeatured}
              title={title}
              shortDesc={shortDesc}
              category={category}
              metricHighlight={metricHighlight}
            />
          )}

          {activeTab === "tech" && (
            <ProjectFormTechTab
              techStack={techStack}
              setTechStack={setTechStack}
              demoUrl={demoUrl}
              setDemoUrl={setDemoUrl}
              repoUrl={repoUrl}
              setRepoUrl={setRepoUrl}
              onAddTech={handleAddTech}
              errors={errors}
              clearError={clearError}
            />
          )}
        </TabPanel>
      </form>
    </Modal>
  );
}
