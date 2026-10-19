"use client";

import React, { useState, useEffect, useTransition } from "react";
import { Sliders, Languages, RefreshCw, Eye, Sparkles } from "lucide-react";
import { Modal, Button, Input, Textarea, toast } from "@/components/ui";
import { PageHeaderItem, DEFAULT_PAGE_HEADERS } from "@/lib/page-headers-types";
import { updatePageHeaderAction } from "@/app/admin/(dashboard)/actions/pageHeadersActions";

interface PageHeaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageKey: "about" | "process" | "case-studies" | "projects" | "experience" | "contact" | "certificates" | "activities" | string;
  pageTitle?: string;
  initialHeader: PageHeaderItem;
  onSuccess?: (updated: PageHeaderItem) => void;
  hasBadge?: boolean;
}

export function PageHeaderModal({
  isOpen,
  onClose,
  pageKey,
  pageTitle,
  initialHeader,
  onSuccess,
  hasBadge = false,
}: PageHeaderModalProps) {
  const [langTab, setLangTab] = useState<"id" | "en">("id");
  const [isPending, startTransition] = useTransition();

  const fallback = DEFAULT_PAGE_HEADERS[pageKey] || { pageKey };

  // Form states
  const [headingEn, setHeadingEn] = useState(initialHeader.heading || "");
  const [headingId, setHeadingId] = useState(initialHeader.headingId || "");
  const [descEn, setDescEn] = useState(initialHeader.subheading || "");
  const [descId, setDescId] = useState(initialHeader.subheadingId || "");
  const [tagEn, setTagEn] = useState(initialHeader.tag || "");
  const [tagId, setTagId] = useState(initialHeader.tagId || "");
  const [badgeEn, setBadgeEn] = useState(initialHeader.badge || "");
  const [badgeId, setBadgeId] = useState(initialHeader.badgeId || "");

  useEffect(() => {
    if (isOpen) {
      setHeadingEn(initialHeader.heading || fallback.heading || "");
      setHeadingId(initialHeader.headingId || fallback.headingId || "");
      setDescEn(initialHeader.subheading || fallback.subheading || "");
      setDescId(initialHeader.subheadingId || fallback.subheadingId || "");
      setTagEn(initialHeader.tag || fallback.tag || "");
      setTagId(initialHeader.tagId || fallback.tagId || "");
      setBadgeEn(initialHeader.badge || fallback.badge || "");
      setBadgeId(initialHeader.badgeId || fallback.badgeId || "");
    }
  }, [isOpen, initialHeader, fallback]);

  const handleResetToDefault = () => {
    if (langTab === "id") {
      setHeadingId(fallback.headingId || "");
      setDescId(fallback.subheadingId || "");
      setTagId(fallback.tagId || "");
      setBadgeId(fallback.badgeId || "");
      toast.info("Teks Bahasa Indonesia direset ke default.");
    } else {
      setHeadingEn(fallback.heading || "");
      setDescEn(fallback.subheading || "");
      setTagEn(fallback.tag || "");
      setBadgeEn(fallback.badge || "");
      toast.info("Teks English direset ke default.");
    }
  };

  const handleSave = () => {
    startTransition(async () => {
      const payload: PageHeaderItem = {
        pageKey,
        tag: tagEn.trim() || null,
        tagId: tagId.trim() || null,
        heading: headingEn.trim() || null,
        headingId: headingId.trim() || null,
        subheading: descEn.trim() || null,
        subheadingId: descId.trim() || null,
        badge: badgeEn.trim() || null,
        badgeId: badgeId.trim() || null,
      };

      const res = await updatePageHeaderAction(payload);
      if (res.success) {
        toast.success(`Header halaman ${pageTitle || pageKey} berhasil diperbarui!`);
        onSuccess?.(payload);
        onClose();
      } else {
        toast.error(res.error || "Gagal memperbarui header halaman.");
      }
    });
  };

  const activeHeading = langTab === "id" ? (headingId || headingEn) : (headingEn || headingId);
  const activeDesc = langTab === "id" ? (descId || descEn) : (descEn || descId);
  const activeTag = langTab === "id" ? (tagId || tagEn) : (tagEn || tagId);
  const activeBadge = langTab === "id" ? (badgeId || badgeEn) : (badgeEn || badgeId);

  const displayTitle = pageTitle || (pageKey === "projects" ? "Projects / Works" : pageKey === "case-studies" ? "Case Studies / Works" : pageKey.toUpperCase());

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Kustomisasi Header & Sub Header: /${pageKey}`}
      description={`Atur judul utama, sub-header, dan label teks pengantar untuk halaman publik /${pageKey}.`}
      maxWidth="xl"
    >
      <div className="space-y-6 pt-2 font-sans">
        {/* Language Tabs & Reset Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLangTab("id")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                langTab === "id"
                  ? "bg-white dark:bg-zinc-800 text-purple-700 dark:text-purple-300 shadow-xs border border-zinc-200/60 dark:border-white/10"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Bahasa Indonesia (ID)</span>
            </button>
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                langTab === "en"
                  ? "bg-white dark:bg-zinc-800 text-purple-700 dark:text-purple-300 shadow-xs border border-zinc-200/60 dark:border-white/10"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>English (EN)</span>
            </button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetToDefault}
            leftIcon={<RefreshCw className="w-3 h-3 text-zinc-400" />}
            className="text-[11px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 h-8 px-2.5"
          >
            Reset Default
          </Button>
        </div>

        {/* Form Inputs based on Active Language Tab */}
        <div className="space-y-4">
          {langTab === "id" ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Label Tag Atas (ID)"
                  placeholder={fallback.tagId || "e.g. Pilar & Kapabilitas"}
                  value={tagId}
                  onChange={(e) => setTagId(e.target.value)}
                  helperText="Label kecil huruf kapital di atas judul utama."
                />
                {hasBadge && (
                  <Input
                    label="Pill Badge Status (ID)"
                    placeholder={fallback.badgeId || "e.g. Alur Kerja 4 Tahap"}
                    value={badgeId}
                    onChange={(e) => setBadgeId(e.target.value)}
                    helperText="Teks badge kapsul di samping tag."
                  />
                )}
              </div>

              <Input
                label="Judul Utama / Heading (ID)"
                placeholder={fallback.headingId || "Masukkan judul utama halaman..."}
                value={headingId}
                onChange={(e) => setHeadingId(e.target.value)}
                helperText="Judul besar utama (H1) yang terlihat pertama kali oleh pengunjung."
                required
              />

              <Textarea
                label="Sub Header / Deskripsi Lengkap (ID)"
                placeholder={fallback.subheadingId || "Masukkan paragraf pengantar halaman..."}
                value={descId}
                onChange={(e) => setDescId(e.target.value)}
                rows={3}
                helperText="Deskripsi narasi di bawah judul utama."
                required
              />
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Top Tag Label (EN)"
                  placeholder={fallback.tag || "e.g. Ethos & Capabilities"}
                  value={tagEn}
                  onChange={(e) => setTagEn(e.target.value)}
                  helperText="Small uppercase tag label above the main heading."
                />
                {hasBadge && (
                  <Input
                    label="Pill Badge Status (EN)"
                    placeholder={fallback.badge || "e.g. 4-Stage Iterative Framework"}
                    value={badgeEn}
                    onChange={(e) => setBadgeEn(e.target.value)}
                    helperText="Status badge text rendered beside the tag."
                  />
                )}
              </div>

              <Input
                label="Main Heading (EN)"
                placeholder={fallback.heading || "Enter main page heading..."}
                value={headingEn}
                onChange={(e) => setHeadingEn(e.target.value)}
                helperText="The primary large title (H1) visible on the page."
                required
              />

              <Textarea
                label="Sub Header / Narrative Description (EN)"
                placeholder={fallback.subheading || "Enter intro paragraph..."}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                rows={3}
                helperText="Supporting narrative beneath the main headline."
                required
              />
            </>
          )}
        </div>

        {/* Live Preview Card */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-white/5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
              <Eye className="w-3.5 h-3.5" />
              Live Preview Header (/{pageKey}) — [{langTab.toUpperCase()}]
            </span>
            <span className="font-mono text-[10px] text-zinc-400">{displayTitle}</span>
          </div>

          <div className="pt-1 space-y-1.5 border-t border-zinc-200/60 dark:border-white/5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                {activeTag || "LABEL TAG"}
              </span>
              {hasBadge && activeBadge && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 font-medium border border-purple-500/20">
                  {activeBadge}
                </span>
              )}
            </div>
            <h3 className="font-geist text-base sm:text-lg font-bold text-zinc-900 dark:text-white leading-snug">
              {activeHeading || "Judul Utama Halaman..."}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 font-light leading-relaxed line-clamp-2">
              {activeDesc || "Deskripsi sub-header pengantar..."}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-white/10">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            isLoading={isPending}
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            Simpan Perubahan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default PageHeaderModal;
