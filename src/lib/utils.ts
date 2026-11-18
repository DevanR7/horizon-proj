import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Strips HTML tags and common entities to return pure clean text for excerpts/card previews.
 */
export function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Checks whether a string contains HTML markup tags.
 */
export function isRichText(text?: string | null): boolean {
  if (!text) return false;
  return /<[a-z][\s\S]*>/i.test(text);
}

/**
 * Masks an email address for privacy (e.g. devanramiro@gmail.com -> de••••o@gmail.com).
 */
export function maskEmail(email?: string | null): string {
  if (!email || !email.includes("@")) return email || "";
  const [localPart, domain] = email.split("@");
  if (localPart.length <= 2) {
    return `${localPart[0]}••••@${domain}`;
  }
  const start = localPart.slice(0, 2);
  const end = localPart.length > 4 ? localPart.slice(-1) : "";
  return `${start}••••${end}@${domain}`;
}

/**
 * Validates and ensures an internal redirect URL is safe to prevent Open Redirect vulnerabilities.
 */
export function getSafeRedirectUrl(url?: string | null, fallback = "/admin"): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  // Cegah protocol-relative URLs (//evil.com), backslashes (/\\evil.com), atau URL eksternal
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    !trimmed.includes("://")
  ) {
    return trimmed;
  }
  return fallback;
}

