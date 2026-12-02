"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  X,
  Home,
  FolderGit2,
  Layers,
  Cpu,
  Mail,
  CornerDownLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HTTP_ERROR_CATALOG } from "@/lib/http-errors";
import { CornerErrorMessage } from "@/components/ui/CornerErrorMessage";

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
      reasonId: "Tautan mengacu pada kepemimpinan tim atau keterlibatan organisasi",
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
  const def = HTTP_ERROR_CATALOG["404"];
  const copy = isId ? def.id : def.en;

  const attemptedPath = useSyncExternalStore(
    () => () => {},
    () => (typeof window !== "undefined" ? window.location.pathname : ""),
    () => ""
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const suggestion = resolveSmartSuggestion(attemptedPath);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
      descId: "Arsitektur sistem web, aplikasi skala produksi, dan studi kasus rekayasa.",
      descEn: "Web system architecture, production applications, and engineering case studies.",
      href: "/projects",
      tag: "/projects",
      icon: FolderGit2,
    },
    {
      titleId: "Rekam Jejak Profesional",
      titleEn: "Career Trajectory",
      descId: "Riwayat peran profesional, kepemimpinan teknis, dan pengalaman industri.",
      descEn: "Professional career history, engineering leadership, and execution impact.",
      href: "/experience",
      tag: "/experience",
      icon: Layers,
    },
    {
      titleId: "Profil & Filosofi Rekayasa",
      titleEn: "About & Engineering Ethos",
      descId: "Pola pikir sistematis, standar kualitas rekayasa, dan kapabilitas inti.",
      descEn: "Systematic mindset, engineering quality standards, and core capabilities.",
      href: "/about",
      tag: "/about",
      icon: Cpu,
    },
    {
      titleId: "Saluran Kontak & Diskusi",
      titleEn: "Direct Inquiry & Contact",
      descId: "Ketersediaan kolaborasi proyek, konsultasi arsitektur, dan pesan langsung.",
      descEn: "Collaboration availability, system architecture consulting, and direct inquiries.",
      href: "/contact",
      tag: "/contact",
      icon: Mail,
    },
  ];

  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative w-full max-w-6xl mx-auto py-12 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10 font-sans"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Focal 404 Display, Search & Primary Actions */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <div className="w-full pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-3">
              {copy.protocolLabel}
            </p>
            <div className="font-geist text-6xl sm:text-7xl lg:text-[5.5rem] font-bold tracking-tighter tabular-nums leading-none text-slate-900 dark:text-slate-100 select-none">
              404
            </div>
          </div>

          <h1
            id="not-found-heading"
            className="font-geist text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4 leading-tight"
          >
            {copy.title}
          </h1>

          <p className="max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300 font-normal leading-relaxed mb-6">
            {copy.description}
          </p>

          {/* Smart Route Suggestion when path matches known sections */}
          {suggestion && (
            <div className="w-full max-w-xl mb-6 p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono font-semibold tracking-wide uppercase text-sky-700 dark:text-sky-300 mb-1">
                  {isId ? "Rekomendasi Rute Terdekat" : "Intended Route Match"}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {isId ? suggestion.reasonId : suggestion.reasonEn}
                </p>
              </div>
              <Link
                href={suggestion.href}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <span>{isId ? suggestion.labelId : suggestion.labelEn}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          {/* Quick Search Form with visible accessible label */}
          <form onSubmit={handleSearchSubmit} className="w-full max-w-xl mb-6">
            <label
              htmlFor="not-found-search"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2"
            >
              {isId ? "Cari proyek atau studi kasus" : "Search projects or case studies"}
            </label>
            <div className="relative flex items-center">
              <div
                className="absolute left-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              >
                <Search className="w-4 h-4" />
              </div>

              <input
                ref={searchInputRef}
                id="not-found-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isId
                    ? "Ketik kata kunci proyek... (tekan '/' untuk fokus)"
                    : "Type project keyword... (press '/' to focus)"
                }
                className="w-full min-h-[48px] pl-10 pr-28 py-2.5 rounded-xl bg-white dark:bg-[#101726] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-500/25 transition-colors"
              />

              <div className="absolute right-1.5 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    aria-label={isId ? "Hapus pencarian" : "Clear search"}
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="submit"
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-100 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  aria-label={isId ? "Kirim Pencarian" : "Submit Search"}
                >
                  <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Enter</span>
                </button>
              </div>
            </div>
          </form>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0f17]"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>{isId ? "Kembali ke Beranda" : "Return Home"}</span>
            </Link>

            <button
              type="button"
              onClick={handleBack}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white dark:bg-[#101726] hover:bg-slate-100 dark:hover:bg-[#162032] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ArrowLeft className="w-4 h-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
              <span>{isId ? "Halaman Sebelumnya" : "Previous Page"}</span>
            </button>
          </div>

          {/* Keyboard Affordance Indicator */}
          <div className="hidden sm:inline-flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#101726] border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300">
            <span className="select-none">{isId ? "Pintasan:" : "Shortcuts:"}</span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#162032] border border-slate-300 dark:border-slate-700 text-[11px] font-semibold">
                H
              </kbd>
              <span>{isId ? "Beranda" : "Home"}</span>
            </span>
            <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
              /
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#162032] border border-slate-300 dark:border-slate-700 text-[11px] font-semibold">
                /
              </kbd>
              <span>{isId ? "Cari" : "Search"}</span>
            </span>
          </div>
        </div>

        {/* Right Column: Curated Destinations & Recovery Steps */}
        <div className="lg:col-span-5 w-full">
          <div className="rounded-2xl bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <h2 className="font-geist text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              {isId ? "Navigasi Destinasi Utama" : "Key Portfolio Destinations"}
            </h2>

            <div className="space-y-2.5 mb-6">
              {destinationCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.href}
                    href={card.href}
                    className="group block p-3.5 rounded-xl bg-slate-50 dark:bg-[#0b0f17] hover:bg-slate-100 dark:hover:bg-[#162032] border border-slate-200/80 dark:border-slate-800 hover:border-sky-600/40 dark:hover:border-sky-400/40 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 transition-colors mt-0.5">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-geist text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                            {isId ? card.titleId : card.titleEn}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">
                            {isId ? card.descId : card.descEn}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 mt-1 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2.5">
                {copy.recoveryTitle}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {copy.recoverySteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-left corner diagnostic dock for attempted route & 404 details */}
      <CornerErrorMessage
        statusCode="404"
        severity="info"
        message={
          isId
            ? "Rute yang diminta tidak ditemukan di server."
            : "The requested route could not be resolved on this server."
        }
        attemptedPath={attemptedPath}
        language={language}
        variant="portfolio"
        defaultExpanded={false}
      />
    </section>
  );
}

export default NotFoundView;
