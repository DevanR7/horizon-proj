"use client";

import { useState, useCallback } from "react";
import { toast } from "@/components/ui/Toast";
import {
  FormValidationSchema,
  FormValidationError,
  FormValidationResult,
} from "./types";
import { validateAdminForm } from "./validator";

export interface UseAdminFormValidationOptions {
  /** Judul alert toast saat form tidak valid */
  alertTitle?: string;
  /** Tampilkan toast otomatis saat validasi gagal (default: true) */
  showToastOnInvalid?: boolean;
  /** Otomatis scroll & fokus ke elemen yang pertama kali error (default: true) */
  scrollToFirstError?: boolean;
  /** Callback untuk berpindah tab bila error berada di tab lain */
  onTabSwitch?: (tabId: string) => void;
}

export function useAdminFormValidation<T extends Record<string, any>>(
  schema: FormValidationSchema<T>,
  options: UseAdminFormValidationOptions = {}
) {
  const {
    alertTitle = "Formulir Belum Lengkap",
    showToastOnInvalid = true,
    scrollToFirstError = true,
    onTabSwitch,
  } = options;

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorList, setErrorList] = useState<FormValidationError[]>([]);

  const clearError = useCallback((field: keyof T | string) => {
    setErrors((prev) => {
      if (!prev[field as string]) return prev;
      const next = { ...prev };
      delete next[field as string];
      return next;
    });
    setErrorList((prev) => prev.filter((item) => item.field !== field));
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrors({});
    setErrorList([]);
  }, []);

  const setFieldError = useCallback(
    (field: keyof T | string, message: string, label?: string) => {
      setErrors((prev) => ({ ...prev, [field as string]: message }));
      setErrorList((prev) => {
        const filtered = prev.filter((item) => item.field !== field);
        return [
          ...filtered,
          {
            field: field as string,
            label: label || (field as string),
            message,
          },
        ];
      });
    },
    []
  );

  const validate = useCallback(
    (values: T): boolean => {
      const result: FormValidationResult = validateAdminForm(values, schema);

      if (!result.isValid) {
        setErrors(result.errors);
        setErrorList(result.errorList);

        const firstErr = result.firstError;

        // Auto tab switch if the error is located in a specific tab
        if (firstErr?.tabId && onTabSwitch) {
          onTabSwitch(firstErr.tabId);
        }

        // Show alert toast with clear summary
        if (showToastOnInvalid && firstErr) {
          const missingFieldsSummary = result.errorList
            .slice(0, 3)
            .map((e) => e.label)
            .join(", ");
          const moreCount = result.errorList.length - 3;
          const suffix = moreCount > 0 ? ` (+${moreCount} lainnya)` : "";

          toast.error(
            `Mohon lengkapi kolom yang wajib diisi: ${missingFieldsSummary}${suffix}`,
            {
              title: alertTitle,
              duration: 5000,
            }
          );
        }

        // Scroll & focus to first invalid element
        if (scrollToFirstError && firstErr && typeof window !== "undefined") {
          setTimeout(() => {
            const targetId = firstErr.elementId || firstErr.field;
            const el =
              document.getElementById(targetId) ||
              document.querySelector(`[name="${targetId}"]`);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "center" });
              if ("focus" in el && typeof (el as any).focus === "function") {
                (el as any).focus();
              }
            }
          }, 80);
        }

        return false;
      }

      // Valid: clear previous errors
      setErrors({});
      setErrorList([]);
      return true;
    },
    [schema, alertTitle, showToastOnInvalid, scrollToFirstError, onTabSwitch]
  );

  return {
    errors,
    errorList,
    validate,
    clearError,
    clearAllErrors,
    setFieldError,
    hasErrors: errorList.length > 0,
  };
}
