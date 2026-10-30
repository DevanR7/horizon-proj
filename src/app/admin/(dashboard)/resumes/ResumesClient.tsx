"use client";

import React, { useState } from "react";
import {
  FileText,
  Plus,
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  HardDrive,
} from "lucide-react";
import { Button, Input, Chip } from "@/components/ui";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin";
import { ResumeCard, ResumeItem } from "./components/ResumeCard";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const ResumeUploadModal = dynamic(
  () => import("./components/ResumeUploadModal").then((m) => m.ResumeUploadModal),
  { ssr: false }
);
const ResumeEditModal = dynamic(
  () => import("./components/ResumeEditModal").then((m) => m.ResumeEditModal),
  { ssr: false }
);

interface ResumesClientProps {
  initialResumes: ResumeItem[];
}

export function ResumesClient({ initialResumes }: ResumesClientProps) {
  const router = useRouter();
  const [resumes, setResumes] = useState<ResumeItem[]>(initialResumes);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("ALL");

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingResume, setEditingResume] = useState<ResumeItem | null>(null);

  // Extract unique tags
  const tags = Array.from(
    new Set(
      resumes
        .map((r) => r.versionTag)
        .filter((t): t is string => Boolean(t && t.trim()))
    )
  );

  // Filtered resumes
  const filteredResumes = resumes.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag =
      selectedTag === "ALL" || r.versionTag === selectedTag;

    return matchesSearch && matchesTag;
  });

  const handleRefresh = () => {
    router.refresh();
  };

  const primaryResume = resumes.find((r) => r.isPrimary);

  return (
    <div className="flex flex-col gap-6 font-sans pb-32">
      {/* 1. Header with Global Actions */}
      <AdminPageHeader
        category="MANAJEMEN DOKUMEN"
        badgeText="Multi-Version CV Repository"
        title="Berkas CV / Resume"
        subtitle="Kelola beberapa versi Curriculum Vitae (PDF maksimal 5 MB) dengan proteksi validasi signature binary magic-byte."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsUploadOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            className="shadow-sm"
          >
            Unggah CV Baru
          </Button>
        }
      />

      {/* 2. Security & Active Primary Info Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Security Shield Banner */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>Keamanan Berkas Aktif</span>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded">
                Maks. 5 MB
              </span>
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed truncate">
              Validasi ketat MIME type dan signature binary biner <code className="text-emerald-600 dark:text-emerald-400">%PDF-</code> untuk mencegah berkas jahat.
            </p>
          </div>
        </div>

        {/* Primary Active CV Banner */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 block tracking-wider">
                CV Utama Aktif (Publik)
              </span>
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white truncate block">
                {primaryResume ? primaryResume.title : "Belum ada CV utama yang dipilih"}
              </span>
            </div>
          </div>

          {primaryResume && (
            <a
              href={primaryResume.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline shrink-0"
            >
              Lihat Berkas
            </a>
          )}
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      {resumes.length > 0 && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="w-full sm:w-72">
            <Input
              placeholder="Cari versi CV..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
            />
          </div>

          {tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Chip
                label={`Semua (${resumes.length})`}
                selected={selectedTag === "ALL"}
                onClick={() => setSelectedTag("ALL")}
                variant="primary"
                size="sm"
              />
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  selected={selectedTag === tag}
                  onClick={() => setSelectedTag(tag)}
                  variant="primary"
                  size="sm"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Resumes Grid or Empty State */}
      {filteredResumes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              onEdit={(r) => setEditingResume(r)}
              onRefresh={handleRefresh}
            />
          ))}
        </div>
      ) : (
        <div className="p-12 rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#18181b] shadow-xs">
          <AdminEmptyState
            icon={<FileText className="w-10 h-10 text-[#800020] dark:text-[#ffb2b6]" />}
            title="Belum Ada Berkas CV"
            description="Unggah berkas CV versi pertama Anda (PDF, maksimal 5 MB) untuk mengaktifkan tombol unduhan CV di portofolio publik."
            action={
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsUploadOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Unggah CV Pertama
              </Button>
            }
          />
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <ResumeUploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onSuccess={handleRefresh}
        />
      )}

      {/* Edit Modal */}
      {Boolean(editingResume) && (
        <ResumeEditModal
          isOpen={Boolean(editingResume)}
          onClose={() => setEditingResume(null)}
          resume={editingResume}
          onSuccess={handleRefresh}
        />
      )}
    </div>
  );
}
