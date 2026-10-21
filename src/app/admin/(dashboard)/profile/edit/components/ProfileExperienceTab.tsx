"use client";

import React, { useState } from "react";
import { Sliders, RefreshCw, Eye, ExternalLink, Sparkles } from "lucide-react";
import { Input, Button, toast, Switch } from "@/components/ui";
import { ProfileData } from "../types";
import { useLanguage } from "@/context/LanguageContext";
import { useSmartTranslate } from "@/app/admin/(dashboard)/pillars-process/hooks/useSmartTranslate";
import { FieldTranslateButton } from "@/app/admin/(dashboard)/pillars-process/components/FieldTranslateButton";

const DEFAULT_EN_HEADING = "Production engineering & academic foundations built with discipline.";
const DEFAULT_EN_DESC =
  "A chronological timeline of hands-on software development, systems architecture, and academic milestones.";

const DEFAULT_ID_HEADING = "Pengalaman rekayasa sistem produksi & pondasi akademik yang teruji.";
const DEFAULT_ID_DESC =
  "Linimasa kronologis perjalanan pengembangan perangkat lunak, arsitektur sistem, dan capaian akademik.";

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
            🇮🇩 Bahasa Indonesia (ID)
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
            🇬🇧 English (EN)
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
            <label htmlFor="exp-auto-sync" className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
              Auto-Sync
            </label>
            <Switch
              id="exp-auto-sync"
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
            className="text-xs h-7.5 px-2.5 gap-1.5 border-purple-500/20 text-purple-700 dark:text-purple-300 hover:bg-purple-500/10 rounded-lg cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-purple-500" />
            <span>
              {langTab === "id" ? "Translate ID ➜ EN" : "Translate EN ➜ ID"}
            </span>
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
            <textarea
              value={descId}
              onChange={(e) => {
                const val = e.target.value;
                setDescId(val);
                debouncedTranslateField("desc", val, "id", setDescEn, "subheading");
              }}
              placeholder={DEFAULT_ID_DESC}
              rows={3}
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#800020]/25 transition-all resize-none"
            />
            <p className="text-[11px] text-zinc-400 mt-1">
              Default: <em>{DEFAULT_ID_DESC}</em>
            </p>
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
            <textarea
              value={descEn}
              onChange={(e) => {
                const val = e.target.value;
                setDescEn(val);
                debouncedTranslateField("desc", val, "en", setDescId, "subheading");
              }}
              placeholder={DEFAULT_EN_DESC}
              rows={3}
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#800020]/25 transition-all resize-none"
            />
            <p className="text-[11px] text-zinc-400 mt-1">
              Default: <em>{DEFAULT_EN_DESC}</em>
            </p>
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
            TRACK RECORD &amp; PATHWAY
          </span>
          <h3 className="font-geist text-lg sm:text-xl font-bold text-zinc-900 dark:text-white leading-snug">
            {activePreviewHeading}
          </h3>
          <div className="p-3.5 rounded-xl bg-[#800020]/5 dark:bg-[#800020]/15 border border-[#800020]/20 dark:border-[#ffb2b6]/20">
            <span className="text-[10px] font-semibold text-[#800020] dark:text-[#ffb2b6] uppercase tracking-wider block mb-1">
              {pDict.activeSubHeaderLabel}
            </span>
            <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
              {activePreviewDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileExperienceTab;
