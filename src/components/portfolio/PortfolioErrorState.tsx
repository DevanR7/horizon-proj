"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  RotateCw,
  RotateCcw,
  ArrowLeft,
  Home,
  Compass,
  FolderGit2,
  Layers,
  Mail,
  LogIn,
  ArrowUpRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import {
  resolveHttpErrorDefinition,
  type HttpErrorCode,
} from "@/lib/http-errors";
import { CornerErrorMessage } from "@/components/ui/CornerErrorMessage";

export type PortfolioErrorType =
  | "400"
  | "401"
  | "403"
  | "404"
  | "405"
  | "408"
  | "429"
  | "500"
  | "502"
  | "503"
  | "504"
  | "505"
  | "database"
  | "chunk";

export interface PortfolioErrorStateProps {
  type?: PortfolioErrorType;
  statusCode?: string | number;
  badgeText?: string; // Kept for backwards compatibility
  title?: string;
  description?: string;
  error?: Error & { digest?: string };
  reset?: () => void;
  attemptedPath?: string;
  languageOverride?: "id" | "en";
  className?: string;
}

export function PortfolioErrorState({
  type = "404",
  statusCode,
  title,
  description,
  error,
  reset,
  attemptedPath,
  languageOverride,
  className,
}: PortfolioErrorStateProps) {
  const router = useRouter();
  const currentPathname = usePathname();
  const { language: contextLanguage } = useLanguage();
  const language = languageOverride || contextLanguage;
  const isId = language === "id";

  const clientPath = useSyncExternalStore(
    () => () => {},
    () => (typeof window !== "undefined" ? window.location.pathname : ""),
    () => currentPathname || ""
  );

  const effectivePath = attemptedPath || clientPath || currentPathname || "";

  const definition = resolveHttpErrorDefinition({
    type,
    statusCode,
    error,
  });
  const copy = isId ? definition.id : definition.en;
  const effectiveCode: HttpErrorCode | string =
    statusCode !== undefined && statusCode !== null && String(statusCode).trim().length > 0
      ? String(statusCode).trim().toUpperCase()
      : definition.code;

  const effectiveTitle = title || copy.title;
  const effectiveDescription = description || copy.description;

  const is404 = definition.code === "404";
  const is401 = definition.code === "401";

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const statusToneClass =
    definition.severity === "error"
      ? "text-rose-700 dark:text-rose-400"
      : definition.severity === "warning"
      ? "text-amber-700 dark:text-amber-300"
      : "text-sky-700 dark:text-sky-400";

  const safeDestinations = [
    {
      href: "/",
      label: isId ? "Beranda Utama" : "Home",
      path: "/",
      icon: Home,
    },
    {
      href: "/projects",
      label: isId ? "Karya & Proyek" : "Projects",
      path: "/projects",
      icon: FolderGit2,
    },
    {
      href: "/experience",
      label: isId ? "Pengalaman" : "Experience",
      path: "/experience",
      icon: Layers,
    },
    {
      href: "/contact",
      label: isId ? "Kontak & Laporan" : "Contact",
      path: "/contact",
      icon: Mail,
    },
  ];

  // Ensure corner error panel always displays meaningful context even for HTTP status pages without a JS Error object
  const cornerErrorDetail =
    error?.message ||
    `${copy.protocolLabel}: ${effectiveDescription}`;

  return (
    <section
      aria-labelledby="portfolio-error-heading"
      className={cn(
        "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20 lg:py-24 font-sans relative",
        className
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Focal Status Code, Explanation & Primary Recovery */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <div className="w-full pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
            <p
              className={cn(
                "font-mono text-xs font-semibold uppercase tracking-wider mb-3",
                statusToneClass
              )}
            >
              {copy.protocolLabel}
            </p>
            <div className="font-geist text-6xl sm:text-7xl lg:text-[5.5rem] font-bold tracking-tighter tabular-nums leading-none text-slate-900 dark:text-slate-100 select-none">
              {effectiveCode}
            </div>
          </div>

          <h1
            id="portfolio-error-heading"
            className="font-geist text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4 leading-tight"
          >
            {effectiveTitle}
          </h1>

          <p className="max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300 font-normal leading-relaxed mb-8">
            {effectiveDescription}
          </p>

          {/* Action Row: Clear primary vs secondary hierarchy with >= 44px touch targets */}
          <div className="flex flex-wrap items-center gap-3">
            {reset && (
              <button
                type="button"
                onClick={() => reset()}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0f17]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? "Coba Lagi" : "Try Again"}</span>
              </button>
            )}

            {!reset && is401 && (
              <Link
                href="/admin/login"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0f17]"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? "Masuk ke Akun" : "Sign In"}</span>
              </Link>
            )}

            {!reset && !is401 && definition.primaryAction === "refresh" && (
              <button
                type="button"
                onClick={handleRefresh}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0f17]"
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? "Muat Ulang Halaman" : "Refresh Page"}</span>
              </button>
            )}

            {(reset || (!is401 && definition.primaryAction !== "refresh")) && (
              <Link
                href="/"
                className={cn(
                  "min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0f17]",
                  !reset && definition.primaryAction !== "refresh"
                    ? "bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950"
                    : "bg-white dark:bg-[#101726] hover:bg-slate-100 dark:hover:bg-[#162032] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                )}
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>{isId ? "Kembali ke Beranda" : "Return Home"}</span>
              </Link>
            )}

            {reset && (
              <button
                type="button"
                onClick={handleRefresh}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#101726] hover:bg-slate-100 dark:hover:bg-[#162032] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <RotateCw className="w-4 h-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                <span>{isId ? "Muat Ulang" : "Refresh"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleBack}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#101726] hover:bg-slate-100 dark:hover:bg-[#162032] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ArrowLeft className="w-4 h-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
              <span>{isId ? "Halaman Sebelumnya" : "Previous Page"}</span>
            </button>

            {is404 && (
              <Link
                href="/projects"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#101726] hover:bg-slate-100 dark:hover:bg-[#162032] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-colors cursor-pointer active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Compass className="w-4 h-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                <span>{isId ? "Jelajahi Karya" : "Explore Works"}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right Column: Structured Recovery Guidance & Verified Destinations */}
        <div className="lg:col-span-5 w-full">
          <div className="rounded-2xl bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
            <h2 className="font-geist text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              {copy.recoveryTitle}
            </h2>

            <ol className="space-y-3 mb-6">
              {copy.recoverySteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs sm:text-[13px] leading-relaxed">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#162032] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{step}</span>
                </li>
              ))}
            </ol>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                {isId ? "Destinasi Terverifikasi" : "Verified Destinations"}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {safeDestinations.map((dest) => {
                  const Icon = dest.icon;
                  return (
                    <li key={dest.href}>
                      <Link
                        href={dest.href}
                        className="min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b0f17] hover:bg-slate-100 dark:hover:bg-[#162032] border border-slate-200/80 dark:border-slate-800 hover:border-sky-600/40 dark:hover:border-sky-400/40 transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className="w-4 h-4 text-slate-600 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 transition-colors"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {dest.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            {dest.path}
                          </span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-left corner error diagnostic message dock */}
      <CornerErrorMessage
        statusCode={effectiveCode}
        severity={definition.severity}
        message={cornerErrorDetail}
        digest={error?.digest}
        attemptedPath={effectivePath}
        language={language}
        variant="portfolio"
        defaultExpanded={Boolean(error?.message)}
      />
    </section>
  );
}
