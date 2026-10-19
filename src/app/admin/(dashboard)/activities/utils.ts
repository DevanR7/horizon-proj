/**
 * Utility functions for Activities date & duration formatting
 */

export function calculateActivityDuration(
  startDate: Date | string,
  endDate: Date | string | null,
  isCurrent: boolean,
  language: "en" | "id" = "id"
): string {
  const start = new Date(startDate);
  const end = isCurrent || !endDate ? new Date() : new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return "";
  }

  let totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1; // include current month

  if (totalMonths <= 0) totalMonths = 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const isEn = language === "en";

  if (years === 0) {
    return isEn
      ? `${months} ${months === 1 ? "month" : "months"}`
      : `${months} bulan`;
  } else if (months === 0) {
    return isEn
      ? `${years} ${years === 1 ? "year" : "years"}`
      : `${years} tahun`;
  } else {
    return isEn
      ? `${years} ${years === 1 ? "year" : "years"} ${months} ${months === 1 ? "month" : "months"}`
      : `${years} tahun ${months} bulan`;
  }
}

import { isMonthOnlyDate } from "@/lib/date-utils";

export function formatActivityDate(
  date: Date | string | null,
  language: "en" | "id" = "id",
  forceIncludeDay?: boolean
): string {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  const isEn = language === "en";
  const isMonthOnly = isMonthOnlyDate(date);
  const shouldShowDay = forceIncludeDay || !isMonthOnly;

  if (shouldShowDay) {
    return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatActivityDateCompact(
  date: Date | string | null,
  language: "en" | "id" = "id",
  forceIncludeDay?: boolean
): string {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  const isEn = language === "en";
  const isMonthOnly = isMonthOnlyDate(date);
  const shouldShowDay = forceIncludeDay || !isMonthOnly;

  if (shouldShowDay) {
    return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

