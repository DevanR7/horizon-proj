/**
 * Utility functions for Experience date & duration calculation
 */

export function calculateDuration(
  startDate: Date | string,
  endDate: Date | string | null,
  isCurrent: boolean,
  language: "id" | "en" = "id"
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

  if (language === "en") {
    const yrStr = years === 1 ? "1 yr" : `${years} yrs`;
    const moStr = months === 1 ? "1 mo" : `${months} mos`;
    if (years === 0) {
      return moStr;
    } else if (months === 0) {
      return yrStr;
    } else {
      return `${yrStr} ${moStr}`;
    }
  }

  if (years === 0) {
    return `${months} bln`;
  } else if (months === 0) {
    return `${years} thn`;
  } else {
    return `${years} thn ${months} bln`;
  }
}

export function formatExperienceDate(
  date: Date | string | null,
  language: "id" | "en" = "id"
): string {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  return d.toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
    month: "short",
    year: "numeric",
  });
}
