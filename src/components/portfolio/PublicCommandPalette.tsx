"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Search,
  Home,
  FolderKanban,
  BriefcaseBusiness,
  Award,
  Workflow,
  User,
  GraduationCap,
  Mail,
  FileDown,
  Sun,
  Moon,
  Globe,
  Copy,
  Check,
  ArrowRight,
  ExternalLink,
  X,
  CornerDownLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/components/theme/ThemeProvider";
import { usePublicCv } from "@/components/portfolio/PublicCvSelectorModal";

export interface PaletteProjectItem {
  id: number;
  title: string;
  slug: string;
  category?: string | null;
  tags?: string[];
}

export interface PublicCommandPaletteProps {
  cvUrl?: string | null;
  email?: string | null;
  projects?: PaletteProjectItem[];
}

interface PaletteItem {
  id: string;
  title: string;
  subtitle?: string;
  category: "actions" | "navigation" | "projects";
  icon: React.ElementType;
  keywords?: string[];
  action: () => void;
  badge?: string;
  external?: boolean;
}

export const OPEN_PUBLIC_COMMAND_PALETTE_EVENT = "open-public-command-palette";

export function openPublicCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_PUBLIC_COMMAND_PALETTE_EVENT));
  }
}

export function PublicCommandPalette({
  email = "devanramiroputratjen@gmail.com",
  projects = [],
}: PublicCommandPaletteProps) {
  const router = useRouter();
  const { language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { resumes, hasCv, openSelector } = usePublicCv();

  const isId = language === "id";

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mounted, setMounted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Listen to Global Shortcut (⌘K / Ctrl+K and /)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘K or Ctrl+K toggle
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      // Quick slash / shortcut when outside inputs
      if (
        e.key === "/" &&
        !isOpen &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          (document.activeElement?.tagName || "").toUpperCase()
        ) &&
        !(document.activeElement as HTMLElement)?.isContentEditable
      ) {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
    };

    const handleCustomOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener(OPEN_PUBLIC_COMMAND_PALETTE_EVENT, handleCustomOpen);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener(OPEN_PUBLIC_COMMAND_PALETTE_EVENT, handleCustomOpen);
    };
  }, [isOpen]);

  // Global Escape key listener to close palette
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape, true);
    return () => window.removeEventListener("keydown", handleEscape, true);
  }, [isOpen]);

  // Lock body scroll when open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Focus input and reset query on open
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setCopiedEmail(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Copy email action handler
  const handleCopyEmail = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(email || "devanramiroputratjen@gmail.com");
      setCopiedEmail(true);
      setTimeout(() => {
        setCopiedEmail(false);
      }, 2200);
    }
  }, [email]);

  // All actionable command items
  const allItems: PaletteItem[] = useMemo(() => {
    const list: PaletteItem[] = [
      // ─── 1. Quick Actions ───
      {
        id: "action-copy-email",
        title: isId ? "Salin Alamat Email Kontak" : "Copy Contact Email",
        subtitle: email || "devanramiroputratjen@gmail.com",
        category: "actions",
        icon: copiedEmail ? Check : Copy,
        badge: copiedEmail ? (isId ? "Tersalin!" : "Copied!") : undefined,
        keywords: ["email", "contact", "hubungi", "salin", "surat", "inbox"],
        action: () => handleCopyEmail(),
      },
      {
        id: "action-download-cv",
        title: isId ? "Unduh Resume / Curriculum Vitae" : "Download Resume / Curriculum Vitae",
        subtitle: hasCv
          ? resumes.length > 1
            ? isId
              ? `Pilih dari ${resumes.length} versi CV aktif`
              : `Choose from ${resumes.length} active CV versions`
            : isId
            ? "Dokumen PDF terverifikasi"
            : "Verified PDF document"
          : isId
          ? "Buka kanal kontak"
          : "Reach out for verified copy",
        category: "actions",
        icon: FileDown,
        badge: resumes.length > 1 ? `${resumes.length} PDF` : "PDF",
        external: hasCv && resumes.length <= 1,
        keywords: ["cv", "resume", "unduh", "download", "biodata", "dokumen", "pdf"],
        action: () => {
          setIsOpen(false);
          if (hasCv) {
            openSelector();
          } else {
            router.push("/contact");
          }
        },
      },
      {
        id: "action-toggle-theme",
        title: isId
          ? theme === "dark" ? "Ganti ke Mode Terang (Light)" : "Ganti ke Mode Gelap (Dark)"
          : theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        subtitle: isId ? "Ubah preferensi skema tampilan kontras" : "Toggle interface contrast scheme",
        category: "actions",
        icon: theme === "dark" ? Sun : Moon,
        keywords: ["theme", "dark", "light", "mode", "tema", "terang", "gelap"],
        action: () => toggleTheme(),
      },
      {
        id: "action-toggle-language",
        title: isId ? "Beralih ke Bahasa Inggris (EN)" : "Switch to Indonesian (ID)",
        subtitle: isId ? "Current: Bahasa Indonesia" : "Current: English",
        category: "actions",
        icon: Globe,
        keywords: ["language", "bahasa", "translate", "terjemah", "inggris", "indonesia"],
        action: () => toggleLanguage(),
      },

      // ─── 2. Main Navigation ───
      {
        id: "nav-home",
        title: isId ? "Halaman Beranda" : "Homepage",
        subtitle: isId ? "Ringkasan profil, telemetri, dan fokus rekayasa" : "Profile overview, telemetry, and engineering focus",
        category: "navigation",
        icon: Home,
        keywords: ["home", "beranda", "utama", "dashboard", "awal"],
        action: () => {
          setIsOpen(false);
          router.push("/");
        },
      },
      {
        id: "nav-projects",
        title: isId ? "Studi Kasus & Rekayasa Proyek" : "Case Studies & Projects",
        subtitle: isId ? "Dokumentasi arsitektur, tantangan sistem, dan dampak produksi" : "Architecture decisions, challenges, and measurable production impact",
        category: "navigation",
        icon: FolderKanban,
        keywords: ["projects", "proyek", "case studies", "karya", "portofolio", "studi kasus"],
        action: () => {
          setIsOpen(false);
          router.push("/projects");
        },
      },
      {
        id: "nav-experience",
        title: isId ? "Rekam Jejak, Organisasi & Karier" : "Experience & Organizations",
        subtitle: isId ? "Riwayat peran profesional, pendidikan, kepemimpinan organisasi, dan aktivitas" : "Professional trajectory, academic history, organizational leadership, and activities",
        category: "navigation",
        icon: BriefcaseBusiness,
        keywords: ["experience", "pengalaman", "karir", "pekerjaan", "kerja", "linimasa", "riwayat", "activities", "aktivitas", "organisasi", "komunitas", "kegiatan"],
        action: () => {
          setIsOpen(false);
          router.push("/experience");
        },
      },
      {
        id: "nav-certificates",
        title: isId ? "Sertifikasi, Kursus & HAKI" : "Credentials & HAKI",
        subtitle: isId
          ? "Sertifikasi BNSP 3D, APTI Motion Graphic, Dicoding, HAKI buku, TOEFL ITP, dan IELC"
          : "BNSP 3D, APTI Motion Graphic, Dicoding, HAKI book copyright, TOEFL ITP, and IELC",
        category: "navigation",
        icon: Award,
        keywords: ["certificates", "sertifikat", "lisensi", "akreditasi", "ujian", "haki", "bnsp"],
        action: () => {
          setIsOpen(false);
          router.push("/certificates");
        },
      },
      {
        id: "nav-process",
        title: isId ? "Alur Kerja & Disiplin Eksekusi" : "Workflow & Execution Discipline",
        subtitle: isId
          ? "4 tahap kerja: verifikasi data, desain relasional & UI, implementasi, serta pengujian otomatis"
          : "4-stage delivery: data verification, relational & UI design, engineering, and automated QA",
        category: "navigation",
        icon: Workflow,
        keywords: ["process", "proses", "metodologi", "lifecycle", "prinsip", "standar"],
        action: () => {
          setIsOpen(false);
          router.push("/about#process");
        },
      },
      {
        id: "nav-about",
        title: isId ? "Profil, Etos & Prinsip Kerja" : "About Profile & Work Ethos",
        subtitle: isId
          ? "Latar belakang S1 Sistem Informasi Cum Laude (IPK 3,93), komitmen kerja, dan 4 pilar kapabilitas"
          : "Information Systems Cum Laude honors (GPA 3.93), work ethic, and 4 capability pillars",
        category: "navigation",
        icon: User,
        keywords: ["about", "tentang", "profil", "biodata", "biografi"],
        action: () => {
          setIsOpen(false);
          router.push("/about");
        },
      },
      {
        id: "nav-contact",
        title: isId ? "Kanal Komunikasi & Diskusi Teknis" : "Contact & Technical Inquiry",
        subtitle: isId ? "Formulir langsung, jadwal konsultasi, dan alamat komunikasi" : "Direct inquiry, consultation availability, and social channels",
        category: "navigation",
        icon: Mail,
        keywords: ["contact", "kontak", "hubungi", "pesan", "email", "inquiry", "jadwal"],
        action: () => {
          setIsOpen(false);
          router.push("/contact");
        },
      },
    ];

    // ─── 3. Project Case Studies ───
    projects.forEach((proj) => {
      list.push({
        id: `project-${proj.id}`,
        title: proj.title,
        subtitle: proj.category || undefined,
        category: "projects",
        icon: FolderKanban,
        badge: isId ? "Studi Kasus" : "Case Study",
        keywords: [
          proj.title,
          proj.slug,
          proj.category || "",
          ...(proj.tags || []),
          "proyek",
          "studi kasus",
          "case study",
        ].filter(Boolean) as string[],
        action: () => {
          setIsOpen(false);
          router.push(`/projects/${proj.slug}`);
        },
      });
    });

    return list;
  }, [
    isId,
    email,
    copiedEmail,
    hasCv,
    resumes.length,
    openSelector,
    theme,
    router,
    toggleTheme,
    toggleLanguage,
    handleCopyEmail,
    projects,
  ]);

  // Filter items matching query
  const filteredItems = useMemo(() => {
    if (!query.trim()) return allItems;
    const q = query.toLowerCase().trim();
    return allItems.filter((item) => {
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchSubtitle = item.subtitle?.toLowerCase().includes(q);
      const matchKeywords = item.keywords?.some((k) => k.toLowerCase().includes(q));
      return matchTitle || matchSubtitle || matchKeywords;
    });
  }, [allItems, query]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Scroll active item into view
  useEffect(() => {
    const activeEl = itemRefs.current[selectedIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(filteredItems.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev <= 0 ? Math.max(filteredItems.length - 1, 0) : prev - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredItems[selectedIndex];
      if (target) {
        target.action();
      }
    }
  };

  if (!isOpen || !mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isId ? "Palet Perintah Global" : "Universal Command Palette"}
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 dark:bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-mono-canvas dark:bg-[#12141a] rounded-2xl border border-mono-border-subtle shadow-2xl overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[580px] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Top Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-mono-border-subtle bg-mono-surface/50 shrink-0">
          <Search className="w-4 h-4 text-mono-text-muted shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="public-command-list"
            aria-autocomplete="list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isId
                ? "Ketik perintah, navigasi, atau cari proyek..."
                : "Type a command, page, or search project..."
            }
            className="w-full bg-transparent text-sm text-mono-text-primary placeholder:text-mono-text-muted focus:outline-none font-sans"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-mono-surface-muted text-mono-text-muted border border-mono-border-subtle">
              ESC
            </kbd>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-mono-text-muted hover:text-mono-text-primary hover:bg-mono-surface-muted transition-colors cursor-pointer"
              aria-label={isId ? "Tutup Command Palette" : "Close Command Palette"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results List */}
        <div
          id="public-command-list"
          role="listbox"
          className="flex-1 overflow-y-auto p-2 scrollbar-thin divide-y divide-mono-border-subtle/40"
        >
          {filteredItems.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-2">
              <Search className="w-8 h-8 text-mono-text-muted opacity-40 mb-1" />
              <p className="text-sm font-sans font-medium text-mono-text-primary">
                {isId ? "Perintah tidak ditemukan" : "No commands matched"}
              </p>
              <p className="text-xs text-mono-text-muted max-w-xs leading-relaxed">
                {isId
                  ? `Tidak ada hasil untuk "${query}". Coba cari "proyek", "cv", "tema", atau "kontak".`
                  : `No results for "${query}". Try searching "projects", "cv", "theme", or "contact".`}
              </p>
            </div>
          ) : (
            <div className="py-1 flex flex-col gap-1">
              {filteredItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const IconComponent = item.icon;

                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => item.action()}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer min-h-[44px] ${
                      isSelected
                        ? "bg-mono-surface text-mono-text-primary border border-mono-border-hover shadow-xs"
                        : "text-mono-text-secondary hover:text-mono-text-primary border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-mono-text-primary text-mono-canvas"
                            : "bg-mono-surface-muted text-mono-text-muted"
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs sm:text-sm font-sans font-semibold text-mono-text-primary truncate">
                          {item.title}
                        </span>
                        {item.subtitle && (
                          <span className="text-[11px] font-sans text-mono-text-muted truncate">
                            {item.subtitle}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.badge && (
                        <span className="font-geist text-[10px] font-semibold text-mono-text-secondary bg-mono-surface-muted border border-mono-border-subtle px-1.5 py-0.5 rounded uppercase tracking-wider">
                          {item.badge}
                        </span>
                      )}
                      {isSelected ? (
                        <CornerDownLeft className="w-3.5 h-3.5 text-mono-text-primary shrink-0" />
                      ) : (
                        item.external ? (
                          <ExternalLink className="w-3.5 h-3.5 text-mono-text-muted opacity-50 shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-mono-text-muted opacity-50 shrink-0" />
                        )
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Shortcut Hints */}
        <div className="px-4 py-2.5 bg-mono-surface/70 border-t border-mono-border-subtle flex items-center justify-between text-[11px] font-sans text-mono-text-muted shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="font-mono px-1 py-0.2 rounded bg-mono-surface-muted border border-mono-border-subtle text-[10px]">
                ↑
              </kbd>
              <kbd className="font-mono px-1 py-0.2 rounded bg-mono-surface-muted border border-mono-border-subtle text-[10px]">
                ↓
              </kbd>
              <span className="hidden sm:inline">{isId ? "Navigasi" : "Navigate"}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="font-mono px-1.5 py-0.2 rounded bg-mono-surface-muted border border-mono-border-subtle text-[10px]">
                ↵
              </kbd>
              <span className="hidden sm:inline">{isId ? "Pilih" : "Select"}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">{isId ? "Horizon Universal Palette" : "Horizon Command Palette"}</span>
            <kbd className="font-mono px-1.5 py-0.2 rounded bg-mono-surface-muted border border-mono-border-subtle text-[10px]">
              ESC
            </kbd>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default PublicCommandPalette;
