"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  Sliders,
  Languages,
  RefreshCw,
  Eye,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Laptop,
  Check,
  Globe,
} from "lucide-react";
import { Modal, Button, Input, Textarea, toast, Switch } from "@/components/ui";
import { PageHeaderItem, DEFAULT_PAGE_HEADERS } from "@/lib/page-headers-types";
import { updatePageHeaderAction } from "@/app/admin/(dashboard)/actions/pageHeadersActions";
import { useSmartTranslate } from "@/app/admin/(dashboard)/pillars-process/hooks/useSmartTranslate";
import { FieldTranslateButton } from "@/app/admin/(dashboard)/pillars-process/components/FieldTranslateButton";

interface PageHeaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageKey:
    | "about"
    | "process"
    | "case-studies"
    | "projects"
    | "experience"
    | "contact"
    | "certificates"
    | "activities"
    | string;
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
  const [previewTab, setPreviewTab] = useState<"id" | "en">("id");
  const [isPending, startTransition] = useTransition();

  // Smart Real-time Translation Hook
  const {
    autoTranslate,
    setAutoTranslate,
    isTranslating,
    activeTranslatingField,
    lastSyncedAt,
    sourceEngine,
    translateSingleField,
    debouncedTranslateField,
    translateAllFields,
  } = useSmartTranslate();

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
      setPreviewTab(langTab);
    }
  }, [isOpen, initialHeader, fallback]);

  // Keep previewTab aligned when switching editing tab unless explicitly toggled
  useEffect(() => {
    setPreviewTab(langTab);
  }, [langTab]);

  const handleResetToDefault = () => {
    if (langTab === "id") {
      setHeadingId(fallback.headingId || "");
      setDescId(fallback.subheadingId || "");
      setTagId(fallback.tagId || "");
      setBadgeId(fallback.badgeId || "");
      toast.info("Teks Bahasa Indonesia direset ke default template.");
    } else {
      setHeadingEn(fallback.heading || "");
      setDescEn(fallback.subheading || "");
      setTagEn(fallback.tag || "");
      setBadgeEn(fallback.badge || "");
      toast.info("Teks English direset ke default template.");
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
        toast.success(`Header halaman /${pageKey} berhasil diperbarui!`);
        onSuccess?.(payload);
        onClose();
      } else {
        toast.error(res.error || "Gagal memperbarui header halaman.");
      }
    });
  };

  // Preview computations
  const previewHeading = previewTab === "id" ? (headingId || headingEn) : (headingEn || headingId);
  const previewDesc = previewTab === "id" ? (descId || descEn) : (descEn || descId);
  const previewTag = previewTab === "id" ? (tagId || tagEn) : (tagEn || tagId);
  const previewBadge = previewTab === "id" ? (badgeId || badgeEn) : (badgeEn || badgeId);

  const isIdComplete = Boolean(headingId.trim() && descId.trim());
  const isEnComplete = Boolean(headingEn.trim() && descEn.trim());

  const displayTitle =
    pageTitle ||
    (pageKey === "projects"
      ? "Projects / Works"
      : pageKey === "case-studies"
      ? "Case Studies / Works"
      : pageKey === "about"
      ? "About / Profile"
      : pageKey === "process"
      ? "Engineering Process"
      : pageKey === "experience"
      ? "Experience & History"
      : pageKey.toUpperCase());

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-zinc-900 dark:text-white font-geist text-base sm:text-lg">
                Kustomisasi Header & Sub Header
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-purple-600 dark:text-purple-400 border border-zinc-200 dark:border-white/10 font-medium">
                /{pageKey}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
              Kelola judul utama (H1), deskripsi naratif, dan label kategori publik dengan dukungan terjemahan cerdas real-time.
            </p>
          </div>
        </div>
      }
      maxWidth="5xl"
    >
      <div className="pt-2 font-sans">
        {/* Main 2-Column Desktop Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* === LEFT COLUMN: Form Inputs & Translation Controls (7 Cols) === */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            
            {/* Top Toolbar: Language Switcher Tabs & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-zinc-100 dark:bg-[#141418] border border-zinc-200/90 dark:border-white/10">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLangTab("id")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    langTab === "id"
                      ? "bg-white dark:bg-zinc-800 text-purple-700 dark:text-purple-300 shadow-xs border border-zinc-200/80 dark:border-white/10"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  <span className="text-sm leading-none">🇮🇩</span>
                  <span>Bahasa Indonesia (ID)</span>
                  {isIdComplete && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLangTab("en")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    langTab === "en"
                      ? "bg-white dark:bg-zinc-800 text-purple-700 dark:text-purple-300 shadow-xs border border-zinc-200/80 dark:border-white/10"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  <span className="text-sm leading-none">🇬🇧</span>
                  <span>English (EN)</span>
                  {isEnComplete && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetToDefault}
                leftIcon={<RefreshCw className="w-3 h-3 text-zinc-400" />}
                className="text-[11px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 h-8 px-2.5 rounded-lg"
              >
                Reset Default
              </Button>
            </div>

            {/* Smart Real-time Translation Toolbar */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/[0.08] via-indigo-500/[0.04] to-emerald-500/[0.06] border border-purple-500/25 dark:border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/25 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                      Penerjemah Cerdas Real-time
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20">
                      EYD & KBBI
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">
                    {isTranslating
                      ? "Menyelaraskan teks secara cerdas..."
                      : lastSyncedAt
                      ? `Tersinkronisasi (${sourceEngine === "gemini" ? "Gemini AI" : "Neural EYD"})`
                      : autoTranslate
                      ? "Otomatis menerjemahkan bahasa lawan saat Anda mengetik"
                      : "Mode manual via tombol terjemahan per kolom"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/70 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-white/10">
                  <label htmlFor="header-auto-sync" className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
                    Auto-Sync
                  </label>
                  <Switch
                    id="header-auto-sync"
                    checked={autoTranslate}
                    onChange={setAutoTranslate}
                    size="sm"
                    color="purple"
                  />
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isTranslating}
                  onClick={() => {
                    if (langTab === "id") {
                      translateAllFields(
                        [
                          { key: "tag", text: tagId, fieldType: "badge" },
                          { key: "badge", text: badgeId, fieldType: "badge" },
                          { key: "heading", text: headingId, fieldType: "heading" },
                          { key: "desc", text: descId, fieldType: "subheading" },
                        ],
                        "id",
                        (map) => {
                          if (map.tag !== undefined) setTagEn(map.tag);
                          if (map.badge !== undefined) setBadgeEn(map.badge);
                          if (map.heading !== undefined) setHeadingEn(map.heading);
                          if (map.desc !== undefined) setDescEn(map.desc);
                        }
                      );
                    } else {
                      translateAllFields(
                        [
                          { key: "tag", text: tagEn, fieldType: "badge" },
                          { key: "badge", text: badgeEn, fieldType: "badge" },
                          { key: "heading", text: headingEn, fieldType: "heading" },
                          { key: "desc", text: descEn, fieldType: "subheading" },
                        ],
                        "en",
                        (map) => {
                          if (map.tag !== undefined) setTagId(map.tag);
                          if (map.badge !== undefined) setBadgeId(map.badge);
                          if (map.heading !== undefined) setHeadingId(map.heading);
                          if (map.desc !== undefined) setDescId(map.desc);
                        }
                      );
                    }
                  }}
                  className="text-xs h-7.5 px-2.5 gap-1.5 border-purple-500/20 text-purple-700 dark:text-purple-300 hover:bg-purple-500/10 rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-purple-500" />
                  <span>
                    {langTab === "id" ? "Translate ID ➜ EN" : "Translate EN ➜ ID"}
                  </span>
                </Button>
              </div>
            </div>

            {/* Inputs Section */}
            <div className="space-y-4">
              {langTab === "id" ? (
                <>
                  {/* Tag & Badge (ID) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          Label Tag Atas (ID)
                        </label>
                        <FieldTranslateButton
                          sourceLang="id"
                          isLoading={activeTranslatingField === "tag"}
                          onClick={() =>
                            translateSingleField("tag", tagId, "id", setTagEn, "badge")
                          }
                        />
                      </div>
                      <Input
                        placeholder={fallback.tagId || "e.g. Pilar & Kapabilitas"}
                        value={tagId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTagId(val);
                          debouncedTranslateField("tag", val, "id", setTagEn, "badge");
                        }}
                        helperText="Label kecil huruf kapital di atas judul utama."
                      />
                    </div>

                    {hasBadge && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                            Pill Badge Status (ID)
                          </label>
                          <FieldTranslateButton
                            sourceLang="id"
                            isLoading={activeTranslatingField === "badge"}
                            onClick={() =>
                              translateSingleField("badge", badgeId, "id", setBadgeEn, "badge")
                            }
                          />
                        </div>
                        <Input
                          placeholder={fallback.badgeId || "e.g. Alur Kerja 4 Tahap"}
                          value={badgeId}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBadgeId(val);
                            debouncedTranslateField("badge", val, "id", setBadgeEn, "badge");
                          }}
                          helperText="Teks badge kapsul di samping tag."
                        />
                      </div>
                    )}
                  </div>

                  {/* Heading (ID) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Judul Utama / Heading (ID) <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {headingId.length} kar
                        </span>
                        <FieldTranslateButton
                          sourceLang="id"
                          isLoading={activeTranslatingField === "heading"}
                          onClick={() =>
                            translateSingleField("heading", headingId, "id", setHeadingEn, "heading")
                          }
                        />
                      </div>
                    </div>
                    <Input
                      placeholder={fallback.headingId || "Masukkan judul utama halaman..."}
                      value={headingId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeadingId(val);
                        debouncedTranslateField("heading", val, "id", setHeadingEn, "heading");
                      }}
                      helperText="Judul besar utama (H1) yang terlihat pertama kali oleh pengunjung."
                      required
                    />
                  </div>

                  {/* Subheading (ID) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Sub Header / Deskripsi Lengkap (ID) <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {descId.length} kar
                        </span>
                        <FieldTranslateButton
                          sourceLang="id"
                          isLoading={activeTranslatingField === "desc"}
                          onClick={() =>
                            translateSingleField("desc", descId, "id", setDescEn, "subheading")
                          }
                        />
                      </div>
                    </div>
                    <Textarea
                      placeholder={fallback.subheadingId || "Masukkan paragraf pengantar halaman..."}
                      value={descId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDescId(val);
                        debouncedTranslateField("desc", val, "id", setDescEn, "subheading");
                      }}
                      rows={4}
                      helperText="Deskripsi narasi di bawah judul utama yang menjelaskan fokus halaman."
                      required
                      allowDragResize={true}
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* Tag & Badge (EN) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          Top Tag Label (EN)
                        </label>
                        <FieldTranslateButton
                          sourceLang="en"
                          isLoading={activeTranslatingField === "tag"}
                          onClick={() =>
                            translateSingleField("tag", tagEn, "en", setTagId, "badge")
                          }
                        />
                      </div>
                      <Input
                        placeholder={fallback.tag || "e.g. Ethos & Capabilities"}
                        value={tagEn}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTagEn(val);
                          debouncedTranslateField("tag", val, "en", setTagId, "badge");
                        }}
                        helperText="Small uppercase tag label above the main heading."
                      />
                    </div>

                    {hasBadge && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                            Pill Badge Status (EN)
                          </label>
                          <FieldTranslateButton
                            sourceLang="en"
                            isLoading={activeTranslatingField === "badge"}
                            onClick={() =>
                              translateSingleField("badge", badgeEn, "en", setBadgeId, "badge")
                            }
                          />
                        </div>
                        <Input
                          placeholder={fallback.badge || "e.g. 4-Stage Iterative Framework"}
                          value={badgeEn}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBadgeEn(val);
                            debouncedTranslateField("badge", val, "en", setBadgeId, "badge");
                          }}
                          helperText="Status badge text rendered beside the tag."
                        />
                      </div>
                    )}
                  </div>

                  {/* Heading (EN) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Main Heading (EN) <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {headingEn.length} chars
                        </span>
                        <FieldTranslateButton
                          sourceLang="en"
                          isLoading={activeTranslatingField === "heading"}
                          onClick={() =>
                            translateSingleField("heading", headingEn, "en", setHeadingId, "heading")
                          }
                        />
                      </div>
                    </div>
                    <Input
                      placeholder={fallback.heading || "Enter main page heading..."}
                      value={headingEn}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeadingEn(val);
                        debouncedTranslateField("heading", val, "en", setHeadingId, "heading");
                      }}
                      helperText="The primary large title (H1) visible on the page."
                      required
                    />
                  </div>

                  {/* Subheading (EN) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Sub Header / Narrative Description (EN) <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {descEn.length} chars
                        </span>
                        <FieldTranslateButton
                          sourceLang="en"
                          isLoading={activeTranslatingField === "desc"}
                          onClick={() =>
                            translateSingleField("desc", descEn, "en", setDescId, "subheading")
                          }
                        />
                      </div>
                    </div>
                    <Textarea
                      placeholder={fallback.subheading || "Enter intro paragraph..."}
                      value={descEn}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDescEn(val);
                        debouncedTranslateField("desc", val, "en", setDescId, "subheading");
                      }}
                      rows={4}
                      helperText="Supporting narrative beneath the main headline."
                      required
                      allowDragResize={true}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* === RIGHT COLUMN: Live Header Simulator & Health Check (5 Cols) === */}
          <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-2">
            
            {/* Live Browser Simulator Card */}
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 text-white shadow-xl overflow-hidden flex flex-col">
              {/* Simulator Browser Top Bar */}
              <div className="px-3.5 py-2.5 bg-zinc-950/80 border-b border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                  <span className="text-[10px] font-mono text-zinc-400 ml-2">
                    horizon.dev/{pageKey}
                  </span>
                </div>

                {/* Preview Language Toggle */}
                <div className="flex items-center bg-zinc-900 border border-zinc-700/60 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("id")}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${
                      previewTab === "id"
                        ? "bg-purple-600 text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("en")}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${
                      previewTab === "en"
                        ? "bg-purple-600 text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              {/* Simulator Content Canvas */}
              <div className="p-5 sm:p-6 bg-gradient-to-b from-[#18181b] via-[#121215] to-[#0d0d0f] flex flex-col gap-3 min-h-[220px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-bold text-purple-400 uppercase tracking-widest">
                    {previewTag || "LABEL TAG"}
                  </span>
                  {hasBadge && previewBadge && (
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-semibold border border-purple-500/30">
                      {previewBadge}
                    </span>
                  )}
                </div>

                <h3 className="font-geist text-lg sm:text-xl font-extrabold text-white leading-snug tracking-tight">
                  {previewHeading || "Judul Utama Halaman..."}
                </h3>

                <p className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed">
                  {previewDesc || "Deskripsi sub-header pengantar halaman..."}
                </p>

                <div className="mt-auto pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-500">
                  <span className="flex items-center gap-1 text-purple-400">
                    <Eye className="w-3 h-3" />
                    <span>Live Preview ({previewTab.toUpperCase()})</span>
                  </span>
                  <span className="font-mono">{displayTitle}</span>
                </div>
              </div>
            </div>

            {/* Bilingual Health & Completeness Checklist Card */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#141418] border border-zinc-200/90 dark:border-white/10 flex flex-col gap-2.5">
              <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" />
                Status Kelengkapan Dwibahasa
              </span>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* ID Status */}
                <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
                  isIdComplete
                    ? "bg-emerald-500/5 border-emerald-500/25 text-emerald-800 dark:text-emerald-300"
                    : "bg-amber-500/5 border-amber-500/25 text-amber-800 dark:text-amber-300"
                }`}>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🇮🇩</span>
                    <span className="font-medium">Indonesia</span>
                  </div>
                  {isIdComplete ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                      Lengkap
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300">
                      Perlu Diisi
                    </span>
                  )}
                </div>

                {/* EN Status */}
                <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
                  isEnComplete
                    ? "bg-emerald-500/5 border-emerald-500/25 text-emerald-800 dark:text-emerald-300"
                    : "bg-amber-500/5 border-amber-500/25 text-amber-800 dark:text-amber-300"
                }`}>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🇬🇧</span>
                    <span className="font-medium">English</span>
                  </div>
                  {isEnComplete ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                      Lengkap
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300">
                      Perlu Diisi
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">
                💡 Header yang memiliki kedua bahasa memastikan pengunjung internasional maupun lokal mendapatkan pengalaman navigasi yang konsisten.
              </p>
            </div>

          </div>
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="flex items-center justify-between pt-5 mt-6 border-t border-zinc-200/90 dark:border-white/10">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Perubahan tersimpan langsung mempengaruhi header publik.</span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isPending}
              className="cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleSave}
              isLoading={isPending}
              leftIcon={<Sparkles className="w-4 h-4" />}
              className="cursor-pointer font-semibold shadow-xs"
            >
              Simpan Perubahan
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default PageHeaderModal;
