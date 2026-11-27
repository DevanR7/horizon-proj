"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  Sliders,
  Languages,
  RefreshCw,
  Eye,
  CheckCircle2,
  Loader2,
  Check,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
  RichTextEditor,
  RichTextContent,
  toast,
  Switch,
  Tooltip,
} from "@/components/ui";
import { stripHtml } from "@/lib/utils";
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
  hasBadge?: boolean; // Deprecated, preserved for backward compatibility
  hasTag?: boolean;
}

export function PageHeaderModal({
  isOpen,
  onClose,
  pageKey,
  pageTitle,
  initialHeader,
  onSuccess,
  hasTag = pageKey !== "projects" && pageKey !== "case-studies" && pageKey !== "certificates",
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

  // Form states (Tag, Heading, Subheading/Desc)
  const [headingEn, setHeadingEn] = useState(initialHeader.heading || "");
  const [headingId, setHeadingId] = useState(initialHeader.headingId || "");
  const [descEn, setDescEn] = useState(initialHeader.subheading || "");
  const [descId, setDescId] = useState(initialHeader.subheadingId || "");
  const [tagEn, setTagEn] = useState(initialHeader.tag || "");
  const [tagId, setTagId] = useState(initialHeader.tagId || "");

  useEffect(() => {
    if (isOpen) {
      setHeadingEn(initialHeader.heading || fallback.heading || "");
      setHeadingId(initialHeader.headingId || fallback.headingId || "");
      setDescEn(initialHeader.subheading || fallback.subheading || "");
      setDescId(initialHeader.subheadingId || fallback.subheadingId || "");
      setTagEn(initialHeader.tag || fallback.tag || "");
      setTagId(initialHeader.tagId || fallback.tagId || "");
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
      toast.info("Teks Bahasa Indonesia direset ke default template.");
    } else {
      setHeadingEn(fallback.heading || "");
      setDescEn(fallback.subheading || "");
      setTagEn(fallback.tag || "");
      toast.info("Teks English direset ke default template.");
    }
  };

  const handleSave = () => {
    startTransition(async () => {
      const payload: PageHeaderItem = {
        pageKey,
        tag: hasTag ? (tagEn.trim() || null) : null,
        tagId: hasTag ? (tagId.trim() || null) : null,
        heading: headingEn.trim() || null,
        headingId: headingId.trim() || null,
        subheading: stripHtml(descEn).trim() ? descEn.trim() : null,
        subheadingId: stripHtml(descId).trim() ? descId.trim() : null,
        badge: null,
        badgeId: null,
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
  const previewDesc =
    previewTab === "id"
      ? (stripHtml(descId).trim() ? descId : descEn)
      : (stripHtml(descEn).trim() ? descEn : descId);
  const previewTag = previewTab === "id" ? (tagId || tagEn) : (tagEn || tagId);

  const isIdComplete = Boolean(headingId.trim() && stripHtml(descId).trim());
  const isEnComplete = Boolean(headingEn.trim() && stripHtml(descEn).trim());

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
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-zinc-900 dark:text-white font-geist text-base sm:text-lg">
                Kustomisasi Header & Sub Header
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 font-medium">
                /{pageKey}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
              Kelola judul utama, deskripsi naratif, dan label kategori dalam dwibahasa (ID / EN).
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
            <div className="flex items-center justify-between gap-3 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  onClick={() => setLangTab("id")}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer select-none ${
                    langTab === "id"
                      ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold shadow-xs border border-zinc-200/80 dark:border-zinc-700"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium"
                  }`}
                >
                  <span className="font-mono font-bold text-[11px] text-zinc-500 dark:text-zinc-400">ID</span>
                  <span>Bahasa Indonesia</span>
                  {isIdComplete && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Konten ID Lengkap" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLangTab("en")}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer select-none ${
                    langTab === "en"
                      ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold shadow-xs border border-zinc-200/80 dark:border-zinc-700"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium"
                  }`}
                >
                  <span className="font-mono font-bold text-[11px] text-zinc-500 dark:text-zinc-400">EN</span>
                  <span>English</span>
                  {isEnComplete && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Konten EN Lengkap" />
                  )}
                </button>
              </div>

              <Tooltip content="Reset teks ke template default" side="top">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetToDefault}
                  leftIcon={<RefreshCw className="w-3 h-3 text-zinc-400" />}
                  className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 h-7 px-2.5 rounded-lg shrink-0"
                >
                  Reset Default
                </Button>
              </Tooltip>
            </div>

            {/* Translation Utility Bar (Quiet & Informational - Anti AI Slop) */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0">
                  <Languages className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                      Penerjemah Otomatis
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 font-medium">
                      ID ⇄ EN
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    {isTranslating ? (
                      <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-medium">
                        <Loader2 className="w-3 h-3 animate-spin text-zinc-500" />
                        <span>Menerjemahkan teks...</span>
                      </span>
                    ) : lastSyncedAt ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Tersinkronisasi ({sourceEngine === "gemini" ? "AI" : "Kamus EYD"})</span>
                      </span>
                    ) : autoTranslate ? (
                      <span>Sinkron otomatis aktif saat mengetik</span>
                    ) : (
                      <span>Mode manual via tombol terjemahan</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Controls Group: Auto-Sync Switch + Batch Button neatly clustered */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <div className="h-8 flex items-center gap-2 px-2.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shrink-0">
                  <label htmlFor="header-auto-sync" className="text-xs font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer select-none">
                    Auto-Sync
                  </label>
                  <Switch
                    id="header-auto-sync"
                    checked={autoTranslate}
                    onChange={setAutoTranslate}
                    size="sm"
                  />
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<Languages className="w-3.5 h-3.5 text-zinc-400" />}
                  disabled={isTranslating}
                  onClick={() => {
                    if (langTab === "id") {
                      const fieldsToTranslate = [
                        ...(hasTag ? [{ key: "tag", text: tagId, fieldType: "badge" as const }] : []),
                        { key: "heading", text: headingId, fieldType: "heading" as const },
                        { key: "desc", text: descId, fieldType: "subheading" as const },
                      ];
                      translateAllFields(
                        fieldsToTranslate,
                        "id",
                        (map) => {
                          if (map.tag !== undefined) setTagEn(map.tag);
                          if (map.heading !== undefined) setHeadingEn(map.heading);
                          if (map.desc !== undefined) setDescEn(map.desc);
                        }
                      );
                    } else {
                      const fieldsToTranslate = [
                        ...(hasTag ? [{ key: "tag", text: tagEn, fieldType: "badge" as const }] : []),
                        { key: "heading", text: headingEn, fieldType: "heading" as const },
                        { key: "desc", text: descEn, fieldType: "subheading" as const },
                      ];
                      translateAllFields(
                        fieldsToTranslate,
                        "en",
                        (map) => {
                          if (map.tag !== undefined) setTagId(map.tag);
                          if (map.heading !== undefined) setHeadingId(map.heading);
                          if (map.desc !== undefined) setDescId(map.desc);
                        }
                      );
                    }
                  }}
                  className="h-8 px-3 text-xs font-medium border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {langTab === "id" ? "Terjemahkan Semua ke EN" : "Terjemahkan Semua ke ID"}
                </Button>
              </div>
            </div>

            {/* Inputs Section */}
            <div className="space-y-4">
              {langTab === "id" ? (
                <>
                  {/* Tag (ID) - Conditional on hasTag */}
                  {hasTag && (
                    <div>
                      <div className="min-h-[24px] flex items-center justify-between mb-1.5 gap-2">
                        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                          Label Tag (ID)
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
                  )}

                  {/* Heading (ID) */}
                  <div>
                    <div className="min-h-[24px] flex items-center justify-between mb-1.5 gap-2">
                      <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 min-w-0">
                        <span className="truncate">Judul Utama / Heading (ID)</span>
                        <span className="text-rose-500 shrink-0">*</span>
                        <span className="text-[10px] text-zinc-400 font-mono font-normal shrink-0">
                          ({headingId.length} kar)
                        </span>
                      </label>
                      <FieldTranslateButton
                        sourceLang="id"
                        isLoading={activeTranslatingField === "heading"}
                        onClick={() =>
                          translateSingleField("heading", headingId, "id", setHeadingEn, "heading")
                        }
                      />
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
                    <div className="min-h-[24px] flex items-center justify-between mb-1.5 gap-2">
                      <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 min-w-0">
                        <span className="truncate">Sub Header / Deskripsi (ID)</span>
                        <span className="text-rose-500 shrink-0">*</span>
                        <span className="text-[10px] text-zinc-400 font-mono font-normal shrink-0">
                          ({stripHtml(descId).length} kar)
                        </span>
                      </label>
                      <FieldTranslateButton
                        sourceLang="id"
                        isLoading={activeTranslatingField === "desc"}
                        onClick={() =>
                          translateSingleField("desc", descId, "id", setDescEn, "subheading")
                        }
                      />
                    </div>
                    <RichTextEditor
                      placeholder={fallback.subheadingId || "Masukkan paragraf pengantar halaman..."}
                      value={descId}
                      onChange={(val) => {
                        setDescId(val);
                        debouncedTranslateField("desc", val, "id", setDescEn, "subheading");
                      }}
                      minHeight={108}
                      maxHeight={260}
                      helperText="Deskripsi narasi di bawah judul utama yang menjelaskan fokus halaman."
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* Tag (EN) - Conditional on hasTag */}
                  {hasTag && (
                    <div>
                      <div className="min-h-[24px] flex items-center justify-between mb-1.5 gap-2">
                        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate">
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
                  )}

                  {/* Heading (EN) */}
                  <div>
                    <div className="min-h-[24px] flex items-center justify-between mb-1.5 gap-2">
                      <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 min-w-0">
                        <span className="truncate">Main Heading (EN)</span>
                        <span className="text-rose-500 shrink-0">*</span>
                        <span className="text-[10px] text-zinc-400 font-mono font-normal shrink-0">
                          ({headingEn.length} chars)
                        </span>
                      </label>
                      <FieldTranslateButton
                        sourceLang="en"
                        isLoading={activeTranslatingField === "heading"}
                        onClick={() =>
                          translateSingleField("heading", headingEn, "en", setHeadingId, "heading")
                        }
                      />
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
                    <div className="min-h-[24px] flex items-center justify-between mb-1.5 gap-2">
                      <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 min-w-0">
                        <span className="truncate">Sub Header / Narrative Description (EN)</span>
                        <span className="text-rose-500 shrink-0">*</span>
                        <span className="text-[10px] text-zinc-400 font-mono font-normal shrink-0">
                          ({stripHtml(descEn).length} chars)
                        </span>
                      </label>
                      <FieldTranslateButton
                        sourceLang="en"
                        isLoading={activeTranslatingField === "desc"}
                        onClick={() =>
                          translateSingleField("desc", descEn, "en", setDescId, "subheading")
                        }
                      />
                    </div>
                    <RichTextEditor
                      placeholder={fallback.subheading || "Enter intro paragraph..."}
                      value={descEn}
                      onChange={(val) => {
                        setDescEn(val);
                        debouncedTranslateField("desc", val, "en", setDescId, "subheading");
                      }}
                      minHeight={108}
                      maxHeight={260}
                      helperText="Supporting narrative beneath the main headline."
                      required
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

                {/* Preview Language Toggle (ISO Standard) */}
                <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-md p-0.5 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("id")}
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      previewTab === "id"
                        ? "bg-zinc-700 text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("en")}
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      previewTab === "en"
                        ? "bg-zinc-700 text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              {/* Simulator Content Canvas */}
              <div className="p-5 sm:p-6 bg-gradient-to-b from-[#18181b] via-[#121215] to-[#0d0d0f] flex flex-col gap-3 min-h-[220px]">
                {hasTag && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
                      {previewTag || "LABEL TAG"}
                    </span>
                  </div>
                )}

                <h3 className="font-geist text-lg sm:text-xl font-extrabold text-white leading-snug tracking-tight">
                  {previewHeading || "Judul Utama Halaman..."}
                </h3>

                <RichTextContent
                  content={previewDesc || "Deskripsi sub-header pengantar halaman..."}
                  defaultAlign="left"
                  hyphenatePlain={false}
                  className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed"
                />

                <div className="mt-auto pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-500">
                  <span className="flex items-center gap-1 text-zinc-400">
                    <Eye className="w-3 h-3" />
                    <span>Live Preview ({previewTab.toUpperCase()})</span>
                  </span>
                  <span className="font-mono">{displayTitle}</span>
                </div>
              </div>
            </div>

            {/* Bilingual Health & Completeness Checklist Card (Quiet & Clean - Anti AI Slop) */}
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Status Kelengkapan Dwibahasa</span>
                </span>
                <span className="text-[10px] font-mono text-zinc-400">ISO 639-1</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* ID Status */}
                <div className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-[11px] text-zinc-500">ID</span>
                    <span className="font-medium text-xs text-zinc-800 dark:text-zinc-200">Indonesia</span>
                  </div>
                  {isIdComplete ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      Lengkap
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      Perlu Diisi
                    </span>
                  )}
                </div>

                {/* EN Status */}
                <div className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-[11px] text-zinc-500">EN</span>
                    <span className="font-medium text-xs text-zinc-800 dark:text-zinc-200">English</span>
                  </div>
                  {isEnComplete ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      Lengkap
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      Perlu Diisi
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-normal">
                Header dwibahasa memastikan pengunjung internasional maupun lokal melihat konten yang relevan.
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
              leftIcon={<Check className="w-4 h-4" />}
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
