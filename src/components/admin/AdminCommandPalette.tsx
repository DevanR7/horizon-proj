"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  FolderKanban,
  BriefcaseBusiness,
  Award,
  GraduationCap,
  Zap,
  BarChart2,
  Workflow,
  Handshake,
  Share2,
  FileText,
  Mail,
  UserCheck,
  ShieldCheck,
  PlusCircle,
  ExternalLink,
  Sliders,
  User,
  ArrowRight,
  CornerDownLeft,
  Compass,
  HelpCircle,
  Database,
  Activity,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  category: "menu" | "actions" | "public";
  href: string;
  icon: React.ElementType;
  keywords?: string[];
  external?: boolean;
}

interface AdminCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminCommandPalette({ isOpen, onClose }: AdminCommandPaletteProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isEn = language === "en";

  const allItems: CommandItem[] = useMemo(() => [
    // 1. Aksi Cepat
    {
      id: "action-add-project",
      title: isEn ? "Add New Project" : "Tambah Proyek Baru",
      subtitle: isEn ? "Create new portfolio case study" : "Buat studi kasus proyek baru",
      category: "actions",
      href: "/admin/projects/create",
      icon: PlusCircle,
      keywords: ["create", "project", "portfolio", "proyek", "buat", "tambah"],
    },
    {
      id: "action-add-experience",
      title: isEn ? "Add Experience" : "Tambah Riwayat Pengalaman",
      subtitle: isEn ? "Work, education, or organization" : "Karir, pendidikan, atau organisasi",
      category: "actions",
      href: "/admin/experience/create",
      icon: PlusCircle,
      keywords: ["create", "experience", "karir", "pekerjaan", "pengalaman", "tambah"],
    },
    {
      id: "action-add-certification",
      title: isEn ? "Add Certification" : "Tambah Sertifikasi / Kursus",
      subtitle: isEn ? "Upload certificate document or credential" : "Unggah dokumen sertifikat atau lisensi",
      category: "actions",
      href: "/admin/certifications/create",
      icon: PlusCircle,
      keywords: ["create", "certification", "kursus", "sertifikat", "lisensi", "tambah"],
    },
    {
      id: "action-add-activity",
      title: isEn ? "Add Activity / Organization" : "Tambah Kegiatan / Organisasi",
      subtitle: isEn ? "Record community or event activity" : "Catat partisipasi komunitas atau acara",
      category: "actions",
      href: "/admin/activities/create",
      icon: PlusCircle,
      keywords: ["create", "activity", "kegiatan", "organisasi", "tambah"],
    },

    // 2. Menu Navigasi Modul Admin
    {
      id: "menu-dashboard",
      title: "Dashboard Overview",
      subtitle: isEn ? "KPI metrics and system statistics" : "Metrik KPI dan statistik sistem",
      category: "menu",
      href: "/admin",
      icon: LayoutDashboard,
      keywords: ["home", "overview", "beranda", "dasbor"],
    },
    {
      id: "menu-projects",
      title: isEn ? "Projects Management" : "Manajemen Proyek",
      subtitle: isEn ? "Manage showcase and portfolio case studies" : "Kelola proyek portofolio dan studi kasus",
      category: "menu",
      href: "/admin/projects",
      icon: FolderKanban,
      keywords: ["projects", "proyek", "portofolio", "case studies"],
    },
    {
      id: "menu-experience",
      title: isEn ? "Career & Education" : "Pengalaman & Karir",
      subtitle: isEn ? "Professional history and timeline" : "Riwayat pekerjaan dan pendidikan",
      category: "menu",
      href: "/admin/experience",
      icon: BriefcaseBusiness,
      keywords: ["experience", "career", "kerja", "pendidikan", "pengalaman"],
    },
    {
      id: "menu-certifications",
      title: isEn ? "Certifications & Credentials" : "Sertifikasi & Kursus",
      subtitle: isEn ? "Accredited credentials and certificates" : "Lisensi dan sertifikat pencapaian",
      category: "menu",
      href: "/admin/certifications",
      icon: Award,
      keywords: ["certifications", "sertifikat", "kursus", "bootcamp", "lisensi"],
    },
    {
      id: "menu-activities",
      title: isEn ? "Activities & Volunteering" : "Kegiatan & Organisasi",
      subtitle: isEn ? "Leadership and volunteering milestones" : "Partisipasi kepemimpinan dan pengabdian",
      category: "menu",
      href: "/admin/activities",
      icon: GraduationCap,
      keywords: ["activities", "kegiatan", "organisasi", "volunteer"],
    },
    {
      id: "menu-skills",
      title: isEn ? "Skills & Tech Stack" : "Keahlian & Teknologi",
      subtitle: isEn ? "Running ribbon tech badges" : "Teknologi dan stack di halaman utama",
      category: "menu",
      href: "/admin/skills",
      icon: Zap,
      keywords: ["skills", "tech", "stack", "keahlian", "teknologi"],
    },
    {
      id: "menu-metrics",
      title: isEn ? "Production Metrics" : "Statistik & Metrik",
      subtitle: isEn ? "High-impact telemetry numbers" : "Angka performa produksi dan telemetri",
      category: "menu",
      href: "/admin/metrics",
      icon: BarChart2,
      keywords: ["metrics", "stats", "metrik", "statistik", "telemetry"],
    },
    {
      id: "menu-pillars",
      title: isEn ? "Pillars & Process" : "Pilar & Metodologi",
      subtitle: isEn ? "Engineering philosophy and workflow steps" : "Pilar arsitektur dan tahapan rekayasa",
      category: "menu",
      href: "/admin/pillars-process",
      icon: Workflow,
      keywords: ["pillars", "process", "pilar", "proses", "metodologi"],
    },
    {
      id: "menu-explore",
      title: isEn ? "Explore Cards" : "Kartu Jelajah Beranda",
      subtitle: isEn ? "Interactive explore cards on homepage" : "Kartu navigasi interaktif pada halaman utama",
      category: "menu",
      href: "/admin/explore",
      icon: Compass,
      keywords: ["explore", "jelajah", "beranda", "cards", "kartu"],
    },
    {
      id: "menu-faq",
      title: isEn ? "FAQ & Inquiries" : "FAQ & Tanya Jawab",
      subtitle: isEn ? "Frequently asked questions for clients" : "Pertanyaan umum dan panduan kolaborasi",
      category: "menu",
      href: "/admin/faq",
      icon: HelpCircle,
      keywords: ["faq", "tanya jawab", "pertanyaan", "accordion", "contact"],
    },
    {
      id: "menu-clients",
      title: isEn ? "Partners & Clients" : "Klien & Mitra",
      subtitle: isEn ? "Partner logos and endorsements" : "Logo klien terpercaya dan kolaborasi",
      category: "menu",
      href: "/admin/clients",
      icon: Handshake,
      keywords: ["clients", "partners", "klien", "mitra", "partner"],
    },
    {
      id: "menu-social",
      title: isEn ? "Social & Channels" : "Media Sosial & Kehadiran",
      subtitle: isEn ? "Discord presence, GitHub, and social links" : "Profil sosial dan telemetri kehadiran",
      category: "menu",
      href: "/admin/social",
      icon: Share2,
      keywords: ["social", "github", "discord", "linkedin", "kontak"],
    },
    {
      id: "menu-resumes",
      title: isEn ? "CV & Resumes" : "Riwayat Unduhan CV",
      subtitle: isEn ? "Download tracker and CV files" : "Berkas CV PDF dan statistik unduhan",
      category: "menu",
      href: "/admin/resumes",
      icon: FileText,
      keywords: ["resume", "cv", "curriculum vitae", "unduh"],
    },
    {
      id: "menu-messages",
      title: isEn ? "Messages Inbox" : "Pesan Masuk",
      subtitle: isEn ? "Inquiries from public contact form" : "Pesan kolaborasi dari formulir kontak",
      category: "menu",
      href: "/admin/messages",
      icon: Mail,
      keywords: ["messages", "pesan", "inbox", "kontak", "email"],
    },
    {
      id: "menu-users",
      title: isEn ? "Users & 2FA Security" : "Pengguna & Keamanan 2FA",
      subtitle: isEn ? "Administrator accounts and two-factor auth" : "Akun admin dan autentikasi dua faktor",
      category: "menu",
      href: "/admin/users",
      icon: UserCheck,
      keywords: ["users", "pengguna", "admin", "2fa", "security", "keamanan"],
    },
    {
      id: "menu-backup",
      title: isEn ? "Backup & Data Recovery" : "Cadangan & Pemulihan Data",
      subtitle: isEn ? "Snapshot JSON backup and disaster recovery" : "Ekspor snapshot dan pemulihan database",
      category: "menu",
      href: "/admin/backup",
      icon: Database,
      keywords: ["backup", "restore", "cadangan", "snapshot", "json", "database", "pemulihan"],
    },
    {
      id: "menu-diagnostics",
      title: isEn ? "System Health & Diagnostics" : "Diagnostik & Telemetri Sistem",
      subtitle: isEn ? "Database latency, OAuth, AI, and APIs health" : "Status koneksi basis data, OAuth, AI, dan API eksternal",
      category: "menu",
      href: "/admin",
      icon: Activity,
      keywords: ["system", "health", "diagnostics", "telemetry", "status", "database", "api"],
    },
    {
      id: "menu-audit",
      title: isEn ? "Security Audit Logs" : "Log Audit Keamanan",
      subtitle: isEn ? "Authentication trace and security logs" : "Riwayat log akses dan aktivitas sistem",
      category: "menu",
      href: "/admin/users",
      icon: ShieldCheck,
      keywords: ["audit", "log", "security", "keamanan", "aktivitas"],
    },
    {
      id: "menu-profile",
      title: isEn ? "Developer Profile" : "Profil Pengembang",
      subtitle: isEn ? "Edit bio, headline, and personal ethos" : "Ubah biografi, avatar, dan data diri",
      category: "menu",
      href: "/admin/profile/edit",
      icon: User,
      keywords: ["profile", "bio", "profil", "avatar", "nama"],
    },
    {
      id: "menu-settings",
      title: isEn ? "System Settings" : "Pengaturan Sistem",
      subtitle: isEn ? "Global website configuration" : "Konfigurasi global platform",
      category: "menu",
      href: "/admin/settings",
      icon: Sliders,
      keywords: ["settings", "pengaturan", "konfigurasi", "config"],
    },

    // 3. Tautan Publik
    {
      id: "public-home",
      title: isEn ? "View Public Homepage" : "Buka Halaman Utama Publik",
      subtitle: isEn ? "Preview main portfolio homepage" : "Pratinjau beranda publik",
      category: "public",
      href: "/",
      icon: ExternalLink,
      external: true,
      keywords: ["public", "home", "beranda", "preview"],
    },
    {
      id: "public-projects",
      title: isEn ? "View Public Case Studies" : "Buka Halaman Studi Kasus",
      subtitle: isEn ? "Preview case studies gallery" : "Pratinjau galeri proyek",
      category: "public",
      href: "/case-studies",
      icon: ExternalLink,
      external: true,
      keywords: ["public", "case studies", "proyek"],
    },
    {
      id: "public-experience",
      title: isEn ? "View Public Experience" : "Buka Halaman Pengalaman",
      subtitle: isEn ? "Preview career and education timeline" : "Pratinjau linimasa karir",
      category: "public",
      href: "/experience",
      icon: ExternalLink,
      external: true,
      keywords: ["public", "experience", "karir"],
    },
    {
      id: "public-contact",
      title: isEn ? "View Public Contact" : "Buka Halaman Kontak",
      subtitle: isEn ? "Preview contact form and channels" : "Pratinjau halaman kontak publik",
      category: "public",
      href: "/contact",
      icon: ExternalLink,
      external: true,
      keywords: ["public", "contact", "kontak"],
    },
  ], [isEn]);

  // Filter items based on query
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

  // Reset index when search query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Global Escape key listener to guarantee dismissal from anywhere
  useEffect(() => {
    if (!isOpen) return;

    const handleGlobalEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener("keydown", handleGlobalEscape, true);
    return () => window.removeEventListener("keydown", handleGlobalEscape, true);
  }, [isOpen, onClose]);

  // Lock background scroll when palette is active
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Keyboard navigation inside palette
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
        handleSelectItem(target);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  const handleSelectItem = (item: CommandItem) => {
    onClose();
    if (item.external) {
      window.open(item.href, "_blank");
    } else {
      router.push(item.href);
    }
  };

  if (!isOpen || !mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-[#151518] rounded-2xl border border-zinc-200 dark:border-[#27272a] shadow-2xl overflow-hidden flex flex-col max-h-[80vh] sm:max-h-[580px] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Top Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#151518] shrink-0">
          <Search className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Type a menu name, action, or keyword..."
                : "Ketik nama menu, aksi cepat, atau kata kunci..."
            }
            className="w-full bg-transparent text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-zinc-100 dark:bg-[#202025] text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-white/10">
              ESC
            </kbd>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#202025] transition-colors cursor-pointer"
              aria-label={isEn ? "Close command palette" : "Tutup pencarian"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto p-2 space-y-1 table-scrollbar"
        >
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500 dark:text-zinc-400">
              <p>{isEn ? "No matching commands found." : "Tidak ada perintah atau menu yang cocok."}</p>
              <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                {isEn ? "Try searching for 'proyek', 'user', or 'tambah'." : "Coba kata kunci 'proyek', 'pengalaman', atau 'tambah'."}
              </p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#800020]/10 text-zinc-900 dark:text-white dark:bg-[#800020]/25"
                      : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-[#1d1d22]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                        isSelected
                          ? "bg-[#800020] text-white border-transparent shadow-xs"
                          : "bg-zinc-100 dark:bg-[#202025] text-zinc-600 dark:text-zinc-400 border-zinc-200/80 dark:border-white/5"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate leading-snug">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[9px] font-mono font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                        item.category === "actions"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                          : item.category === "public"
                          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          : "bg-zinc-100 dark:bg-[#25252a] text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-white/10"
                      }`}
                    >
                      {item.category === "actions"
                        ? isEn ? "Action" : "Aksi"
                        : item.category === "public"
                        ? isEn ? "Public" : "Publik"
                        : isEn ? "Nav" : "Menu"}
                    </span>
                    {isSelected && (
                      <CornerDownLeft className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Helper */}
        <div className="px-4 py-2.5 border-t border-zinc-200 dark:border-[#27272a] bg-zinc-50/80 dark:bg-[#121215] flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">↑</kbd>
              <kbd className="px-1 py-0.5 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">↓</kbd>
              <span>{isEn ? "Navigate" : "Pilih"}</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">↵</kbd>
              <span>{isEn ? "Open" : "Buka"}</span>
            </span>
          </div>
          <span>Horizon Command Palette</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
