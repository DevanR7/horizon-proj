"use client";

import React, { useState, useEffect, useTransition } from "react";
import { Sliders, Sparkles, Languages, Check, RefreshCw, Eye } from "lucide-react";
import { Modal, Button, Input, toast } from "@/components/ui";
import { updateExperienceHeaderAction, ExperienceHeaderData } from "../actions";

interface ExperienceHeaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialHeader: ExperienceHeaderData;
  onSuccess?: (updated: ExperienceHeaderData) => void;
}

const DEFAULT_EN_HEADING = "Production engineering & academic foundations built with discipline.";
const DEFAULT_EN_DESC =
  "A chronological timeline of hands-on software development, systems architecture, and academic milestones.";

const DEFAULT_ID_HEADING = "Pengalaman rekayasa sistem produksi & pondasi akademik yang teruji.";
const DEFAULT_ID_DESC =
  "Linimasa kronologis perjalanan pengembangan perangkat lunak, arsitektur sistem, dan capaian akademik.";

export function ExperienceHeaderModal({
  isOpen,
  onClose,
  initialHeader,
  onSuccess,
}: ExperienceHeaderModalProps) {
  const [langTab, setLangTab] = useState<"id" | "en">("id");
  const [isPending, startTransition] = useTransition();

  // Form states
  const [headingEn, setHeadingEn] = useState(initialHeader.experienceHeading || "");
  const [descEn, setDescEn] = useState(initialHeader.experienceDesc || "");
  const [headingId, setHeadingId] = useState(initialHeader.experienceHeadingId || "");
  const [descId, setDescId] = useState(initialHeader.experienceDescId || "");

  useEffect(() => {
    if (isOpen) {
      setHeadingEn(initialHeader.experienceHeading || "");
      setDescEn(initialHeader.experienceDesc || "");
      setHeadingId(initialHeader.experienceHeadingId || "");
      setDescId(initialHeader.experienceDescId || "");
    }
  }, [isOpen, initialHeader]);

  const handleResetToDefault = () => {
    if (langTab === "id") {
      setHeadingId(DEFAULT_ID_HEADING);
      setDescId(DEFAULT_ID_DESC);
      toast.info("Teks Bahasa Indonesia direset ke default.");
    } else {
      setHeadingEn(DEFAULT_EN_HEADING);
      setDescEn(DEFAULT_EN_DESC);
      toast.info("Teks English direset ke default.");
    }
  };

  const handleSave = () => {
    startTransition(async () => {
      const payload: ExperienceHeaderData = {
        experienceHeading: headingEn.trim() || null,
        experienceHeadingId: headingId.trim() || null,
        experienceDesc: descEn.trim() || null,
        experienceDescId: descId.trim() || null,
      };

      const res = await updateExperienceHeaderAction(payload);
      if (res.success) {
        toast.success("Header halaman pengalaman berhasil diperbarui!");
        onSuccess?.(payload);
        onClose();
      } else {
        toast.error(res.error || "Gagal memperbarui header halaman.");
      }
    });
  };

  // Preview values
  const activePreviewHeading =
    langTab === "id"
      ? headingId || DEFAULT_ID_HEADING
      : headingEn || DEFAULT_EN_HEADING;

  const activePreviewDesc =
    langTab === "id"
      ? descId || DEFAULT_ID_DESC
      : descEn || DEFAULT_EN_DESC;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Atur Headline & Sub Header Halaman Pengalaman"
      maxWidth="xl"
    >
      <div className="space-y-6 pt-1">
        {/* Helper info banner */}
        <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-start gap-3 text-xs text-purple-900 dark:text-purple-200">
          <Sliders className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              Kustomisasi Teks Headline & Sub Header Publik (/experience)
            </p>
            <p className="text-zinc-600 dark:text-zinc-300 font-normal">
              Atur teks judul utama (Headline) dan sub-header deskripsi pembuka (&ldquo;A chronological timeline...&rdquo;) di halaman publik{" "}
              <code className="px-1.5 py-0.5 rounded bg-purple-500/15 font-mono text-[11px]">
                /experience
              </code>
              . Jika dikosongkan, sistem otomatis menggunakan teks default sistem i18n.
            </p>
          </div>
        </div>

        {/* Language Tabs */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLangTab("id")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                langTab === "id"
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              🇮🇩 Bahasa Indonesia (ID)
            </button>
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                langTab === "en"
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              🇬🇧 English (EN)
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetToDefault}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-purple-600 dark:text-zinc-400 dark:hover:text-purple-400 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Isi Teks Default</span>
          </button>
        </div>

        {/* Input Fields */}
        {langTab === "id" ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Headline / Judul Utama (Bahasa Indonesia)
              </label>
              <Input
                value={headingId}
                onChange={(e) => setHeadingId(e.target.value)}
                placeholder={DEFAULT_ID_HEADING}
                className="w-full text-sm"
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Default: <em>{DEFAULT_ID_HEADING}</em>
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Custom Sub Header / Deskripsi Pembuka (Bahasa Indonesia)
                </label>
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">
                  Tampil di bawah headline publik
                </span>
              </div>
              <textarea
                value={descId}
                onChange={(e) => setDescId(e.target.value)}
                placeholder={DEFAULT_ID_DESC}
                rows={3}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500/30 transition-all resize-none"
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Default: <em>{DEFAULT_ID_DESC}</em>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Headline / Main Heading (English)
              </label>
              <Input
                value={headingEn}
                onChange={(e) => setHeadingEn(e.target.value)}
                placeholder={DEFAULT_EN_HEADING}
                className="w-full text-sm"
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Default: <em>{DEFAULT_EN_HEADING}</em>
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Custom Sub Header / Opening Description (English)
                </label>
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">
                  &ldquo;A chronological timeline...&rdquo;
                </span>
              </div>
              <textarea
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                placeholder={DEFAULT_EN_DESC}
                rows={3}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500/30 transition-all resize-none"
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Default: <em>{DEFAULT_EN_DESC}</em>
              </p>
            </div>
          </div>
        )}

        {/* Live Preview Box */}
        <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 pb-2 border-b border-zinc-200/60 dark:border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-purple-500" />
              <span>Pratinjau Langsung ({langTab === "id" ? "Bahasa Indonesia" : "English"})</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800">
              /experience
            </span>
          </div>

          <div className="space-y-2">
            <span className="font-geist font-semibold text-[11px] text-purple-600 dark:text-purple-400 uppercase tracking-widest block">
              TRACK RECORD & PATHWAY
            </span>
            <h3 className="font-geist text-lg sm:text-xl font-bold text-zinc-900 dark:text-white leading-snug">
              {activePreviewHeading}
            </h3>
            <div className="p-2.5 rounded-xl bg-purple-500/5 border border-purple-500/15">
              <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider block mb-1">
                Sub Header Aktif:
              </span>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
                {activePreviewDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-white/[0.08]">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            isLoading={isPending}
            leftIcon={<Check className="w-4 h-4" />}
          >
            Simpan Pengaturan Header
          </Button>
        </div>
      </div>
    </Modal>
  );
}
