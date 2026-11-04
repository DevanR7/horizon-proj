"use client";

import React, { useState } from "react";
import { Languages, Loader2, Check } from "lucide-react";
import { toast, Tooltip } from "@/components/ui";

interface InlineAITranslateAssistProps {
  value: string;
  onApply: (translated: string) => void;
  fieldType?: string;
  className?: string;
  showPolishEyd?: boolean;
}

export function InlineAITranslateAssist({
  value,
  onApply,
  fieldType = "general",
  className = "",
  showPolishEyd = true,
}: InlineAITranslateAssistProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const handleTranslate = async (sourceLang: "en" | "id", targetLang: "en" | "id", actionName: string) => {
    const trimmed = value?.trim();
    if (!trimmed || trimmed === "<p></p>") {
      toast.info("Silakan masukkan teks terlebih dahulu sebelum menerjemahkan.");
      return;
    }

    setLoadingAction(actionName);
    try {
      const apiKey = typeof window !== "undefined" ? localStorage.getItem("horizon_gemini_api_key") || "" : "";
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (apiKey) {
        headers["x-gemini-api-key"] = apiKey;
      }

      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers,
        body: JSON.stringify({
          mode: "single",
          text: trimmed,
          sourceLang,
          targetLang,
          fieldType,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }

      const data = await res.json();
      if (data.success && data.translatedText) {
        onApply(data.translatedText);
        if (actionName === "eyd") {
          toast.success("Teks diselaraskan dengan standar EYD & KBBI");
        } else {
          const targetName = targetLang === "id" ? "Bahasa Indonesia (ID)" : "English (EN)";
          toast.success(`Diterjemahkan ke ${targetName}`);
        }
      } else {
        throw new Error(data.error || "Gagal menerjemahkan teks.");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal memproses terjemahan.");
    } finally {
      setLoadingAction(null);
    }
  };

  const isLoading = Boolean(loadingAction);

  return (
    <div className={`inline-flex items-center gap-1.5 flex-wrap ${className}`}>
      {/* Translate EN -> ID */}
      <Tooltip content="Terjemahkan ke Bahasa Indonesia (ID)" side="top">
        <button
          type="button"
          aria-label="Terjemahkan ke Bahasa Indonesia (ID)"
          disabled={isLoading || !value || value === "<p></p>"}
          onClick={() => handleTranslate("en", "id", "toId")}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none"
        >
          {loadingAction === "toId" ? (
            <Loader2 className="w-2.5 h-2.5 animate-spin text-current" />
          ) : (
            <Languages className="w-2.5 h-2.5 text-zinc-400" />
          )}
          <span>EN ➜ ID</span>
        </button>
      </Tooltip>

      {/* Translate ID -> EN */}
      <Tooltip content="Terjemahkan ke English (EN)" side="top">
        <button
          type="button"
          aria-label="Terjemahkan ke English (EN)"
          disabled={isLoading || !value || value === "<p></p>"}
          onClick={() => handleTranslate("id", "en", "toEn")}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none"
        >
          {loadingAction === "toEn" ? (
            <Loader2 className="w-2.5 h-2.5 animate-spin text-current" />
          ) : (
            <Languages className="w-2.5 h-2.5 text-zinc-400" />
          )}
          <span>ID ➜ EN</span>
        </button>
      </Tooltip>

      {/* Selaraskan EYD */}
      {showPolishEyd && (
        <Tooltip content="Selaraskan ejaan sesuai EYD & KBBI" side="top">
          <button
            type="button"
            aria-label="Selaraskan ejaan sesuai EYD & KBBI"
            disabled={isLoading || !value || value === "<p></p>"}
            onClick={() => handleTranslate("id", "id", "eyd")}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none"
          >
            {loadingAction === "eyd" ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin text-current" />
            ) : (
              <Check className="w-2.5 h-2.5 text-emerald-500" />
            )}
            <span>Poles EYD</span>
          </button>
        </Tooltip>
      )}
    </div>
  );
}

export default InlineAITranslateAssist;
