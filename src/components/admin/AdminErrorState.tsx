"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  ShieldAlert,
  ShieldX,
  Compass,
  AlertTriangle,
  Database,
  RotateCw,
  RotateCcw,
  ArrowLeft,
  LayoutDashboard,
  Copy,
  Check,
  LogIn,
  FolderKanban,
  GraduationCap,
  Award,
  Mail,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { Tooltip } from "@/components/ui/Tooltip";

export type AdminErrorType = "404" | "403" | "500" | "database" | "custom";

export interface AdminErrorStateProps {
  type?: AdminErrorType;
  statusCode?: string | number;
  badgeText?: string; // Kept for backward compatibility
  title?: string;
  description?: string;
  error?: Error & { digest?: string };
  reset?: () => void;
  attemptedPath?: string;
  showQuickLinks?: boolean;
  showSecurityNotice?: boolean;
  onRefresh?: () => void;
  onBack?: () => void;
  className?: string;
}

const DEFAULT_QUICK_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Proyek", href: "/admin/projects", icon: FolderKanban },
  { label: "Aktivitas", href: "/admin/activities", icon: GraduationCap },
  { label: "Sertifikasi", href: "/admin/certifications", icon: Award },
  { label: "Pesan Masuk", href: "/admin/messages", icon: Mail },
  { label: "Pillars & Process", href: "/admin/pillars-process", icon: Workflow },
];

export function AdminErrorState({
  type = "404",
  statusCode,
  title,
  description,
  error,
  reset,
  attemptedPath,
  showQuickLinks = true,
  showSecurityNotice = true,
  onRefresh,
  onBack,
  className,
}: AdminErrorStateProps) {
  const router = useRouter();
  const currentPathname = usePathname();
  const [copied, setCopied] = useState(false);
  const [pathCopied, setPathCopied] = useState(false);
  const [mountedPath, setMountedPath] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMountedPath(attemptedPath || window.location.pathname);
    }
  }, [attemptedPath, currentPathname]);

  const effectivePath = attemptedPath || mountedPath || currentPathname || "";

  // Database error detection
  const isDbConnectionError =
    type === "database" ||
    (error &&
      (error.message?.includes("Can't reach database server") ||
        error.message?.includes("Connection pool timeout") ||
        error.message?.includes("Timed out fetching a new connection") ||
        error.message?.includes("Server has closed the connection") ||
        error.message?.includes("prepared statement") ||
        error.message?.includes("pooled.db.prisma.io") ||
        error.message?.includes("ECONNRESET") ||
        error.message?.includes("ETIMEDOUT") ||
        error.message?.includes("socket hang up") ||
        error.message?.includes("P1001") ||
        error.message?.includes("P1002") ||
        error.message?.includes("P1008") ||
        error.message?.includes("P1017") ||
        error.message?.includes("P2024") ||
        error.message?.includes("42P05")));

  // Determine effective status code & texts
  let effectiveStatusCode = statusCode;
  let effectiveTitle = title;
  let effectiveDescription = description;

  if (isDbConnectionError) {
    effectiveStatusCode = effectiveStatusCode || "Database Offline";
    effectiveTitle = effectiveTitle || "Koneksi ke Server Database Terputus";
    effectiveDescription =
      effectiveDescription ||
      "Koneksi menuju serverless database pool mengalami jeda respon jaringan atau sedang restart. Anda dapat mencoba menghubungkan kembali dengan menekan tombol Coba Lagi.";
  } else if (type === "403") {
    effectiveStatusCode = effectiveStatusCode || "403";
    effectiveTitle = effectiveTitle || "Akses Dibatasi";
    effectiveDescription =
      effectiveDescription ||
      "Sesi administrator Anda saat ini tidak memiliki izin atau otorisasi yang memadai untuk membuka halaman atau tindakan ini.";
  } else if (type === "500" || error) {
    effectiveStatusCode = effectiveStatusCode || "500";
    effectiveTitle = effectiveTitle || "Terjadi Kendala Memuat Data";
    effectiveDescription =
      effectiveDescription ||
      "Sistem admin mendeteksi adanya kendala saat memproses permintaan data pada halaman ini.";
  } else {
    // 404 default
    effectiveStatusCode = effectiveStatusCode || "404";
    effectiveTitle = effectiveTitle || "Halaman Tidak Ditemukan";
    effectiveDescription =
      effectiveDescription ||
      "Rute atau halaman admin yang Anda tuju tidak terdaftar atau telah dipindahkan.";
  }

  const handleCopyError = () => {
    if (error?.message) {
      navigator.clipboard.writeText(error.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyPath = () => {
    if (effectivePath) {
      navigator.clipboard.writeText(effectivePath);
      setPathCopied(true);
      setTimeout(() => setPathCopied(false), 2000);
    }
  };

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      window.location.reload();
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/admin");
    }
  };

  const is403 = type === "403";
  const is404 = type === "404" && !error && !isDbConnectionError;

  return (
    <div
      className={cn(
        "min-h-[70vh] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative",
        className
      )}
    >
      {/* Ambient Radial Aura behind Card */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] h-[300px] sm:h-[400px] blur-[120px] pointer-events-none rounded-full transition-all duration-700",
          is403
            ? "bg-[#800020]/15 dark:bg-[#800020]/25"
            : is404
            ? "bg-amber-500/10 dark:bg-rose-900/15"
            : "bg-amber-500/15 dark:bg-[#800020]/25"
        )}
      />

      {/* Main Enclave Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-xl rounded-2xl sm:rounded-3xl bg-white dark:bg-[#161619] border border-zinc-200/90 dark:border-white/10 shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center relative z-10"
      >
        {/* Clean Hero Icon */}
        <div
          className={cn(
            "w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border mb-4 transition-all",
            is403
              ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
              : is404
              ? "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
              : isDbConnectionError
              ? "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
              : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
          )}
        >
          {is403 ? (
            <ShieldAlert className="w-7 h-7 sm:w-8 sm:h-8" />
          ) : is404 ? (
            <Compass className="w-7 h-7 sm:w-8 sm:h-8" />
          ) : isDbConnectionError ? (
            <Database className="w-7 h-7 sm:w-8 sm:h-8" />
          ) : (
            <AlertTriangle className="w-7 h-7 sm:w-8 sm:h-8" />
          )}
        </div>

        {/* Clean Typographic Subtitle (Replaced AI pill badge) */}
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1 block">
          {effectiveStatusCode ? `Error ${effectiveStatusCode}` : "Pemberitahuan Sistem"}
        </span>

        {/* Main Heading */}
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mb-2 font-geist tracking-tight">
          {effectiveTitle}
        </h1>

        {/* Descriptive Message */}
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md mb-5">
          {effectiveDescription}
        </p>

        {/* Clean URL Indicator for 404 */}
        {is404 && effectivePath && (
          <div className="w-full mb-5 px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-white/5 flex items-center justify-between text-left gap-3 text-xs font-mono">
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block uppercase font-medium">
                URL Terkait:
              </span>
              <p className="text-zinc-800 dark:text-zinc-200 truncate font-medium">
                {effectivePath}
              </p>
            </div>
            <Tooltip content={pathCopied ? "Path tersalin!" : "Salin path URL"} side="top">
              <button
                type="button"
                onClick={handleCopyPath}
                className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                aria-label="Salin path URL"
              >
                {pathCopied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </Tooltip>
          </div>
        )}

        {/* Security Notice for 403 */}
        {is403 && showSecurityNotice && (
          <div className="w-full mb-5 p-3 rounded-xl bg-rose-500/[0.04] dark:bg-rose-500/[0.07] border border-rose-500/20 text-left">
            <div className="flex items-start gap-2.5">
              <ShieldX className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                <p className="font-semibold text-rose-700 dark:text-rose-300 mb-0.5">
                  Proteksi Otorisasi
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Halaman ini memerlukan kredensial administrator dengan hak akses khusus. Silakan periksa akun Anda atau login ulang.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Technical Error Snippet for 500 / DB */}
        {error?.message && (
          <div className="w-full mb-5 p-3 rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-white/5 text-left relative">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase font-mono font-semibold text-zinc-400 dark:text-zinc-500">
                Pesan Error:
              </span>
              <button
                type="button"
                onClick={handleCopyError}
                className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                aria-label="Salin pesan error"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    <span className="text-emerald-500">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] font-mono text-rose-600 dark:text-rose-400/90 break-words leading-relaxed max-h-24 overflow-y-auto">
              {error.message}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full mb-5">
          {/* 1. Retry / Reset Button */}
          {reset && (
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] hover:brightness-110 shadow-lg shadow-[#800020]/25 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Coba Lagi</span>
            </button>
          )}

          {/* 2. Refresh Button */}
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-zinc-200 dark:border-white/10 transition-all active:scale-[0.98] cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Muat Ulang Halaman</span>
          </button>

          {/* 3. Back Button */}
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-zinc-200 dark:border-white/10 transition-all active:scale-[0.98] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Kembali</span>
          </button>

          {/* 4. Home / Dashboard Button */}
          <Link
            href="/admin"
            className={cn(
              "inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer",
              !reset
                ? "text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] hover:brightness-110 shadow-lg shadow-[#800020]/25 border border-[#a51d35]/30"
                : "text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-zinc-200 dark:border-white/10"
            )}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>

          {/* 5. Optional Relogin button for 403 */}
          {is403 && (
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 border border-rose-200 dark:border-rose-900/50 transition-all active:scale-[0.98]"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Ganti Akun</span>
            </Link>
          )}
        </div>

        {/* Quick Navigation Links for 404 */}
        {is404 && showQuickLinks && (
          <div className="w-full pt-4 border-t border-zinc-200/80 dark:border-white/5">
            <span className="block text-[10px] uppercase font-mono font-semibold text-zinc-400 dark:text-zinc-500 mb-2.5 tracking-wider">
              Tautan Cepat Navigasi:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {DEFAULT_QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-zinc-200/60 dark:border-white/5 transition-colors"
                  >
                    <Icon className="w-3 h-3 text-[#990026] dark:text-[#a51d35]" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
