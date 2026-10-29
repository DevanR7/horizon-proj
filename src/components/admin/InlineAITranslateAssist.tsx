"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, Languages, Check, ArrowRightLeft } from "lucide-react";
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
          toast.success("Teks berhasil diselaraskan dengan EYD & KBBI!");
        } else {
          const targetName = targetLang === "id" ? "Bahasa Indonesia (EYD)" : "English";
          toast.success(`Berhasil diterjemahkan ke ${targetName}!`);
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
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      {/* Translate EN -> ID */}
      <Tooltip content="Terjemahkan teks ke Bahasa Indonesia (EYD)" side="top">
        <button
          type="button"
          aria-label="Terjemahkan teks ke Bahasa Indonesia (EYD)"
          disabled={isLoading || !value || value === "<p></p>"}
          onClick={() => handleTranslate("en", "id", "toId")}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loadingAction === "toId" ? (
            <Loader2 className="w-2.5 h-2.5 animate-spin" />
          ) : (
            <Sparkles className="w-2.5 h-2.5 text-purple-500" />
          )}
          <span>EN ➜ ID</span>
        </button>
      </Tooltip>

      {/* Translate ID -> EN */}
      <Tooltip content="Terjemahkan teks ke English" side="top">
        <button
          type="button"
          aria-label="Terjemahkan teks ke English"
          disabled={isLoading || !value || value === "<p></p>"}
          onClick={() => handleTranslate("id", "en", "toEn")}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loadingAction === "toEn" ? (
            <Loader2 className="w-2.5 h-2.5 animate-spin" />
          ) : (
            <Languages className="w-2.5 h-2.5 text-sky-500" />
          )}
          <span>ID ➜ EN</span>
        </button>
      </Tooltip>

      {/* Selaraskan EYD */}
      {showPolishEyd && (
        <Tooltip content="Selaraskan ejaan, kosakata teknis, dan standar KBBI/EYD" side="top">
          <button
            type="button"
            aria-label="Selaraskan ejaan, kosakata teknis, dan standar KBBI/EYD"
            disabled={isLoading || !value || value === "<p></p>"}
            onClick={() => handleTranslate("id", "id", "eyd")}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loadingAction === "eyd" ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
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
