"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  RotateCw,
  RotateCcw,
  ArrowLeft,
  Home,
  Compass,
  Copy,
  Check,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export type PortfolioErrorType = "404" | "403" | "401" | "500";

export interface PortfolioErrorStateProps {
  type?: PortfolioErrorType;
  statusCode?: string | number;
  badgeText?: string; // Kept for backwards compatibility
  title?: string;
  description?: string;
  error?: Error & { digest?: string };
  reset?: () => void;
  attemptedPath?: string;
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
  className,
}: PortfolioErrorStateProps) {
  const router = useRouter();
  const currentPathname = usePathname();
  const { language } = useLanguage();
  const isId = language === "id";

  const [copied, setCopied] = useState(false);
  const [pathCopied, setPathCopied] = useState(false);
  const [mountedPath, setMountedPath] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMountedPath(attemptedPath || window.location.pathname);
    }
  }, [attemptedPath, currentPathname]);

  const effectivePath = attemptedPath || mountedPath || currentPathname || "";

  // Content configuration per error type
  const is403 = type === "403" || type === "401";
  const is500 = type === "500" || Boolean(error);
  const is404 = !is403 && !is500;

  const isChunkError =
    error?.name === "ChunkLoadError" ||
    Boolean(
      error?.message &&
        (error.message.includes("ChunkLoadError") ||
          error.message.includes("Failed to load chunk") ||
          error.message.includes("Loading chunk"))
    );

  const effectiveCode = statusCode || (isChunkError ? "SYNC" : is404 ? "404" : is403 ? "403" : "500");

  let defaultTitle = isId ? "Halaman Tidak Ditemukan" : "Page Not Found";
  let defaultDesc = isId
    ? "Halaman yang Anda tuju tidak tersedia atau telah dipindahkan ke tautan baru."
    : "The page you are looking for doesn't exist or may have been moved.";

  if (isChunkError) {
    defaultTitle = isId ? "Pembaruan Versi Tersedia" : "New Version Available";
    defaultDesc = isId
      ? "Aplikasi telah diperbarui ke versi terbaru. Silakan klik Muat Ulang untuk memperbarui aset halaman."
      : "The application has been updated with new assets. Please click Refresh to update the page.";
  } else if (is403) {
    defaultTitle = isId ? "Akses Dibatasi" : "Access Restricted";
    defaultDesc = isId
      ? "Arsip atau proyek ini bersifat terbatas atau membutuhkan izin otorisasi khusus."
      : "This archive or project is private or requires authorized access.";
  } else if (is500) {
    defaultTitle = isId ? "Terjadi Kendala Sistem" : "Something Went Wrong";
    defaultDesc = isId
      ? "Terjadi kendala saat memuat halaman ini. Silakan coba muat ulang atau kembali ke beranda."
      : "An unexpected issue occurred while loading this page. Please try refreshing or return to the home page.";
  }

  const effectiveTitle = title || defaultTitle;
  const effectiveDescription = description || defaultDesc;

  const handleCopyPath = () => {
    if (effectivePath) {
      navigator.clipboard.writeText(effectivePath);
      setPathCopied(true);
      setTimeout(() => setPathCopied(false), 2000);
    }
  };

  const handleCopyError = () => {
    if (error?.message) {
      navigator.clipboard.writeText(error.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

  return (
    <div
      className={cn(
        "w-full max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24 flex flex-col items-center justify-center text-center font-sans relative",
        className
      )}
    >
      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[440px] h-[220px] sm:h-[280px] bg-sky-500/[0.06] dark:bg-sky-400/[0.08] blur-[100px] pointer-events-none rounded-full"
      />

      {/* Clean Typography: Large Muted Number Header */}
      <span className="font-geist text-6xl sm:text-7xl font-bold tracking-tight text-stone-300/80 dark:text-stone-700/80 select-none block mb-1">
        {effectiveCode}
      </span>

      {/* Headline Title */}
      <h1 className="font-geist text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-3 leading-snug">
        {effectiveTitle}
      </h1>

      {/* Concise Natural Description */}
      <p className="max-w-md text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-normal leading-relaxed mb-6">
        {effectiveDescription}
      </p>

      {/* Clean Attempted Route Display (Simple Monospace Text, not a noisy box) */}
      {is404 && effectivePath && (
        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-lg bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono text-stone-600 dark:text-stone-400 max-w-full">
          <span className="text-[11px] text-stone-400 select-none">URL:</span>
          <span className="truncate max-w-[200px] sm:max-w-sm font-medium text-stone-800 dark:text-stone-200">
            {effectivePath}
          </span>
          <button
            type="button"
            onClick={handleCopyPath}
            className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
            title={isId ? "Salin URL" : "Copy URL"}
          >
            {pathCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      )}

      {/* Technical Error Snippet for 500 / Runtime Error */}
      {error?.message && (
        <div className="w-full max-w-md mb-6 p-3 rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left font-mono text-xs">
          <div className="flex items-center justify-between mb-1 text-[10px] text-stone-500 uppercase font-semibold">
            <span>{isId ? "Pesan Error:" : "Error Detail:"}</span>
            <button
              type="button"
              onClick={handleCopyError}
              className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-300 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500" />
                  <span className="text-emerald-500">{isId ? "Tersalin" : "Copied"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>{isId ? "Salin" : "Copy"}</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-rose-600 dark:text-rose-400/90 break-words leading-relaxed max-h-24 overflow-y-auto">
            {error.message}
          </p>
        </div>
      )}

      {/* Action Buttons: Clean, Classic, Professional */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {/* Reset button (if runtime error boundary) */}
        {reset && (
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm transition-all shadow-sm cursor-pointer active:scale-[0.98]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isId ? "Coba Lagi" : "Try Again"}</span>
          </button>
        )}

        {/* Refresh / Muat Ulang */}
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-all cursor-pointer active:scale-[0.98]"
        >
          <RotateCw className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
          <span>{isId ? "Muat Ulang" : "Refresh"}</span>
        </button>

        {/* Back / Kembali */}
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium text-xs sm:text-sm transition-all cursor-pointer active:scale-[0.98]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
          <span>{isId ? "Kembali" : "Back"}</span>
        </button>

        {/* Home / Beranda */}
        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-[0.98]",
            !reset
              ? "bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 shadow-sm"
              : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
          )}
        >
          <Home className="w-3.5 h-3.5" />
          <span>{isId ? "Beranda" : "Home"}</span>
        </Link>

        {/* Explore Works / Jelajahi Karya (For 404) */}
        {is404 && (
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-transparent hover:bg-stone-200/60 dark:hover:bg-[#2A2624]/60 text-stone-600 dark:text-stone-400 font-medium text-xs sm:text-sm transition-all cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{isId ? "Jelajahi Karya" : "Explore Works"}</span>
          </Link>
        )}
      </div>
    </div>
  );
}
