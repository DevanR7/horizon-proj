import crypto from "crypto";

export interface ParsedUserAgent {
  browser: string;
  os: string;
  device: "Desktop" | "Mobile" | "Tablet";
}

export const COUNTRY_META: Record<string, { name: string; flag: string }> = {
  ID: { name: "Indonesia", flag: "🇮🇩" },
  US: { name: "United States", flag: "🇺🇸" },
  SG: { name: "Singapore", flag: "🇸🇬" },
  JP: { name: "Japan", flag: "🇯🇵" },
  DE: { name: "Germany", flag: "🇩🇪" },
  GB: { name: "United Kingdom", flag: "🇬🇧" },
  AU: { name: "Australia", flag: "🇦🇺" },
  NL: { name: "Netherlands", flag: "🇳🇱" },
  CA: { name: "Canada", flag: "🇨🇦" },
  FR: { name: "France", flag: "🇫🇷" },
  IN: { name: "India", flag: "🇮🇳" },
  KR: { name: "South Korea", flag: "🇰🇷" },
  MY: { name: "Malaysia", flag: "🇲🇾" },
  VN: { name: "Vietnam", flag: "🇻🇳" },
  TH: { name: "Thailand", flag: "🇹🇭" },
  BR: { name: "Brazil", flag: "🇧🇷" },
  CH: { name: "Switzerland", flag: "🇨🇭" },
  SE: { name: "Sweden", flag: "🇸🇪" },
};

export function getCountryInfo(code?: string | null) {
  const c = (code || "ID").toUpperCase();
  return COUNTRY_META[c] || { name: c, flag: "🌐" };
}

export function parseUserAgent(uaString: string | null): ParsedUserAgent {
  if (!uaString) {
    return { browser: "Chrome", os: "Windows", device: "Desktop" };
  }

  const ua = uaString.toLowerCase();

  // Device
  let device: "Desktop" | "Mobile" | "Tablet" = "Desktop";
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    device = "Tablet";
  } else if (
    /mobile|iphone|ipod|android|blackberry|opera mini|iemobile|wpdesktop/i.test(
      ua
    )
  ) {
    device = "Mobile";
  }

  // OS
  let os = "Other";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/linux/i.test(ua)) os = "Linux";

  // Browser
  let browser = "Other";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/arc\//i.test(ua)) browser = "Arc";
  else if (/chrome|crios/i.test(ua) && !/edg/i.test(ua) && !/opr/i.test(ua))
    browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua) && !/chrome|crios|android/i.test(ua))
    browser = "Safari";
  else if (/opr\//i.test(ua)) browser = "Opera";

  return { browser, os, device };
}

export function parseReferrer(ref: string | null): string {
  if (!ref || ref.trim() === "" || ref.toLowerCase() === "direct") {
    return "Direct Traffic";
  }
  try {
    const url = new URL(ref);
    const host = url.hostname.toLowerCase();
    if (host.includes("localhost") || host.includes("127.0.0.1")) {
      return "Direct Traffic";
    }
    if (host.includes("google")) return "Google Search";
    if (host.includes("github")) return "GitHub";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("twitter") || host.includes("x.com")) return "Twitter / X";
    if (host.includes("discord")) return "Discord";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("youtube")) return "YouTube";
    return host.replace(/^www\./, "");
  } catch {
    return "External Source";
  }
}

export function hashIp(ip: string | null): string {
  const raw = ip || "127.0.0.1";
  const salt = (
    process.env.ANALYTICS_SALT ||
    process.env.SESSION_SECRET ||
    "horizon-enclave-dev-local-salt"
  ).trim();
  return crypto
    .createHmac("sha256", salt)
    .update(raw)
    .digest("hex")
    .slice(0, 16);
}
