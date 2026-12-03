"use client";

import React, { useState } from "react";
import { Sliders, RefreshCw, Eye, ExternalLink, Languages } from "lucide-react";
import {
  Input,
  Button,
  toast,
  Switch,
  RichTextEditor,
  RichTextContent,
} from "@/components/ui";
import { ProfileData } from "../types";
import { useLanguage } from "@/context/LanguageContext";
import { useSmartTranslate } from "@/app/admin/(dashboard)/pillars-process/hooks/useSmartTranslate";
import { FieldTranslateButton } from "@/app/admin/(dashboard)/pillars-process/components/FieldTranslateButton";

const DEFAULT_EN_HEADING = "From multimedia craft and robotics to production ERP engineering.";
const DEFAULT_EN_DESC =
  "A chronological record of full-stack web engineering, enterprise workflow digitalization, Cum Laude academic honors in Information Systems, and student leadership.";

const DEFAULT_ID_HEADING = "Dari fondasi multimedia dan robotika menuju rekayasa sistem ERP produksi.";
const DEFAULT_ID_DESC =
  "Rekam jejak kronologis pengembangan web full-stack, digitalisasi alur kerja bisnis, pencapaian akademik Cum Laude (IPK 3,93), serta kepemimpinan organisasi mahasiswa.";

interface ProfileExperienceTabProps {
  profile: ProfileData | null;
}

export function ProfileExperienceTab({ profile }: ProfileExperienceTabProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  const [langTab, setLangTab] = useState<"id" | "en">("id");

  // Local state for live preview and values
  const [headingEn, setHeadingEn] = useState(profile?.experienceHeading || "");
  const [headingId, setHeadingId] = useState(profile?.experienceHeadingId || "");
  const [descEn, setDescEn] = useState(profile?.experienceDesc || "");
  const [descId, setDescId] = useState(profile?.experienceDescId || "");

  // Smart Translation Hook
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

  const handleResetDefaults = () => {
    if (langTab === "id") {
      setHeadingId(DEFAULT_ID_HEADING);
      setDescId(DEFAULT_ID_DESC);
      toast.info(pDict.toastResetId);
    } else {
      setHeadingEn(DEFAULT_EN_HEADING);
      setDescEn(DEFAULT_EN_DESC);
      toast.info(pDict.toastResetEn);
    }
  };

  const activePreviewHeading =
    langTab === "id"
      ? headingId || DEFAULT_ID_HEADING
      : headingEn || DEFAULT_EN_HEADING;

  const activePreviewDesc =
    langTab === "id"
      ? descId || DEFAULT_ID_DESC
      : descEn || DEFAULT_EN_DESC;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn font-sans">
      {/* Hidden input fields that sync with the parent form */}
      <input type="hidden" name="experienceHeading" value={headingEn} />
      <input type="hidden" name="experienceHeadingId" value={headingId} />
      <input type="hidden" name="experienceDesc" value={descEn} />
      <input type="hidden" name="experienceDescId" value={descId} />

      {/* Info Banner */}
      <div className="p-4 rounded-xl bg-[#800020]/8 dark:bg-[#800020]/20 border border-[#800020]/20 dark:border-[#ffb2b6]/25 flex items-start gap-3.5 text-xs text-zinc-900 dark:text-zinc-100">
        <div className="w-8 h-8 rounded-lg bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 border border-[#800020]/20">
          <Sliders className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-zinc-900 dark:text-white font-geist">
            {pDict.expHeaderTitle}
          </p>
          <p className="text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed">
            {pDict.expHeaderDesc}
          </p>
        </div>
      </div>

      {/* Language Switcher & Default Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/90 dark:border-[#27272a] pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLangTab("id")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              langTab === "id"
                ? "bg-[#800020] text-white shadow-xs"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-[11px] opacity-80">ID</span>
              <span>Bahasa Indonesia</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setLangTab("en")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              langTab === "en"
                ? "bg-[#800020] text-white shadow-xs"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-[11px] opacity-80">EN</span>
              <span>English</span>
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-[#800020] dark:text-zinc-400 dark:hover:text-[#ffb2b6] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{pDict.btnResetDefaults}</span>
        </button>
      </div>

      {/* Smart Real-time Translation Toolbar */}
      <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0">
            <Languages className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-zinc-900 dark:text-white">
                Penerjemah Otomatis
              </span>
              <span className="text-[10px] font-mono text-zinc-400 font-medium">
                ID ⇄ EN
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
            <label htmlFor="exp-auto-sync" className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
              Auto-Sync
            </label>
            <Switch
              id="exp-auto-sync"
              checked={autoTranslate}
              onChange={setAutoTranslate}
              size="sm"
              
            />
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isTranslating}
            leftIcon={<Languages className="w-3.5 h-3.5 text-zinc-400" />}
            onClick={() => {
              if (langTab === "id") {
                translateAllFields(
                  [
                    { key: "heading", text: headingId, fieldType: "heading" },
                    { key: "desc", text: descId, fieldType: "subheading" },
                  ],
                  "id",
                  (map) => {
                    if (map.heading !== undefined) setHeadingEn(map.heading);
                    if (map.desc !== undefined) setDescEn(map.desc);
                  }
                );
              } else {
                translateAllFields(
                  [
                    { key: "heading", text: headingEn, fieldType: "heading" },
                    { key: "desc", text: descEn, fieldType: "subheading" },
                  ],
                  "en",
                  (map) => {
                    if (map.heading !== undefined) setHeadingId(map.heading);
                    if (map.desc !== undefined) setDescId(map.desc);
                  }
                );
              }
            }}
            className="h-8 px-3 text-xs font-medium border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 rounded-lg cursor-pointer shrink-0 whitespace-nowrap"
          >
            {langTab === "id" ? "Terjemahkan Semua ke EN" : "Terjemahkan Semua ke ID"}
          </Button>
        </div>
      </div>

      {/* Inputs Form */}
      {langTab === "id" ? (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {pDict.labelExpHeadingId}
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
              value={headingId}
              onChange={(e) => {
                const val = e.target.value;
                setHeadingId(val);
                debouncedTranslateField("heading", val, "id", setHeadingEn, "heading");
              }}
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
                {pDict.labelExpSubHeaderId}
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium">
                  Teks di bawah judul utama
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
            <RichTextEditor
              value={descId}
              onChange={(val) => {
                setDescId(val);
                debouncedTranslateField("desc", val, "id", setDescEn, "subheading");
              }}
              placeholder={DEFAULT_ID_DESC}
              minHeight={96}
              maxHeight={260}
              helperText={`Default: ${DEFAULT_ID_DESC}`}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {pDict.labelExpHeadingEn}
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
              value={headingEn}
              onChange={(e) => {
                const val = e.target.value;
                setHeadingEn(val);
                debouncedTranslateField("heading", val, "en", setHeadingId, "heading");
              }}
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
                {pDict.labelExpSubHeaderEn}
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium">
                  &ldquo;A chronological timeline...&rdquo;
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
            <RichTextEditor
              value={descEn}
              onChange={(val) => {
                setDescEn(val);
                debouncedTranslateField("desc", val, "en", setDescId, "subheading");
              }}
              placeholder={DEFAULT_EN_DESC}
              minHeight={96}
              maxHeight={260}
              helperText={`Default: ${DEFAULT_EN_DESC}`}
            />
          </div>
        </div>
      )}

      {/* Live Preview Box */}
      <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/90 dark:border-[#27272a] space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 pb-2 border-b border-zinc-200/60 dark:border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Eye className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
            <span>{pDict.livePreviewExpTitle} ({langTab === "id" ? "Bahasa Indonesia" : "English"})</span>
          </div>
          <a
            href="/experience"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline"
          >
            <span>{pDict.openExperience}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="space-y-2">
          <span className="font-geist font-semibold text-[11px] text-[#800020] dark:text-[#ffb2b6] uppercase tracking-widest block">
            {langTab === "id" ? "REKAM JEJAK & FONDASI" : "TRACK RECORD & FOUNDATIONS"}
          </span>
          <h3 className="font-geist text-lg sm:text-xl font-bold text-zinc-900 dark:text-white leading-snug">
            {activePreviewHeading}
          </h3>
          <div className="p-3.5 rounded-xl bg-[#800020]/5 dark:bg-[#800020]/15 border border-[#800020]/20 dark:border-[#ffb2b6]/20">
            <span className="text-[10px] font-semibold text-[#800020] dark:text-[#ffb2b6] uppercase tracking-wider block mb-1">
              {pDict.activeSubHeaderLabel}
            </span>
            <RichTextContent
              content={activePreviewDesc}
              defaultAlign="left"
              hyphenatePlain={false}
              className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-light"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileExperienceTab;
