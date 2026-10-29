"use client";

import React from "react";
import { Sparkles, ArrowRightLeft, CheckCircle2, Loader2, Languages, HelpCircle } from "lucide-react";
import { Switch, Button, Tooltip } from "@/components/ui";

interface SmartTranslateToolbarProps {
  autoTranslate: boolean;
  onAutoTranslateChange: (enabled: boolean) => void;
  isTranslating: boolean;
  activeTranslatingField: string | null;
  lastSyncedAt: Date | null;
  sourceEngine: "gemini" | "neural_eyd" | null;
  onTranslateAllToId: () => void;
  onTranslateAllToEn: () => void;
  hasEnContent?: boolean;
  hasIdContent?: boolean;
}

export function SmartTranslateToolbar({
  autoTranslate,
  onAutoTranslateChange,
  isTranslating,
  activeTranslatingField,
  lastSyncedAt,
  sourceEngine,
  onTranslateAllToId,
  onTranslateAllToEn,
  hasEnContent = true,
  hasIdContent = true,
}: SmartTranslateToolbarProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/[0.07] via-sky-500/[0.04] to-emerald-500/[0.07] border border-purple-500/20 dark:border-purple-500/30 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Left: Info & Auto-Translate Switch */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
            {isTranslating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                Penerjemah Cerdas Real-time (EYD & Kosakata Teknis)
              </span>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                EN ⇄ ID
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">
              Cukup isi salah satu bahasa, sistem otomatis menyelaraskan bahasa lainnya dengan EYD & standar industri.
            </p>
          </div>
        </div>

        {/* Live Status indicator */}
        <div className="flex items-center gap-2 pl-10.5 text-[11px]">
          {isTranslating ? (
            <span className="inline-flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-medium animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
              {activeTranslatingField === "all"
                ? "Menerjemahkan seluruh kolom secara batch..."
                : `Menyelaraskan ${activeTranslatingField || "konten"} dengan EYD...`}
            </span>
          ) : lastSyncedAt ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Tersinkronisasi {formatTime(lastSyncedAt)} (
              {sourceEngine === "gemini" ? "Gemini AI" : "Penerjemah EYD & Kamus Teknis"})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-zinc-500">
              <span className={`w-2 h-2 rounded-full ${autoTranslate ? "bg-emerald-500" : "bg-zinc-400"}`} />
              {autoTranslate ? "Otomatis aktif saat mengetik" : "Otomatisasi dinonaktifkan"}
            </span>
          )}
        </div>
      </div>

      {/* Right: Toggle & Batch Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-center">
        {/* Auto-Translate Toggle */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
          <label htmlFor="toggle-auto-translate" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
            Auto-Sync
          </label>
          <Switch
            id="toggle-auto-translate"
            checked={autoTranslate}
            onChange={onAutoTranslateChange}
            size="sm"
            color="purple"
          />
        </div>

        {/* Batch Translate: EN -> ID */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onTranslateAllToId}
          disabled={isTranslating || !hasEnContent}
          className="text-xs gap-1.5 border-purple-500/20 hover:border-purple-500/40 hover:bg-purple-500/5 text-purple-700 dark:text-purple-300"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Translate EN ➜ ID</span>
        </Button>

        {/* Batch Translate: ID -> EN */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onTranslateAllToEn}
          disabled={isTranslating || !hasIdContent}
          className="text-xs gap-1.5 border-sky-500/20 hover:border-sky-500/40 hover:bg-sky-500/5 text-sky-700 dark:text-sky-300"
        >
          <Languages className="w-3.5 h-3.5 text-sky-500" />
          <span>Translate ID ➜ EN</span>
        </Button>
      </div>
    </div>
  );
}
