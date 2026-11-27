"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  X,
  Copy,
  Check,
  Home,
  FolderGit2,
  Layers,
  Cpu,
  Mail,
  CornerDownLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface RouteSuggestion {
  labelId: string;
  labelEn: string;
  href: string;
  reasonId: string;
  reasonEn: string;
}

function resolveSmartSuggestion(path: string): RouteSuggestion | null {
  const clean = path.toLowerCase().trim();
  if (!clean || clean === "/") return null;

  if (
    clean.includes("project") ||
    clean.includes("karya") ||
    clean.includes("porto") ||
    clean.includes("work") ||
    clean.includes("case") ||
    clean.includes("studi")
  ) {
    return {
      href: "/projects",
      labelId: "Koleksi Proyek & Studi Kasus",
      labelEn: "Projects & Case Studies",
      reasonId: "Tautan mengacu pada portofolio proyek atau studi kasus rekayasa",
      reasonEn: "Path matches engineering projects or case studies",
    };
  }

  if (
    clean.includes("exp") ||
    clean.includes("karir") ||
    clean.includes("career") ||
    clean.includes("kerja") ||
    clean.includes("cv") ||
    clean.includes("resume") ||
    clean.includes("pengalaman")
  ) {
    return {
      href: "/experience",
      labelId: "Rekam Jejak & Pengalaman",
      labelEn: "Career Trajectory & Experience",
      reasonId: "Tautan mengacu pada riwayat peran profesional atau curriculum vitae",
      reasonEn: "Path matches career history or professional curriculum vitae",
    };
  }

  if (
    clean.includes("about") ||
    clean.includes("tentang") ||
    clean.includes("profil") ||
    clean.includes("bio") ||
    clean.includes("stack") ||
    clean.includes("tech") ||
    clean.includes("filosofi")
  ) {
    return {
      href: "/about",
      labelId: "Tentang & Filosofi Rekayasa",
      labelEn: "About & Engineering Ethos",
      reasonId: "Tautan mengacu pada profil analitis, filosofi kerja, atau pilar keahlian",
      reasonEn: "Path matches engineering ethos, background, or capability pillars",
    };
  }

  if (
    clean.includes("contact") ||
    clean.includes("kontak") ||
    clean.includes("hubungi") ||
    clean.includes("email") ||
    clean.includes("wa") ||
    clean.includes("reach") ||
    clean.includes("pesan")
  ) {
    return {
      href: "/contact",
      labelId: "Saluran Kontak & Diskusi",
      labelEn: "Contact & Inquiries",
      reasonId: "Tautan mengacu pada formulir komunikasi atau kontak langsung",
      reasonEn: "Path matches direct communication or inquiry channel",
    };
  }

  if (
    clean.includes("cert") ||
    clean.includes("sertif") ||
    clean.includes("kursus") ||
    clean.includes("course") ||
    clean.includes("lisensi") ||
    clean.includes("kredensial")
  ) {
    return {
      href: "/certificates",
      labelId: "Sertifikasi & Kredensial",
      labelEn: "Certifications & Credentials",
      reasonId: "Tautan mengacu pada lisensi kompetensi atau sertifikasi industri",
      reasonEn: "Path matches verified professional credentials",
    };
  }

  if (
    clean.includes("activit") ||
    clean.includes("kegiatan") ||
    clean.includes("organisasi") ||
    clean.includes("org") ||
    clean.includes("komunitas")
  ) {
    return {
      href: "/experience?tab=organization",
      labelId: "Organisasi & Aktivitas",
      labelEn: "Organizations & Activities",
      reasonId: "Tautan mengacu pada kepemimpinan tim atau keterlibatan organisasi di halaman Experience",
      reasonEn: "Path matches organizational leadership or activities inside Experience",
    };
  }

  if (
    clean.includes("process") ||
    clean.includes("alur") ||
    clean.includes("metode") ||
    clean.includes("flow") ||
    clean.includes("step")
  ) {
    return {
      href: "/process",
      labelId: "Alur & Metodologi Kerja",
      labelEn: "Methodology & Process",
      reasonId: "Tautan mengacu pada siklus perancangan sistem dan alur kerja",
      reasonEn: "Path matches engineering execution methodology",
    };
  }

  return null;
}

export function NotFoundView() {
  const router = useRouter();
  const { language } = useLanguage();
  const isId = language === "id";

  const [attemptedPath, setAttemptedPath] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setAttemptedPath(window.location.pathname);
    }
  }, []);

  const suggestion = resolveSmartSuggestion(attemptedPath);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input or textarea
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (e.key === "/" && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === "Escape") {
        if (isInput) {
          searchInputRef.current?.blur();
        } else if (typeof window !== "undefined" && window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
        return;
      }

      if ((e.key === "h" || e.key === "H") && !isInput) {
        e.preventDefault();
        router.push("/");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  const handleCopyPath = () => {
    if (attemptedPath) {
      navigator.clipboard.writeText(attemptedPath);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      router.push(`/projects?q=${encodeURIComponent(query)}`);
    } else {
      router.push("/projects");
    }
  };

  const destinationCards = [
    {
      titleId: "Karya & Proyek Terpilih",
      titleEn: "Featured Case Studies",
      descId: "Arsitektur sistem web, aplikasi skala produksi, dan etalase kreasi digital.",
      descEn: "Web system architecture, production-grade applications, and digital crafts.",
      href: "/projects",
      badgeId: "Studi Kasus",
      badgeEn: "Case Studies",
      icon: FolderGit2,
    },
    {
      titleId: "Rekam Jejak Profesional",
      titleEn: "Career Trajectory",
      descId: "Riwayat peran profesional, kepemimpinan teknis, dan pencapaian rekayasa sistem.",
      descEn: "Professional career history, engineering leadership, and execution impact.",
      href: "/experience",
      badgeId: "Karier & CV",
      badgeEn: "Experience & CV",
      icon: Layers,
    },
    {
      titleId: "Profil & Filosofi Rekayasa",
      titleEn: "About & Engineering Ethos",
      descId: "Pola pikir sistematis, standar kualitas rekayasa, dan pilar keahlian analitis.",
      descEn: "Systematic mindset, engineering quality standards, and skill pillars.",
      href: "/about",
      badgeId: "Profil & Stack",
      badgeEn: "Profile & Stack",
      icon: Cpu,
    },
    {
      titleId: "Saluran Kontak & Diskusi",
      titleEn: "Direct Inquiry & Contact",
      descId: "Ketersediaan kolaborasi proyek, konsultasi arsitektur sistem, dan respon cepat.",
      descEn: "Collaboration availability, system architecture consulting, and fast direct response.",
      href: "/contact",
      badgeId: "Terbuka untuk Proyek",
      badgeEn: "Open for Inquiries",
      icon: Mail,
    },
  ];

  return (
    <section className="relative w-full min-h-[calc(100vh-140px)] flex flex-col justify-center items-center py-12 sm:py-20 px-4 sm:px-6 lg:px-8 font-sans overflow-hidden">
      {/* Editorial Watermark (Confined, clean, no blur bloom) */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-geist font-black text-[130px] sm:text-[220px] md:text-[280px] tracking-tighter text-slate-900/[0.03] dark:text-slate-100/[0.03] select-none pointer-events-none -z-10 leading-none"
      >
        404
      </div>

      <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center">
        {/* Headline */}
        <h1 className="font-geist text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4 leading-tight">
          {isId ? "Halaman Tidak Ditemukan" : "Page Not Found"}
        </h1>

        {/* Narrative Description */}
        <p className="max-w-xl text-sm sm:text-base text-stone-600 dark:text-stone-400 font-normal leading-relaxed mb-6">
          {isId
            ? "Rute yang Anda tuju tidak terdaftar, telah direstrukturisasi ke tautan baru, atau URL yang dimasukkan mengalami kesalahan ketik."
            : "The requested path does not exist on this server, has been reorganized, or the entered URL contained a typographical error."}
        </p>

        {/* Attempted Path Diagnostic Pill */}
        {attemptedPath && attemptedPath !== "/" && (
          <div className="inline-flex items-center gap-2 mb-8 px-3.5 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 text-xs font-mono text-stone-600 dark:text-stone-400 max-w-full">
            <span className="text-[10px] uppercase font-semibold text-stone-500 dark:text-stone-400 select-none">
              Path:
            </span>
            <span className="truncate max-w-[200px] sm:max-w-md font-medium text-slate-800 dark:text-slate-200">
              {attemptedPath}
            </span>
            <button
              type="button"
              onClick={handleCopyPath}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1.5 rounded-lg hover:bg-stone-200/80 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title={isId ? "Salin URL" : "Copy URL"}
              aria-label={isId ? "Salin URL" : "Copy URL"}
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}

        {/* Smart Route Suggestion (Heuristic Match) */}
        {suggestion && (
          <div className="w-full max-w-xl mb-8 p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-800/60 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div>
              <div className="text-[11px] font-semibold tracking-wide uppercase text-sky-700 dark:text-sky-400 mb-1">
                {isId ? "Rekomendasi Rute Terdekat" : "Intended Route Match"}
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-300">
                {isId ? suggestion.reasonId : suggestion.reasonEn}:
              </p>
            </div>
            <Link
              href={suggestion.href}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap transition-all shadow-xs cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <span>{isId ? suggestion.labelId : suggestion.labelEn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Quick Search Form */}
        <form
          onSubmit={handleSearchSubmit}
          className="w-full max-w-lg mb-8 relative group"
        >
          <div className="relative flex items-center">
            <div className="absolute left-3.5 flex items-center pointer-events-none text-stone-400 group-focus-within:text-sky-500 transition-colors">
              <Search className="w-4 h-4" />
            </div>

            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isId
                  ? "Ketik topik atau proyek yang dicari... (tekan '/' untuk fokus)"
                  : "Search projects or topics... (press '/' to focus)"
              }
              className="w-full pl-10 pr-24 py-2.5 sm:py-3 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 shadow-2xs transition-all"
            />

            <div className="absolute right-2 flex items-center gap-1.5">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                  className="min-h-[32px] min-w-[32px] flex items-center justify-center p-1 rounded-md text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  aria-label={isId ? "Hapus pencarian" : "Clear search"}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                title={isId ? "Kirim Pencarian" : "Submit Search"}
              >
                <CornerDownLeft className="w-3 h-3 text-stone-400" />
                <span className="hidden sm:inline text-[11px]">Enter</span>
              </button>
            </div>
          </div>
        </form>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <Home className="w-3.5 h-3.5" />
            <span>{isId ? "Kembali ke Beranda" : "Return to Home"}</span>
          </Link>

          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-all cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
            <span>{isId ? "Halaman Sebelumnya" : "Previous Page"}</span>
          </button>
        </div>

        {/* Curated Destination Grid Header */}
        <div className="w-full text-left mb-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
            {isId ? "Navigasi Destinasi Utama" : "Key Portfolio Destinations"}
          </div>
          <span className="text-[11px] text-stone-500 dark:text-stone-400 hidden sm:inline">
            {isId ? "Pilih salah satu portal" : "Select a portal"}
          </span>
        </div>

        {/* Curated Destination Cards Matrix */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-10 text-left">
          {destinationCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group relative p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/50 dark:hover:border-sky-500/40 hover:bg-white dark:hover:bg-slate-900 transition-all duration-200 hover:-translate-y-0.5 shadow-2xs hover:shadow-xs flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/90 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-stone-600 dark:text-stone-400">
                      {isId ? card.badgeId : card.badgeEn}
                    </span>
                  </div>
                  <h2 className="font-geist text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 mb-1 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {isId ? card.titleId : card.titleEn}
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed font-normal">
                    {isId ? card.descId : card.descEn}
                  </p>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs font-medium text-stone-500 dark:text-stone-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  <span>{isId ? "Kunjungi Portal" : "Explore Portal"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Keyboard Affordance Indicator */}
        <div className="hidden sm:inline-flex items-center gap-4 px-4 py-2 rounded-full bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 text-[11px] font-mono text-stone-600 dark:text-stone-400">
          <span className="text-stone-500 dark:text-stone-400 select-none">
            {isId ? "Pintasan Keyboard:" : "Keyboard Shortcuts:"}
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              H
            </kbd>
            <span>{isId ? "Beranda" : "Home"}</span>
          </span>
          <span className="text-stone-300 dark:text-stone-700">•</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              ESC
            </kbd>
            <span>{isId ? "Kembali" : "Back"}</span>
          </span>
          <span className="text-stone-300 dark:text-stone-700">•</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              /
            </kbd>
            <span>{isId ? "Cari" : "Search"}</span>
          </span>
        </div>
      </div>
    </section>
  );
}

export default NotFoundView;
