/**
 * Profile Titles Management Utility
 * Handles structured multi-titles, headline display toggles (featured on hero headline),
 * and backwards-compatible parsing for legacy delimiter strings.
 */

export interface ProfileTitleItem {
  id: string;
  title: string;
  isHeadline: boolean;
}

export const DEFAULT_PROFILE_TITLES: ProfileTitleItem[] = [
  {
    id: "1",
    title: "Systems Analyst & Solution Architect",
    isHeadline: true,
  },
  {
    id: "2",
    title: "Digital Marketing & Growth Strategist",
    isHeadline: true,
  },
  {
    id: "3",
    title: "Creative Technologist & UI Engineer",
    isHeadline: true,
  },
  {
    id: "4",
    title: "Full-Stack Web Developer",
    isHeadline: true,
  },
];

/**
 * Safely parse raw profile title field from DB into structured ProfileTitleItem[]
 * Supports JSON serialization, legacy delimiter strings ("Title 1 // Title 2"), and markers.
 */
export function parseProfileTitles(raw?: string | null): ProfileTitleItem[] {
  if (!raw || !raw.trim()) {
    return DEFAULT_PROFILE_TITLES;
  }

  const trimmed = raw.trim();

  // If corrupted by [object Object], sanitize it
  if (trimmed.toLowerCase().includes("[object object]")) {
    const sanitized = trimmed
      .replace(/\[object Object\]/gi, "")
      .replace(/\/\/\s*\/\//g, "//")
      .trim();
    if (!sanitized || sanitized === "//") {
      return DEFAULT_PROFILE_TITLES;
    }
  }

  // 1. Try parsing JSON array format
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const results = parsed
          .map((item, idx) => {
            if (typeof item === "string") {
              return {
                id: String(idx + 1),
                title: item.trim(),
                isHeadline: true,
              };
            }
            const text = (item?.title || item?.name || item?.text || "").trim();
            return {
              id: String(item?.id || idx + 1),
              title: text,
              isHeadline: item?.isHeadline !== false,
            };
          })
          .filter(
            (t) =>
              t.title.length > 0 &&
              !t.title.toLowerCase().includes("[object object]")
          );

        if (results.length > 0) return results;
      }
    } catch {
      // Fallback to delimiter splitting
    }
  }

  // 2. Parse legacy string separated by //, |, \n, or comma
  let delimiter = "//";
  if (trimmed.includes("//")) delimiter = "//";
  else if (trimmed.includes("|")) delimiter = "|";
  else if (trimmed.includes("\n")) delimiter = "\n";
  else if (trimmed.includes(",")) delimiter = ",";

  const parts = trimmed
    .split(delimiter)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsedParts = parts
    .map((str, idx) => {
      // Check if user prefixed title with [off] or [-] to turn off headline
      const isOff =
        str.startsWith("[off]") ||
        str.startsWith("[hidden]") ||
        str.startsWith("[-]");
      const cleanTitle = str.replace(/^\[(off|hidden|-|\+)\]\s*/i, "").trim();
      return {
        id: String(idx + 1),
        title: cleanTitle,
        isHeadline: !isOff,
      };
    })
    .filter(
      (item) =>
        item.title.length > 0 &&
        !item.title.toLowerCase().includes("[object object]")
    );

  if (parsedParts.length === 0) return DEFAULT_PROFILE_TITLES;

  return parsedParts;
}

/**
 * Get only the titles marked as featured/enabled for the public Hero headline
 */
export function getHeadlineTitles(raw?: string | null): string[] {
  const items = parseProfileTitles(raw);
  const headlineItems = items.filter(
    (i) => i.isHeadline && i.title.trim().length > 0
  );

  if (headlineItems.length > 0) {
    return headlineItems.map((i) => i.title);
  }

  // Fallback: If no titles are toggled on, use the first title available
  if (items.length > 0 && items[0].title.trim().length > 0) {
    return [items[0].title];
  }

  return ["Full-Stack Software Engineer & Systems Architect"];
}

/**
 * Get all title strings for general displays (e.g. About page list or profile badges)
 */
export function getAllTitles(raw?: string | null): string[] {
  const items = parseProfileTitles(raw);
  return items.map((i) => i.title);
}

/**
 * Get primary single title for metadata, SEO, or single-line displays
 */
export function getPrimaryTitle(raw?: string | null): string {
  const headlines = getHeadlineTitles(raw);
  if (headlines.length > 0) return headlines[0];
  const all = getAllTitles(raw);
  return all[0] || "Full-Stack Software Engineer & Systems Architect";
}

/**
 * Serialize ProfileTitleItem[] back into string format for saving in DB
 * Uses clean JSON array string
 */
export function serializeProfileTitles(items: ProfileTitleItem[]): string {
  const sanitized = items
    .filter(
      (i) =>
        i &&
        typeof i.title === "string" &&
        i.title.trim().length > 0 &&
        !i.title.toLowerCase().includes("[object object]")
    )
    .map((i, idx) => ({
      id: String(idx + 1),
      title: i.title.trim(),
      isHeadline: Boolean(i.isHeadline),
    }));

  if (sanitized.length === 0) {
    return JSON.stringify(DEFAULT_PROFILE_TITLES);
  }

  return JSON.stringify(sanitized);
}
