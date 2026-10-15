"use client";

import React from "react";
import { Sparkles, Plus, X, ArrowUp, ArrowDown } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileTitlesManagerProps {
  titles: string[];
  setTitles: (titles: string[]) => void;
  newTitleInput: string;
  setNewTitleInput: (val: string) => void;
  handleAddTitle: () => void;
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
  setTitles,
  newTitleInput,
  setNewTitleInput,
  handleAddTitle,
  handleRemoveTitle,
  handleMoveTitle,
  setPreviewTitle,
}: ProfileTitlesManagerProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200/90 dark:border-[#27272a] flex flex-col gap-4.5 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
        <div>
          <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2 font-geist">
            <Sparkles className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            {pDict.titlesHeading}
          </span>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-1 leading-relaxed">
            {pDict.titlesDesc}
          </p>
        </div>
        <span className="text-[10px] font-sans text-[#800020] dark:text-[#ffb2b6] bg-[#800020]/10 dark:bg-[#ffb2b6]/10 px-2.5 py-1 rounded-full self-start sm:self-auto shrink-0 font-semibold border border-[#800020]/20">
          {titles.length} {pDict.titlesActiveCount}
        </span>
      </div>

      {/* Hidden input to pass to Server Action */}
      <input type="hidden" name="title" value={titles.join(" // ")} />

      {/* Active Titles Badges with Reorder & Delete */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        {titles.map((t, idx) => (
          <div
            key={idx}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs text-xs font-medium text-zinc-800 dark:text-zinc-200 group hover:border-[#800020]/40 transition-all"
          >
            <span className="w-4.5 h-4.5 rounded-full bg-[#800020]/15 text-[10px] font-geist font-bold text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center">
              {idx + 1}
            </span>
            <span className="font-sans">{t}</span>

            <div className="flex items-center gap-1 ml-1.5 pl-1.5 border-l border-zinc-200 dark:border-zinc-700/60">
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => handleMoveTitle(idx, "up")}
                  className="p-1 hover:text-[#800020] text-zinc-400 transition-colors cursor-pointer"
                  title="Pindah ke Urutan Sebelumnya"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
              )}
              {idx < titles.length - 1 && (
                <button
                  type="button"
                  onClick={() => handleMoveTitle(idx, "down")}
                  className="p-1 hover:text-[#800020] text-zinc-400 transition-colors cursor-pointer"
                  title="Pindah ke Urutan Berikutnya"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemoveTitle(idx)}
                className="p-1 hover:text-rose-500 text-zinc-400 transition-colors ml-0.5 cursor-pointer"
                title="Hapus Gelar Ini"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Title Input */}
      <div className="flex items-center gap-2 pt-1">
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
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleAddTitle}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {pDict.btnAddTitle}
        </Button>
      </div>

      {/* Quick Suggestions Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] text-zinc-400 font-sans mr-1">{pDict.quickSuggestions}</span>
        {TITLE_SUGGESTIONS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              if (!titles.includes(item)) {
                const updated = [...titles, item];
                setTitles(updated);
                setPreviewTitle(updated[0]);
              }
            }}
            className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181b] dark:hover:bg-[#27272a] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-[#27272a] transition-colors cursor-pointer"
          >
            + {item}
          </button>
        ))}
      </div>
    </div>
  );
}
