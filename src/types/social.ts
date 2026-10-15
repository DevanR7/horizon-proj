export interface SocialLinkItem {
  id: string;
  platform: string; // "github" | "linkedin" | "x" | "instagram" | "youtube" | "discord" | "telegram" | "tiktok" | "facebook" | "whatsapp" | "threads" | "bluesky" | "mastodon" | "dribbble" | "behance" | "twitch" | "reddit" | "medium" | "substack" | "gitlab" | "devto" | "spotify" | "website" | "custom"
  label: string;
  url: string;
  username?: string;
  icon?: string;
  isEnabled: boolean;
}

export interface SocialPlatformPreset {
  key: string;
  name: string;
  defaultLabel: string;
  urlPlaceholder: string;
  urlPrefix?: string;
  defaultIcon: string;
  brandColor?: string;
  badgeBg?: string;
}

export const SOCIAL_PLATFORM_PRESETS: SocialPlatformPreset[] = [
  {
    key: "github",
    name: "GitHub",
    defaultLabel: "GitHub",
    urlPlaceholder: "https://github.com/username",
    urlPrefix: "https://github.com/",
    defaultIcon: "github",
    brandColor: "#ffffff",
    badgeBg: "bg-zinc-800/80 hover:bg-zinc-800 border-zinc-700",
  },
  {
    key: "linkedin",
    name: "LinkedIn",
    defaultLabel: "LinkedIn",
    urlPlaceholder: "https://linkedin.com/in/username",
    urlPrefix: "https://linkedin.com/in/",
    defaultIcon: "linkedin",
    brandColor: "#0a66c2",
    badgeBg: "bg-blue-600/10 hover:bg-blue-600/20 border-blue-500/30 text-blue-400",
  },
  {
    key: "x",
    name: "X (Twitter)",
    defaultLabel: "X (Twitter)",
    urlPlaceholder: "https://x.com/username",
    urlPrefix: "https://x.com/",
    defaultIcon: "x",
    brandColor: "#000000",
    badgeBg: "bg-zinc-900 hover:bg-zinc-800 border-zinc-700",
  },
  {
    key: "instagram",
    name: "Instagram",
    defaultLabel: "Instagram",
    urlPlaceholder: "https://instagram.com/username",
    urlPrefix: "https://instagram.com/",
    defaultIcon: "instagram",
    brandColor: "#e4405f",
    badgeBg: "bg-pink-600/10 hover:bg-pink-600/20 border-pink-500/30 text-pink-400",
  },
  {
    key: "youtube",
    name: "YouTube",
    defaultLabel: "YouTube",
    urlPlaceholder: "https://youtube.com/@channel",
    urlPrefix: "https://youtube.com/@",
    defaultIcon: "youtube",
    brandColor: "#ff0000",
    badgeBg: "bg-red-600/10 hover:bg-red-600/20 border-red-500/30 text-red-400",
  },
  {
    key: "discord",
    name: "Discord",
    defaultLabel: "Discord",
    urlPlaceholder: "https://discord.gg/invite",
    defaultIcon: "discord",
    brandColor: "#5865f2",
    badgeBg: "bg-indigo-600/10 hover:bg-indigo-600/20 border-indigo-500/30 text-indigo-400",
  },
  {
    key: "telegram",
    name: "Telegram",
    defaultLabel: "Telegram",
    urlPlaceholder: "https://t.me/username",
    urlPrefix: "https://t.me/",
    defaultIcon: "telegram",
    brandColor: "#229ed9",
    badgeBg: "bg-sky-600/10 hover:bg-sky-600/20 border-sky-500/30 text-sky-400",
  },
  {
    key: "tiktok",
    name: "TikTok",
    defaultLabel: "TikTok",
    urlPlaceholder: "https://tiktok.com/@username",
    urlPrefix: "https://tiktok.com/@",
    defaultIcon: "tiktok",
    brandColor: "#00f2fe",
    badgeBg: "bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-teal-400",
  },
  {
    key: "threads",
    name: "Threads",
    defaultLabel: "Threads",
    urlPlaceholder: "https://threads.net/@username",
    urlPrefix: "https://threads.net/@",
    defaultIcon: "threads",
    brandColor: "#ffffff",
    badgeBg: "bg-zinc-900 hover:bg-zinc-800 border-zinc-700",
  },
  {
    key: "bluesky",
    name: "Bluesky",
    defaultLabel: "Bluesky",
    urlPlaceholder: "https://bsky.app/profile/handle.bsky.social",
    urlPrefix: "https://bsky.app/profile/",
    defaultIcon: "bluesky",
    brandColor: "#1185fe",
    badgeBg: "bg-sky-500/10 hover:bg-sky-500/20 border-sky-500/30 text-sky-400",
  },
  {
    key: "whatsapp",
    name: "WhatsApp",
    defaultLabel: "WhatsApp",
    urlPlaceholder: "https://wa.me/6281234567890",
    urlPrefix: "https://wa.me/",
    defaultIcon: "whatsapp",
    brandColor: "#25d366",
    badgeBg: "bg-emerald-600/10 hover:bg-emerald-600/20 border-emerald-500/30 text-emerald-400",
  },
  {
    key: "dribbble",
    name: "Dribbble",
    defaultLabel: "Dribbble",
    urlPlaceholder: "https://dribbble.com/username",
    urlPrefix: "https://dribbble.com/",
    defaultIcon: "dribbble",
    brandColor: "#ea4c89",
    badgeBg: "bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-400",
  },
  {
    key: "behance",
    name: "Behance",
    defaultLabel: "Behance",
    urlPlaceholder: "https://behance.net/username",
    urlPrefix: "https://behance.net/",
    defaultIcon: "behance",
    brandColor: "#1769ff",
    badgeBg: "bg-blue-600/10 hover:bg-blue-600/20 border-blue-500/30 text-blue-400",
  },
  {
    key: "twitch",
    name: "Twitch",
    defaultLabel: "Twitch",
    urlPlaceholder: "https://twitch.tv/username",
    urlPrefix: "https://twitch.tv/",
    defaultIcon: "twitch",
    brandColor: "#9146ff",
    badgeBg: "bg-purple-600/10 hover:bg-purple-600/20 border-purple-500/30 text-purple-400",
  },
  {
    key: "reddit",
    name: "Reddit",
    defaultLabel: "Reddit",
    urlPlaceholder: "https://reddit.com/user/username",
    urlPrefix: "https://reddit.com/user/",
    defaultIcon: "reddit",
    brandColor: "#ff4500",
    badgeBg: "bg-orange-600/10 hover:bg-orange-600/20 border-orange-500/30 text-orange-400",
  },
  {
    key: "medium",
    name: "Medium",
    defaultLabel: "Medium",
    urlPlaceholder: "https://medium.com/@username",
    urlPrefix: "https://medium.com/@",
    defaultIcon: "medium",
    brandColor: "#ffffff",
    badgeBg: "bg-zinc-800/80 hover:bg-zinc-800 border-zinc-700",
  },
  {
    key: "substack",
    name: "Substack",
    defaultLabel: "Substack",
    urlPlaceholder: "https://username.substack.com",
    defaultIcon: "substack",
    brandColor: "#ff6719",
    badgeBg: "bg-amber-600/10 hover:bg-amber-600/20 border-amber-500/30 text-amber-400",
  },
  {
    key: "gitlab",
    name: "GitLab",
    defaultLabel: "GitLab",
    urlPlaceholder: "https://gitlab.com/username",
    urlPrefix: "https://gitlab.com/",
    defaultIcon: "gitlab",
    brandColor: "#fc6d26",
    badgeBg: "bg-orange-500/10 hover:bg-orange-500/20 border-orange-500/30 text-orange-400",
  },
  {
    key: "devto",
    name: "Dev.to",
    defaultLabel: "Dev.to",
    urlPlaceholder: "https://dev.to/username",
    urlPrefix: "https://dev.to/",
    defaultIcon: "devto",
    brandColor: "#0a0a0a",
    badgeBg: "bg-zinc-800/80 hover:bg-zinc-800 border-zinc-700",
  },
  {
    key: "spotify",
    name: "Spotify",
    defaultLabel: "Spotify",
    urlPlaceholder: "https://open.spotify.com/artist/...",
    defaultIcon: "spotify",
    brandColor: "#1db954",
    badgeBg: "bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-400",
  },
  {
    key: "facebook",
    name: "Facebook",
    defaultLabel: "Facebook",
    urlPlaceholder: "https://facebook.com/username",
    urlPrefix: "https://facebook.com/",
    defaultIcon: "facebook",
    brandColor: "#1877f2",
    badgeBg: "bg-blue-600/10 hover:bg-blue-600/20 border-blue-500/30 text-blue-400",
  },
  {
    key: "website",
    name: "Website / Blog",
    defaultLabel: "Personal Website",
    urlPlaceholder: "https://yourdomain.com",
    defaultIcon: "globe",
    brandColor: "#a855f7",
    badgeBg: "bg-purple-600/10 hover:bg-purple-600/20 border-purple-500/30 text-purple-400",
  },
  {
    key: "custom",
    name: "Custom / Lainnya",
    defaultLabel: "Tautan Eksternal",
    urlPlaceholder: "https://...",
    defaultIcon: "link",
    brandColor: "#a1a1aa",
    badgeBg: "bg-zinc-800/60 hover:bg-zinc-800 border-zinc-700 text-zinc-300",
  },
];

export function extractUsernameFromUrl(url: string): string {
  if (!url) return "";
  try {
    const raw = url.trim();
    const withProto = raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`;
    const parsed = new URL(withProto);
    const host = parsed.hostname.toLowerCase();
    const parts = parsed.pathname.split("/").filter(Boolean);

    if (parts.length === 0) {
      return parsed.hostname;
    }

    if (host.includes("linkedin.com")) {
      const inIdx = parts.indexOf("in");
      if (inIdx !== -1 && parts[inIdx + 1]) {
        return `in/${parts[inIdx + 1]}`;
      }
      return parts[parts.length - 1];
    }

    if (host.includes("substack.com")) {
      const sub = host.split(".")[0];
      if (sub && sub !== "www") return `@${sub}`;
    }

    const last = parts[parts.length - 1];
    if (last.startsWith("@")) return last;
    return `@${last}`;
  } catch {
    return "";
  }
}

export function detectSocialPlatform(url: string): {
  platform: string;
  label: string;
  icon: string;
  username: string;
} {
  const trimmed = url.trim().toLowerCase();
  const username = extractUsernameFromUrl(url);

  for (const preset of SOCIAL_PLATFORM_PRESETS) {
    if (preset.key === "custom" || preset.key === "website") continue;

    const pattern = preset.key === "x" ? "x.com" : `${preset.key}.`;
    const altPattern = preset.key === "x" ? "twitter.com" : null;

    if (trimmed.includes(pattern) || (altPattern && trimmed.includes(altPattern))) {
      return {
        platform: preset.key,
        label: preset.defaultLabel,
        icon: preset.defaultIcon,
        username,
      };
    }
  }

  if (trimmed.includes("wa.me") || trimmed.includes("whatsapp")) {
    return {
      platform: "whatsapp",
      label: "WhatsApp",
      icon: "whatsapp",
      username,
    };
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.includes(".")) {
    return {
      platform: "website",
      label: "Website / Tautan",
      icon: "globe",
      username: username || "link",
    };
  }

  return {
    platform: "custom",
    label: "Tautan Eksternal",
    icon: "link",
    username,
  };
}

export function parseSocialLinks(
  rawJson?: string | null,
  fallback?: {
    githubUrl?: string | null;
    githubUsername?: string | null;
    linkedinUrl?: string | null;
  }
): SocialLinkItem[] {
  if (rawJson && typeof rawJson === "string") {
    try {
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, idx) => ({
          id: item.id || `social-${idx}-${Date.now()}`,
          platform: item.platform || "custom",
          label: item.label || item.platform || "Social Link",
          url: item.url || "",
          username: item.username || extractUsernameFromUrl(item.url || ""),
          icon: item.icon || item.platform || "link",
          isEnabled: item.isEnabled !== false,
        }));
      }
    } catch {
      // ignore JSON parse error and fallback
    }
  }

  // Fallback to legacy fields if rawJson is not yet populated
  const fallbackList: SocialLinkItem[] = [];

  const effectiveGithub =
    fallback?.githubUrl ||
    (fallback?.githubUsername ? `https://github.com/${fallback.githubUsername}` : null);

  if (effectiveGithub) {
    fallbackList.push({
      id: "social-github",
      platform: "github",
      label: "GitHub",
      url: effectiveGithub,
      username: fallback?.githubUsername ? `@${fallback.githubUsername}` : extractUsernameFromUrl(effectiveGithub) || "@DevanR7",
      icon: "github",
      isEnabled: true,
    });
  }

  if (fallback?.linkedinUrl) {
    fallbackList.push({
      id: "social-linkedin",
      platform: "linkedin",
      label: "LinkedIn",
      url: fallback.linkedinUrl,
      username: fallback.linkedinUrl.replace(/^https?:\/\/(www\.)?linkedin\.com\/(in\/)?/, "in/"),
      icon: "linkedin",
      isEnabled: true,
    });
  }

  // If still empty, provide high quality defaults
  if (fallbackList.length === 0) {
    fallbackList.push(
      {
        id: "default-github",
        platform: "github",
        label: "GitHub",
        url: "https://github.com/DevanR7",
        username: "@DevanR7",
        icon: "github",
        isEnabled: true,
      },
      {
        id: "default-linkedin",
        platform: "linkedin",
        label: "LinkedIn",
        url: "https://linkedin.com/in/horizon-arc",
        username: "in/horizon-arc",
        icon: "linkedin",
        isEnabled: true,
      }
    );
  }

  return fallbackList;
}
