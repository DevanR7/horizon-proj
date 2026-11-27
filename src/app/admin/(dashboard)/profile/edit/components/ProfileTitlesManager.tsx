"use client";

import React from "react";
import { Briefcase, Plus, X, ArrowUp, ArrowDown, Star, Info } from "lucide-react";
import { Button, Input, Chip } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { ProfileTitleItem, serializeProfileTitles } from "@/lib/profile-titles";
import { cn } from "@/lib/utils";

interface ProfileTitlesManagerProps {
  titles: ProfileTitleItem[];
  setTitles: React.Dispatch<React.SetStateAction<ProfileTitleItem[]>>;
  newTitleInput: string;
  setNewTitleInput: (val: string) => void;
  newTitleIsHeadline: boolean;
  setNewTitleIsHeadline: (val: boolean) => void;
  handleAddTitle: (titleText?: string, isHeadline?: boolean) => void;
  handleToggleHeadline: (idx: number) => void;
  handleRemoveTitle: (idx: number) => void;
  handleMoveTitle: (idx: number, direction: "up" | "down") => void;
  setPreviewTitle: (val: string) => void;
}

const TITLE_SUGGESTIONS = [
  "Systems Analyst & Solution Architect",
  "Digital Marketing & Growth Strategist",
  "Creative Technologist & UI Engineer",
  "Full-Stack Web Developer",
  "Content & Brand Strategist",
  "Product & Workflow Consultant",
];

export function ProfileTitlesManager({
  titles,
  newTitleInput,
  setNewTitleInput,
  newTitleIsHeadline,
  setNewTitleIsHeadline,
  handleAddTitle,
  handleToggleHeadline,
  handleRemoveTitle,
  handleMoveTitle,
}: ProfileTitlesManagerProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  const headlineCount = titles.filter((t) => t.isHeadline).length;

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200/90 dark:border-[#27272a] flex flex-col gap-4.5 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
        <div>
          <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2 font-geist">
            <Briefcase className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            {pDict.titlesHeading}
          </span>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-1 leading-relaxed">
            {pDict.titlesDesc}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <span className="text-[10px] font-sans text-sky-700 dark:text-sky-300 bg-sky-100/80 dark:bg-sky-950/60 px-2.5 py-1 rounded-full font-semibold border border-sky-300 dark:border-sky-800">
            {headlineCount} Tampil di Headline
          </span>
          <span className="text-[10px] font-sans text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full font-medium border border-zinc-200 dark:border-zinc-700">
            {titles.length} Total
          </span>
        </div>
      </div>

      {/* Explanatory Banner */}
      <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/50 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px] sm:text-xs">
          Gelar dengan status{" "}
          <strong className="font-semibold text-sky-700 dark:text-sky-300">
            Headline On
          </strong>{" "}
          akan dirotasi pada headline hero beranda. Jika hanya 1 yang aktif, headline akan tampil tenang tanpa animasi berputar. Semua spesialisasi tetap tampil di halaman profil dan About.
        </p>
      </div>

      {/* Hidden input to pass serialized JSON to Server Action */}
      <input type="hidden" name="title" value={serializeProfileTitles(titles)} />

      {/* Active Titles List with On/Off Headline Toggle, Reorder & Delete */}
      <div className="flex flex-col gap-2 pt-1">
        {titles.map((t, idx) => (
          <div
            key={t.id || idx}
            className={cn(
              "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-white dark:bg-[#18181b] border shadow-xs text-xs transition-all",
              t.isHeadline
                ? "border-sky-300/80 dark:border-sky-800/70 bg-sky-50/20 dark:bg-sky-950/20"
                : "border-zinc-200 dark:border-[#27272a] opacity-80"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-5 h-5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-mono font-semibold text-zinc-600 dark:text-zinc-300 flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="font-sans font-medium text-zinc-900 dark:text-zinc-100 break-words">
                {t.title}
              </span>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800/80">
              {/* Toggle Headline Feature Button */}
              <button
                type="button"
                onClick={() => handleToggleHeadline(idx)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer border",
                  t.isHeadline
                    ? "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-700 shadow-2xs hover:bg-sky-100 dark:hover:bg-sky-900/60"
                    : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:text-zinc-700 dark:hover:text-zinc-200"
                )}
                title={
                  t.isHeadline
                    ? "Klik untuk nonaktifkan dari Headline Hero"
                    : "Klik untuk tampilkan di Headline Hero"
                }
              >
                <Star
                  className={cn(
                    "w-3 h-3",
                    t.isHeadline
                      ? "fill-sky-500 text-sky-500 dark:fill-sky-400 dark:text-sky-400"
                      : "text-zinc-400"
                  )}
                />
                <span>{t.isHeadline ? "Headline On" : "Headline Off"}</span>
              </button>

              <div className="flex items-center gap-1 pl-1.5 border-l border-zinc-200 dark:border-zinc-700/60">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleMoveTitle(idx, "up")}
                    className="p-1 hover:text-sky-600 text-zinc-400 transition-colors cursor-pointer"
                    title="Pindah ke Atas"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                )}
                {idx < titles.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleMoveTitle(idx, "down")}
                    className="p-1 hover:text-sky-600 text-zinc-400 transition-colors cursor-pointer"
                    title="Pindah ke Bawah"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveTitle(idx)}
                  className="p-1 hover:text-rose-500 text-zinc-400 transition-colors ml-0.5 cursor-pointer"
                  title="Hapus Spesialisasi"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Title Input */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
        <div className="flex-1">
          <Input
            value={newTitleInput}
            onChange={(e) => setNewTitleInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddTitle();
              }
            }}
            placeholder={pDict.placeholderNewTitle}
            className="w-full"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={newTitleIsHeadline}
              onChange={(e) => setNewTitleIsHeadline(e.target.checked)}
              className="rounded text-sky-600 focus:ring-sky-500 w-3.5 h-3.5"
            />
            <span className="text-[11px] whitespace-nowrap">Headline On</span>
          </label>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleAddTitle()}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {pDict.btnAddTitle}
          </Button>
        </div>
      </div>

      {/* Quick Suggestions Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] text-zinc-400 font-sans mr-1">
          {pDict.quickSuggestions}
        </span>
        {TITLE_SUGGESTIONS.map((item, idx) => {
          const isAdded = titles.some((t) => t.title === item);
          return (
            <Chip
              key={idx}
              prefix={isAdded ? "✓" : "+"}
              label={item}
              variant={isAdded ? "primary" : "zinc"}
              size="xs"
              onClick={() => {
                if (!isAdded) {
                  handleAddTitle(item, true);
                }
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default ProfileTitlesManager;
