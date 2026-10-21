"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { toast } from "@/components/ui";

export interface TranslateItemPayload {
  key: string;
  text: string;
  fieldType?: string;
}

export interface UseSmartTranslateReturn {
  autoTranslate: boolean;
  setAutoTranslate: (enabled: boolean) => void;
  isTranslating: boolean;
  activeTranslatingField: string | null;
  lastSyncedAt: Date | null;
  sourceEngine: "gemini" | "neural_eyd" | null;
  translateSingleField: (
    fieldKey: string,
    text: string,
    sourceLang: "en" | "id",
    onSuccess: (translated: string) => void,
    fieldType?: string
  ) => Promise<void>;
  debouncedTranslateField: (
    fieldKey: string,
    text: string,
    sourceLang: "en" | "id",
    onSuccess: (translated: string) => void,
    fieldType?: string,
    delayMs?: number
  ) => void;
  translateAllFields: (
    items: TranslateItemPayload[],
    sourceLang: "en" | "id",
    onSuccessMap: (translations: Record<string, string>) => void
  ) => Promise<void>;
  cancelPendingTranslations: () => void;
}

export function useSmartTranslate(): UseSmartTranslateReturn {
  const [autoTranslate, setAutoTranslateState] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("horizon_auto_translate_enabled");
      return stored !== null ? stored === "true" : true;
    }
    return true;
  });

  const [isTranslating, setIsTranslating] = useState(false);
  const [activeTranslatingField, setActiveTranslatingField] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [sourceEngine, setSourceEngine] = useState<"gemini" | "neural_eyd" | null>(null);

  // Maintain active debounce timers keyed by field
  const debounceTimersRef = useRef<Record<string, NodeJS.Timeout>>({});
  // Sequence counter to prevent stale async responses
  const requestSeqRef = useRef<Record<string, number>>({});

  const setAutoTranslate = useCallback((enabled: boolean) => {
    setAutoTranslateState(enabled);
    if (typeof window !== "undefined") {
      localStorage.setItem("horizon_auto_translate_enabled", String(enabled));
    }
  }, []);

  const getCustomApiKey = useCallback((): string => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("horizon_gemini_api_key") || "";
    }
    return "";
  }, []);

  const cancelPendingTranslations = useCallback(() => {
    Object.values(debounceTimersRef.current).forEach((timer) => clearTimeout(timer));
    debounceTimersRef.current = {};
  }, []);

  useEffect(() => {
    return () => {
      cancelPendingTranslations();
    };
  }, [cancelPendingTranslations]);

  /**
   * Translate a single field immediately
   */
  const translateSingleField = useCallback(
    async (
      fieldKey: string,
      text: string,
      sourceLang: "en" | "id",
      onSuccess: (translated: string) => void,
      fieldType?: string
    ) => {
      const trimmed = text.trim();
      if (!trimmed || trimmed === "<p></p>") {
        onSuccess("");
        return;
      }

      const targetLang = sourceLang === "en" ? "id" : "en";
      const seq = (requestSeqRef.current[fieldKey] || 0) + 1;
      requestSeqRef.current[fieldKey] = seq;

      setIsTranslating(true);
      setActiveTranslatingField(fieldKey);

      try {
        const apiKey = getCustomApiKey();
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
          throw new Error(`HTTP error: ${res.status}`);
        }

        const data = await res.json();
        if (data.success && data.translatedText !== undefined) {
          // Verify this response is still the latest request for this field
          if (requestSeqRef.current[fieldKey] === seq) {
            onSuccess(data.translatedText);
            setLastSyncedAt(new Date());
            if (data.sourceEngine) {
              setSourceEngine(data.sourceEngine);
            }
          }
        } else {
          throw new Error(data.error || "Gagal menerjemahkan");
        }
      } catch (err: any) {
        console.warn(`Translation error for ${fieldKey}:`, err);
      } finally {
        if (requestSeqRef.current[fieldKey] === seq) {
          setIsTranslating(false);
          setActiveTranslatingField(null);
        }
      }
    },
    [getCustomApiKey]
  );

  /**
   * Debounced translation for live typing
   */
  const debouncedTranslateField = useCallback(
    (
      fieldKey: string,
      text: string,
      sourceLang: "en" | "id",
      onSuccess: (translated: string) => void,
      fieldType?: string,
      delayMs = 700
    ) => {
      if (!autoTranslate) return;

      // Clear existing debounce timer for this field
      if (debounceTimersRef.current[fieldKey]) {
        clearTimeout(debounceTimersRef.current[fieldKey]);
      }

      debounceTimersRef.current[fieldKey] = setTimeout(() => {
        translateSingleField(fieldKey, text, sourceLang, onSuccess, fieldType);
      }, delayMs);
    },
    [autoTranslate, translateSingleField]
  );

  /**
   * Translate all form fields at once (batch)
   */
  const translateAllFields = useCallback(
    async (
      items: TranslateItemPayload[],
      sourceLang: "en" | "id",
      onSuccessMap: (translations: Record<string, string>) => void
    ) => {
      const activeItems = items.filter(
        (i) => i.text && i.text.trim() && i.text.trim() !== "<p></p>"
      );

      if (activeItems.length === 0) {
        toast.info("Tidak ada konten untuk diterjemahkan.");
        return;
      }

      const targetLang = sourceLang === "en" ? "id" : "en";
      setIsTranslating(true);
      setActiveTranslatingField("all");

      try {
        const apiKey = getCustomApiKey();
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
            mode: "batch",
            items: activeItems,
            sourceLang,
            targetLang,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP error: ${res.status}`);
        }

        const data = await res.json();
        if (data.success && data.translations) {
          onSuccessMap(data.translations);
          setLastSyncedAt(new Date());
          if (data.sourceEngine) {
            setSourceEngine(data.sourceEngine);
          }
          const targetName = targetLang === "id" ? "Bahasa Indonesia (EYD)" : "English";
          toast.success(`Seluruh kolom berhasil diterjemahkan ke ${targetName}!`);
        } else {
          throw new Error(data.error || "Gagal menerjemahkan seluruh kolom.");
        }
      } catch (err: any) {
        toast.error(err.message || "Gagal menerjemahkan seluruh kolom.");
      } finally {
        setIsTranslating(false);
        setActiveTranslatingField(null);
      }
    },
    [getCustomApiKey]
  );

  return {
    autoTranslate,
    setAutoTranslate,
    isTranslating,
    activeTranslatingField,
    lastSyncedAt,
    sourceEngine,
    translateSingleField,
    debouncedTranslateField,
    translateAllFields,
    cancelPendingTranslations,
  };
}
