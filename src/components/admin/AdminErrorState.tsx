"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  ShieldX,
  RotateCw,
  RotateCcw,
  ArrowLeft,
  LayoutDashboard,
  LogIn,
  FolderKanban,
  GraduationCap,
  Award,
  Mail,
  Workflow,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useOptionalSidebar } from "@/components/admin/SidebarContext";
import { resolveHttpErrorDefinition } from "@/lib/http-errors";
import { CornerErrorMessage } from "@/components/ui/CornerErrorMessage";

export type AdminErrorType =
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
  | "chunk"
  | "custom";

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
  const sidebar = useOptionalSidebar();

  const clientPath = useSyncExternalStore(
    () => () => {},
    () => (typeof window !== "undefined" ? window.location.pathname : ""),
    () => currentPathname || ""
  );

  const effectivePath = attemptedPath || clientPath || currentPathname || "";

  const definition = resolveHttpErrorDefinition({
    type: type === "custom" ? undefined : type,
    statusCode,
    error,
  });
  const copy = definition.id;

  const effectiveCode =
    statusCode !== undefined && statusCode !== null && String(statusCode).trim().length > 0
      ? String(statusCode).trim().toUpperCase()
      : definition.code;

  const effectiveTitle = title || copy.title;
  const effectiveDescription = description || copy.description;

  const isAuthRestricted =
    definition.code === "401" || definition.code === "403" || type === "403";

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

  const statusToneClass =
    definition.severity === "error"
      ? "text-[#990026] dark:text-rose-400"
      : definition.severity === "warning"
      ? "text-amber-700 dark:text-amber-300"
      : "text-zinc-700 dark:text-zinc-300";

  // Keep bottom-left diagnostic dock clear of fixed AdminSidebar on lg+ viewports
  const cornerOffsetClass = sidebar
    ? sidebar.isCollapsed
      ? "lg:left-[6.5rem]"
      : "lg:left-[17.5rem]"
    : "lg:left-6";

  const cornerErrorDetail =
    error?.message || `${copy.protocolLabel}: ${effectiveDescription}`;

  return (
    <section
      aria-labelledby="admin-error-heading"
      className={cn(
        "w-full max-w-5xl mx-auto py-8 sm:py-12 px-2 sm:px-4 font-sans relative",
        className
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left Column: Focal Status Code, Headline & Operator Actions */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161619] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 shadow-xs">
          <div className="pb-5 mb-5 border-b border-zinc-200 dark:border-white/10">
            <p
              className={cn(
                "font-mono text-xs font-semibold uppercase tracking-wider mb-3",
                statusToneClass
              )}
            >
              {copy.protocolLabel}
            </p>
            <div className="font-geist text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tighter tabular-nums leading-none text-zinc-900 dark:text-white select-none">
              {effectiveCode}
            </div>
          </div>

          <h1
            id="admin-error-heading"
            className="text-xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-3 font-geist tracking-tight leading-snug"
          >
            {effectiveTitle}
          </h1>

          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6">
            {effectiveDescription}
          </p>

          {/* Security Notice for 401 / 403 */}
          {isAuthRestricted && showSecurityNotice && (
            <div className="w-full mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
              <div className="flex items-start gap-3">
                <ShieldX
                  className="w-4 h-4 text-[#990026] dark:text-rose-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-rose-800 dark:text-rose-200 mb-0.5">
                    Proteksi Otorisasi Console
                  </p>
                  <p className="text-zinc-700 dark:text-zinc-300">
                    Halaman ini memerlukan kredensial administrator aktif dengan izin yang sesuai. Periksa sesi Anda atau masuk ulang dengan akun terdaftar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Operator Action Row */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {reset && (
              <button
                type="button"
                onClick={() => reset()}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#800020] hover:bg-[#990026] border border-[#a51d35]/40 transition-colors active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#161619]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRefresh}
              className={cn(
                "min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026]",
                !reset && definition.primaryAction === "refresh"
                  ? "text-white font-semibold bg-[#800020] hover:bg-[#990026] border border-[#a51d35]/40"
                  : "text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-zinc-200 dark:border-white/10"
              )}
            >
              <RotateCw className="w-4 h-4" aria-hidden="true" />
              <span>Muat Ulang Halaman</span>
            </button>

            <button
              type="button"
              onClick={handleBack}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-zinc-200 dark:border-white/10 transition-colors active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali</span>
            </button>

            <Link
              href="/admin"
              className={cn(
                "min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026]",
                !reset && definition.primaryAction !== "refresh" && !isAuthRestricted
                  ? "text-white bg-[#800020] hover:bg-[#990026] border border-[#a51d35]/40"
                  : "text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-zinc-200 dark:border-white/10"
              )}
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              <span>Dashboard</span>
            </Link>

            {isAuthRestricted && (
              <Link
                href="/admin/login"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#800020] hover:bg-[#990026] border border-[#a51d35]/40 transition-colors active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026]"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Masuk / Ganti Akun</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right Column: Operator Checklist & Quick Module Navigation */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#161619] border border-zinc-200 dark:border-white/10 p-5 sm:p-6 shadow-xs">
            <h2 className="font-geist text-sm font-semibold text-zinc-900 dark:text-white mb-4">
              {copy.recoveryTitle}
            </h2>
            <ol className="space-y-3">
              {copy.recoverySteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs sm:text-[13px] leading-relaxed">
                  <span className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-zinc-700 dark:text-zinc-300">{step}</span>
                </li>
              ))}
            </ol>

            {showQuickLinks && (
              <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-3">
                  Tautan Cepat Modul Admin
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {DEFAULT_QUICK_LINKS.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="min-h-[44px] flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-50 hover:bg-zinc-100 dark:bg-[#0e0e11] dark:hover:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className="w-4 h-4 text-[#800020] dark:text-rose-300 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{link.label}</span>
                        </div>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 group-hover:text-[#800020] dark:group-hover:text-rose-300 shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom-left corner diagnostic message dock (respects sidebar width on desktop) */}
      <CornerErrorMessage
        statusCode={effectiveCode}
        severity={definition.severity}
        message={cornerErrorDetail}
        digest={error?.digest}
        attemptedPath={effectivePath}
        language="id"
        variant="admin"
        positionClassName={cornerOffsetClass}
        defaultExpanded={Boolean(error?.message)}
      />
    </section>
  );
}
