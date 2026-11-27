"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
  CornerDownLeft,
  Compass,
  HelpCircle,
  Database,
  Activity,
  X,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export type CategoryFilter = "all" | "actions" | "menu" | "public";

export interface SearchItem {
  id: string;
  title: string;
  subtitle?: string;
  category: "actions" | "menu" | "public";
  href: string;
  icon: React.ElementType;
  keywords?: string[];
  external?: boolean;
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return text;
  const escaped = query.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <span
        key={i}
        className="text-[#800020] dark:text-[#ffb2b6] font-bold bg-[#800020]/10 dark:bg-[#800020]/30 rounded-xs px-0.5"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

export function AdminGlobalSearch() {
  const router = useRouter();
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isEn = language === "en";

  const allItems: SearchItem[] = useMemo(
    () => [
      // 1. Aksi Cepat
      {
        id: "action-add-project",
        title: isEn ? "Add New Project" : "Tambah Proyek Baru",
        subtitle: isEn ? "Create new portfolio case study" : "Buat studi kasus proyek baru",
        category: "actions",
        href: "/admin/projects/create",
        icon: PlusCircle,
        keywords: ["create", "project", "portfolio", "proyek", "buat", "tambah", "case study"],
      },
      {
        id: "action-add-experience",
        title: isEn ? "Add Experience" : "Tambah Riwayat Pengalaman",
        subtitle: isEn ? "Work, education, or organization" : "Karir, pendidikan, atau organisasi",
        category: "actions",
        href: "/admin/experience/create",
        icon: PlusCircle,
        keywords: ["create", "experience", "karir", "pekerjaan", "pengalaman", "tambah", "riwayat"],
      },
      {
        id: "action-add-certification",
        title: isEn ? "Add Certification" : "Tambah Sertifikasi / Kursus",
        subtitle: isEn ? "Upload certificate document or credential" : "Unggah dokumen sertifikat atau lisensi",
        category: "actions",
        href: "/admin/certifications/create",
        icon: PlusCircle,
        keywords: ["create", "certification", "kursus", "sertifikat", "lisensi", "tambah", "kredensial"],
      },
      {
        id: "action-add-activity",
        title: isEn ? "Add Activity / Organization" : "Tambah Kegiatan / Organisasi",
        subtitle: isEn ? "Record community or event activity" : "Catat partisipasi komunitas atau acara",
        category: "actions",
        href: "/admin/activities/create",
        icon: PlusCircle,
        keywords: ["create", "activity", "kegiatan", "organisasi", "tambah", "volunteer"],
      },

      // 2. Menu Navigasi Modul Admin
      {
        id: "menu-dashboard",
        title: "Dashboard Overview",
        subtitle: isEn ? "KPI metrics and system statistics" : "Metrik KPI dan statistik sistem",
        category: "menu",
        href: "/admin",
        icon: LayoutDashboard,
        keywords: ["home", "overview", "beranda", "dasbor", "utama"],
      },
      {
        id: "menu-projects",
        title: isEn ? "Projects Management" : "Manajemen Proyek",
        subtitle: isEn ? "Manage showcase and portfolio case studies" : "Kelola proyek portofolio dan studi kasus",
        category: "menu",
        href: "/admin/projects",
        icon: FolderKanban,
        keywords: ["projects", "proyek", "portofolio", "case studies", "karya"],
      },
      {
        id: "menu-experience",
        title: isEn ? "Career & Education" : "Pengalaman & Karir",
        subtitle: isEn ? "Professional history and timeline" : "Riwayat pekerjaan dan pendidikan",
        category: "menu",
        href: "/admin/experience",
        icon: BriefcaseBusiness,
        keywords: ["experience", "career", "kerja", "pendidikan", "pengalaman", "karir"],
      },
      {
        id: "menu-certifications",
        title: isEn ? "Certifications & Credentials" : "Sertifikasi & Kursus",
        subtitle: isEn ? "Accredited credentials and certificates" : "Lisensi dan sertifikat pencapaian",
        category: "menu",
        href: "/admin/certifications",
        icon: Award,
        keywords: ["certifications", "sertifikat", "kursus", "bootcamp", "lisensi", "kredensial"],
      },
      {
        id: "menu-activities",
        title: isEn ? "Activities & Volunteering" : "Kegiatan & Organisasi",
        subtitle: isEn ? "Leadership and volunteering milestones" : "Partisipasi kepemimpinan dan pengabdian",
        category: "menu",
        href: "/admin/activities",
        icon: GraduationCap,
        keywords: ["activities", "kegiatan", "organisasi", "volunteer", "komunitas"],
      },
      {
        id: "menu-skills",
        title: isEn ? "Skills & Tech Stack" : "Keahlian & Teknologi",
        subtitle: isEn ? "Running ribbon tech badges" : "Teknologi dan stack di halaman utama",
        category: "menu",
        href: "/admin/skills",
        icon: Zap,
        keywords: ["skills", "tech", "stack", "keahlian", "teknologi", "framework"],
      },
      {
        id: "menu-metrics",
        title: isEn ? "Production Metrics" : "Statistik & Metrik",
        subtitle: isEn ? "High-impact telemetry numbers" : "Angka performa produksi dan telemetri",
        category: "menu",
        href: "/admin/metrics",
        icon: BarChart2,
        keywords: ["metrics", "stats", "metrik", "statistik", "telemetry", "kpi"],
      },
      {
        id: "menu-pillars",
        title: isEn ? "Pillars & Process" : "Pilar & Metodologi",
        subtitle: isEn ? "Engineering philosophy and workflow steps" : "Pilar arsitektur dan tahapan rekayasa",
        category: "menu",
        href: "/admin/pillars-process",
        icon: Workflow,
        keywords: ["pillars", "process", "pilar", "proses", "metodologi", "engineering"],
      },
      {
        id: "menu-explore",
        title: isEn ? "Explore Cards" : "Kartu Jelajah Beranda",
        subtitle: isEn ? "Interactive explore cards on homepage" : "Kartu navigasi interaktif pada halaman utama",
        category: "menu",
        href: "/admin/explore",
        icon: Compass,
        keywords: ["explore", "jelajah", "beranda", "cards", "kartu", "modular"],
      },
      {
        id: "menu-faq",
        title: isEn ? "FAQ & Inquiries" : "FAQ & Tanya Jawab",
        subtitle: isEn ? "Frequently asked questions for clients" : "Pertanyaan umum dan panduan kolaborasi",
        category: "menu",
        href: "/admin/faq",
        icon: HelpCircle,
        keywords: ["faq", "tanya jawab", "pertanyaan", "accordion", "contact", "pertanyaan"],
      },
      {
        id: "menu-clients",
        title: isEn ? "Partners & Clients" : "Klien & Mitra",
        subtitle: isEn ? "Partner logos and endorsements" : "Logo klien terpercaya dan kolaborasi",
        category: "menu",
        href: "/admin/clients",
        icon: Handshake,
        keywords: ["clients", "partners", "klien", "mitra", "partner", "kolaborasi"],
      },
      {
        id: "menu-social",
        title: isEn ? "Social & Channels" : "Media Sosial & Kehadiran",
        subtitle: isEn ? "Discord presence, GitHub, and social links" : "Profil sosial dan telemetri kehadiran",
        category: "menu",
        href: "/admin/social",
        icon: Share2,
        keywords: ["social", "github", "discord", "linkedin", "kontak", "sosial"],
      },
      {
        id: "menu-resumes",
        title: isEn ? "CV & Resumes" : "Riwayat Unduhan CV",
        subtitle: isEn ? "Download tracker and CV files" : "Berkas CV PDF dan statistik unduhan",
        category: "menu",
        href: "/admin/resumes",
        icon: FileText,
        keywords: ["resume", "cv", "curriculum vitae", "unduh", "pdf"],
      },
      {
        id: "menu-messages",
        title: isEn ? "Messages Inbox" : "Pesan Masuk",
        subtitle: isEn ? "Inquiries from public contact form" : "Pesan kolaborasi dari formulir kontak",
        category: "menu",
        href: "/admin/messages",
        icon: Mail,
        keywords: ["messages", "pesan", "inbox", "kontak", "email", "inquiry"],
      },
      {
        id: "menu-users",
        title: isEn ? "Users & 2FA Security" : "Pengguna & Keamanan 2FA",
        subtitle: isEn ? "Administrator accounts and two-factor auth" : "Akun admin dan autentikasi dua faktor",
        category: "menu",
        href: "/admin/users",
        icon: UserCheck,
        keywords: ["users", "pengguna", "admin", "2fa", "security", "keamanan", "totp"],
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
        keywords: ["audit", "log", "security", "keamanan", "aktivitas", "jejak"],
      },
      {
        id: "menu-profile",
        title: isEn ? "Developer Profile" : "Profil Pengembang",
        subtitle: isEn ? "Edit bio, headline, and personal ethos" : "Ubah biografi, avatar, dan data diri",
        category: "menu",
        href: "/admin/profile/edit",
        icon: User,
        keywords: ["profile", "bio", "profil", "avatar", "nama", "headline"],
      },
      {
        id: "menu-settings",
        title: isEn ? "System Settings & Profile" : "Pengaturan Sistem & Profil",
        subtitle: isEn ? "Global profile and account settings" : "Pengaturan profil, keamanan, dan akun",
        category: "menu",
        href: "/admin/profile",
        icon: Sliders,
        keywords: ["settings", "pengaturan", "konfigurasi", "config", "profile"],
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
        keywords: ["public", "home", "beranda", "preview", "depan"],
      },
      {
        id: "public-projects",
        title: isEn ? "View Public Case Studies" : "Buka Halaman Studi Kasus",
        subtitle: isEn ? "Preview case studies gallery" : "Pratinjau galeri proyek",
        category: "public",
        href: "/projects",
        icon: ExternalLink,
        external: true,
        keywords: ["public", "case studies", "proyek", "galeri"],
      },
      {
        id: "public-experience",
        title: isEn ? "View Public Experience" : "Buka Halaman Pengalaman",
        subtitle: isEn ? "Preview career and education timeline" : "Pratinjau linimasa karir",
        category: "public",
        href: "/experience",
        icon: ExternalLink,
        external: true,
        keywords: ["public", "experience", "karir", "linimasa"],
      },
      {
        id: "public-contact",
        title: isEn ? "View Public Contact" : "Buka Halaman Kontak",
        subtitle: isEn ? "Preview contact form and channels" : "Pratinjau halaman kontak publik",
        category: "public",
        href: "/contact",
        icon: ExternalLink,
        external: true,
        keywords: ["public", "contact", "kontak", "kolaborasi"],
      },
    ],
    [isEn]
  );

  // Filter items based on query & selected category
  const filteredItems = useMemo(() => {
    const q = query.toLowerCase().trim();

    return allItems.filter((item) => {
      // 1. Category tab filter
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }

      // 2. Query filter
      if (!q) return true;

      const matchTitle = item.title.toLowerCase().includes(q);
      const matchSubtitle = item.subtitle?.toLowerCase().includes(q);
      const matchKeywords = item.keywords?.some((k) => k.toLowerCase().includes(q));
      return matchTitle || matchSubtitle || matchKeywords;
    });
  }, [allItems, query, activeCategory]);

  // Counts for Category Pills
  const counts = useMemo(() => {
    const q = query.toLowerCase().trim();
    const matchesQuery = (item: SearchItem) => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.keywords?.some((k) => k.toLowerCase().includes(q))
      );
    };

    const matching = allItems.filter(matchesQuery);
    return {
      all: matching.length,
      actions: matching.filter((i) => i.category === "actions").length,
      menu: matching.filter((i) => i.category === "menu").length,
      public: matching.filter((i) => i.category === "public").length,
    };
  }, [allItems, query]);

  // Reset selected index when query, category, or results count change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  // Global Ctrl+K / Cmd+K listener to focus inline search
  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setIsOpen(true);
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Dismiss dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Smooth scroll item into view
  const scrollActiveItemIntoView = useCallback((index: number) => {
    if (listRef.current) {
      const items = listRef.current.querySelectorAll<HTMLElement>("[data-search-item]");
      if (items[index]) {
        items[index].scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }, []);

  const handleSelectItem = useCallback((item: SearchItem) => {
    setIsOpen(false);
    setQuery("");
    inputRef.current?.blur();
    if (item.external) {
      window.open(item.href, "_blank");
    } else {
      router.push(item.href);
    }
  }, [router]);

  // Keyboard navigation within the input / dropdown
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const nextIndex = (selectedIndex + 1) % filteredItems.length;
      setSelectedIndex(nextIndex);
      scrollActiveItemIntoView(nextIndex);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const nextIndex = selectedIndex <= 0 ? filteredItems.length - 1 : selectedIndex - 1;
      setSelectedIndex(nextIndex);
      scrollActiveItemIntoView(nextIndex);
    } else if (e.key === "Home") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      setSelectedIndex(0);
      scrollActiveItemIntoView(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const lastIndex = filteredItems.length - 1;
      setSelectedIndex(lastIndex);
      scrollActiveItemIntoView(lastIndex);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const nextIndex = Math.min(selectedIndex + 5, filteredItems.length - 1);
      setSelectedIndex(nextIndex);
      scrollActiveItemIntoView(nextIndex);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      if (filteredItems.length === 0) return;
      const nextIndex = Math.max(selectedIndex - 5, 0);
      setSelectedIndex(nextIndex);
      scrollActiveItemIntoView(nextIndex);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredItems[selectedIndex];
      if (target) {
        handleSelectItem(target);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) {
        setQuery("");
      } else {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    }
  };

  const categoryTabs: { key: CategoryFilter; label: string; count: number }[] = [
    { key: "all", label: isEn ? "All" : "Semua", count: counts.all },
    { key: "actions", label: isEn ? "Quick Actions" : "Aksi Cepat", count: counts.actions },
    { key: "menu", label: isEn ? "Modules" : "Menu Modul", count: counts.menu },
    { key: "public", label: isEn ? "Public" : "Tautan Publik", count: counts.public },
  ];

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      {/* 1. Ecommerce-Style Embedded Search Box */}
      <div
        className={`flex items-center w-full h-9 rounded-xl border transition-all duration-200 overflow-hidden pr-2 ${
          isOpen
            ? "bg-white dark:bg-[#18181b] border-[#800020] dark:border-[#ffb2b6]/60 shadow-sm ring-2 ring-[#800020]/10 dark:ring-[#800020]/25"
            : "bg-zinc-100/90 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#27272a] hover:bg-white dark:hover:bg-[#202024] hover:border-zinc-300 dark:hover:border-zinc-700 shadow-2xs"
        }`}
      >
        {/* Left Search Icon */}
        <div className="flex items-center justify-center pl-3 pr-2 h-full text-zinc-400 dark:text-[#71717a] shrink-0">
          <Search className="w-3.5 h-3.5" />
        </div>

        {/* Real Native Search Input */}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls="admin-search-listbox"
          aria-activedescendant={
            filteredItems[selectedIndex] ? `search-item-${filteredItems[selectedIndex].id}` : undefined
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={
            isEn
              ? "Search modules, quick actions... (Ctrl+K)"
              : "Cari menu, aksi, proyek... (Ctrl+K)"
          }
          className="w-full bg-transparent text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-[#71717a] focus:outline-none py-1.5"
          autoComplete="off"
          spellCheck={false}
        />

        {/* Right Trailing Icons (Clear Button or Shortcut Badge) */}
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-[#27272a] transition-colors cursor-pointer shrink-0"
            aria-label="Bersihkan pencarian"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-md bg-white dark:bg-[#25252a] text-zinc-400 dark:text-zinc-500 border border-zinc-200/80 dark:border-white/10 shrink-0 shadow-2xs pointer-events-none select-none">
            <span className="text-[11px]">⌘</span>K
          </kbd>
        )}
      </div>

      {/* 2. Floating Dropdown (Clean, Minimalist, No Blur / No Fullscreen Dim) */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 sm:min-w-[440px] max-w-lg mt-2 bg-white dark:bg-[#151518] rounded-2xl border border-zinc-200/90 dark:border-[#27272a] shadow-xl shadow-zinc-900/10 dark:shadow-2xl dark:shadow-black/70 z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150 flex flex-col">
          {/* Category Filter Pills Ribbon */}
          <div className="px-3 py-2 border-b border-zinc-100 dark:border-[#27272a]/70 bg-zinc-50/80 dark:bg-[#121215] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-[#800020] text-white shadow-2xs font-semibold"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-[#202025] hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded-full font-mono ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-zinc-200 dark:bg-[#27272d] text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Results List */}
          <div
            id="admin-search-listbox"
            role="listbox"
            ref={listRef}
            className="max-h-[340px] overflow-y-auto p-1.5 space-y-0.5 table-scrollbar"
          >
            {filteredItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                <p>{isEn ? "No matching menu or actions found." : "Tidak ada menu atau aksi yang cocok."}</p>
                <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                  {isEn
                    ? "Try searching for 'project', 'message', or 'user'."
                    : "Coba kata kunci 'proyek', 'pesan', atau 'user'."}
                </p>
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const Icon = item.icon;

                return (
                  <div
                    key={item.id}
                    id={`search-item-${item.id}`}
                    role="option"
                    aria-selected={isSelected}
                    data-search-item
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl cursor-pointer transition-colors text-left ${
                      isSelected
                        ? "bg-[#800020]/10 text-zinc-900 dark:text-white dark:bg-[#800020]/25"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-[#1d1d22]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                          isSelected
                            ? "bg-[#800020] text-white border-transparent shadow-xs"
                            : "bg-zinc-100 dark:bg-[#202025] text-zinc-600 dark:text-zinc-400 border-zinc-200/80 dark:border-white/5"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate leading-tight">
                          {highlightMatch(item.title, query)}
                        </p>
                        {item.subtitle && (
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
                            {highlightMatch(item.subtitle, query)}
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
                          : isEn ? "Menu" : "Menu"}
                      </span>
                      {isSelected && (
                        <div className="flex items-center gap-1 text-[#800020] dark:text-[#ffb2b6] text-[10px] font-medium font-mono">
                          <CornerDownLeft className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Minimalist Footer Navigation Guide */}
          <div className="px-3.5 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/80 dark:bg-[#121215] flex items-center justify-between text-[10px] text-zinc-400 dark:text-zinc-500 shrink-0 font-sans">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.2 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">↑</kbd>
                <kbd className="px-1 py-0.2 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">↓</kbd>
                <span>{isEn ? "Navigate" : "Pilih"}</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.2 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">↵</kbd>
                <span>{isEn ? "Open" : "Buka"}</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.2 rounded bg-zinc-200/70 dark:bg-[#202025] font-mono text-[9px]">esc</kbd>
                <span>{isEn ? "Close" : "Tutup"}</span>
              </span>
            </div>
            <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-600">Horizon Search</span>
          </div>
        </div>
      )}
    </div>
  );
}
