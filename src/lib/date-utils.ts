/**
 * Unified Date Precision and Formatting Utilities
 * Handles seamless switching between "Month & Year only" (e.g. Oktober 2025)
 * and "Full Date" (e.g. 10 Oktober 2025) across all admin modules and public views.
 */

import { MONTHS_ID, MONTHS_SHORT_ID } from "@/components/ui/DatePicker";

/**
 * Checks whether a given Date or ISO string was saved or intended as Month-and-Year only.
 * A sentinel of UTC seconds === 1 (00:00:01.000Z) or ISO length === 7 ("YYYY-MM") indicates Month-Only.
 */
export function isMonthOnlyDate(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  if (typeof date === "string") {
    const clean = date.trim();
    if (/^\d{4}-\d{2}$/.test(clean)) return true;
    if (clean.includes("T")) {
      const d = new Date(clean);
      return !isNaN(d.getTime()) && d.getUTCSeconds() === 1;
    }
    return false;
  }
  if (date instanceof Date) {
    return !isNaN(date.getTime()) && date.getUTCSeconds() === 1;
  }
  return false;
}

/**
 * Parses a date input string from forms (either "YYYY-MM" or "YYYY-MM-DD")
 * into a Date object preserving the precision sentinel.
 * - "YYYY-MM" (Month & Year): sets UTC seconds = 1 (e.g. 2025-10-01T00:00:01.000Z)
 * - "YYYY-MM-DD" (Full Date): sets UTC seconds = 0 (e.g. 2025-10-01T00:00:00.000Z)
 */
export function parseDatePrecision(dateStr?: string | null): Date | null {
  if (!dateStr || typeof dateStr !== "string" || !dateStr.trim()) {
    return null;
  }
  const clean = dateStr.trim();

  // Month & Year only (YYYY-MM)
  if (/^\d{4}-\d{2}$/.test(clean)) {
    const [y, m] = clean.split("-").map(Number);
    if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      // Sentinel: 00:00:01.000 UTC
      return new Date(Date.UTC(y, m - 1, 1, 0, 0, 1, 0));
    }
  }

  // Full Date (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    const parts = clean.split("T")[0].split("-").map(Number);
    const y = parts[0];
    const m = parts[1];
    const d = parts[2];
    if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      // Normal: 00:00:00.000 UTC
      return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
    }
  }

  // Fallback
  const d = new Date(clean);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Converts a database Date or ISO string into the exact string format expected by form inputs:
 * - If Month-Only: returns "YYYY-MM" (e.g. "2025-10")
 * - If Full Date: returns "YYYY-MM-DD" (e.g. "2025-10-10" or "2025-10-01")
 */
export function formatFormDateValue(date: Date | string | null | undefined): string {
  if (!date) return "";
  const isMonthOnly = isMonthOnlyDate(date);
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";

  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");

  if (isMonthOnly) {
    return `${y}-${m}`;
  }

  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Formats a Date or date string for display in tables, modals, cards, and details:
 * - If Month-Only: "Oktober 2025" or "Okt 2025"
 * - If Full Date: "10 Oktober 2025" or "10 Okt 2025"
 */
export function formatSmartDateHuman(
  date: Date | string | null | undefined,
  lang: "id" | "en" = "id",
  options: { shortMonth?: boolean; forceIncludeDay?: boolean } = {}
): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";

  const isEn = lang === "en";
  const isMonthOnly = isMonthOnlyDate(date);
  const shouldShowDay = options.forceIncludeDay || (!isMonthOnly && !options.shortMonth);

  // If month-only, never show day
  if (isMonthOnly && !options.forceIncludeDay) {
    return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
      month: options.shortMonth ? "short" : "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  // Full date
  return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
    day: "numeric",
    month: options.shortMonth ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
