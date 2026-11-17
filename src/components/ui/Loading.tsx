"use client";

import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

/* ─────────────────────────────────────────────────────────
 * 1. LOADING SPINNER
 * ───────────────────────────────────────────────────────── */
export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";
export type SpinnerVariant = "primary" | "purple" | "white" | "zinc" | "gradient" | "maroon";

export interface LoadingSpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  className?: string;
  label?: string;
}

export function LoadingSpinner({
  size = "md",
  variant = "primary",
  className,
  label,
}: LoadingSpinnerProps) {
  const { language } = useLanguage();
  const srText = language === "id" ? "Memuat..." : "Loading...";

  const sizeMap: Record<SpinnerSize, string> = {
    xs: "w-3 h-3 border-[1.5px]",
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-8 h-8 border-[2.5px]",
    xl: "w-12 h-12 border-3",
  };

  const variantMap: Record<SpinnerVariant, string> = {
    primary: "border-slate-900/20 border-t-slate-900 dark:border-sky-400/20 dark:border-t-sky-400",
    purple: "border-purple-500/20 border-t-purple-600 dark:border-t-purple-400",
    white: "border-white/20 border-t-white",
    zinc: "border-zinc-300 border-t-zinc-700 dark:border-zinc-700 dark:border-t-zinc-200",
    gradient: "border-transparent border-t-slate-900 dark:border-t-sky-400 border-r-sky-500 border-b-slate-400",
    maroon: "border-[#800020]/20 border-t-[#800020] dark:border-[#800020]/30 dark:border-t-[#e23d60]",
  };

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)} role="status">
      <div
        className={cn(
          "rounded-full animate-spin shrink-0",
          sizeMap[size],
          variantMap[variant]
        )}
      />
      {label && (
        <span className="text-xs font-sans text-zinc-500 dark:text-zinc-400 font-medium">
          {label}
        </span>
      )}
      <span className="sr-only">{label || srText}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
 * 2. LOADING DOTS (Wave / Pulse)
 * ───────────────────────────────────────────────────────── */
export interface LoadingDotsProps {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "purple" | "zinc" | "maroon";
  className?: string;
}

export function LoadingDots({
  size = "md",
  variant = "primary",
  className,
}: LoadingDotsProps) {
  const dotSize = size === "sm" ? "w-1.5 h-1.5" : size === "lg" ? "w-3 h-3" : "w-2 h-2";
  const dotColor =
    variant === "purple"
      ? "bg-purple-600 dark:bg-purple-400"
      : variant === "maroon"
      ? "bg-[#800020] dark:bg-[#e23d60]"
      : variant === "zinc"
      ? "bg-zinc-400 dark:bg-zinc-500"
      : "bg-slate-900 dark:bg-sky-400";

  return (
    <div className={cn("inline-flex items-center gap-1.5 py-1", className)}>
      <span
        className={cn("rounded-full animate-bounce [animation-delay:-0.3s]", dotSize, dotColor)}
      />
      <span
        className={cn("rounded-full animate-bounce [animation-delay:-0.15s]", dotSize, dotColor)}
      />
      <span className={cn("rounded-full animate-bounce", dotSize, dotColor)} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
 * 3. LOADING SKELETON (Single Element / Line / Block)
 * ───────────────────────────────────────────────────────── */
export interface LoadingSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "rounded" | "circle" | "pill" | "text";
  width?: string | number;
  height?: string | number;
}

export function LoadingSkeleton({
  variant = "rounded",
  width,
  height,
  className,
  style,
  ...props
}: LoadingSkeletonProps) {
  const variantClass = {
    rounded: "rounded-xl",
    circle: "rounded-full",
    pill: "rounded-full",
    text: "rounded-md h-3.5 w-full",
  }[variant];

  return (
    <div
      className={cn(
        "bg-zinc-200/80 dark:bg-zinc-800/70 animate-shimmer",
        variantClass,
        className
      )}
      style={{
        width,
        height,
        ...style,
      }}
      {...props}
    />
  );
}

/* ─────────────────────────────────────────────────────────
 * 4. LOADING OVERLAY (Action / Async Operation Waiting state)
 * ───────────────────────────────────────────────────────── */
export interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  description?: string;
  variant?: "glass" | "solid" | "blur";
  blurLevel?: "sm" | "md" | "lg";
  fullScreen?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function LoadingOverlay({
  isVisible,
  message,
  description,
  variant = "glass",
  blurLevel = "md",
  fullScreen = false,
  className,
  children,
}: LoadingOverlayProps) {
  const { language, t } = useLanguage();
  const effectiveMessage =
    message || (language === "id" ? "Sedang memproses..." : "Processing...");

  if (!isVisible) return null;

  const blurMap = {
    sm: "backdrop-blur-xs",
    md: "backdrop-blur-sm",
    lg: "backdrop-blur-md",
  };

  const bgMap = {
    glass: fullScreen
      ? "bg-black/60 dark:bg-black/80 backdrop-blur-md"
      : "bg-white/80 dark:bg-[#151518]/90 border border-zinc-200/80 dark:border-[#27272a]",
    solid: "bg-white/95 dark:bg-[#131316]/95",
    blur: "bg-black/30 dark:bg-black/60",
  };

  return (
    <div
      className={cn(
        fullScreen
          ? "fixed inset-0 z-[999] flex flex-col items-center justify-center p-6 text-center animate-fadeIn select-none"
          : "absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center animate-fadeIn select-none",
        blurMap[blurLevel],
        bgMap[variant],
        className
      )}
      role="alert"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-3.5 max-w-sm p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-2xl animate-scaleUp">
        {/* Clean Ring Spinner */}
        <div className="relative w-10 h-10 flex items-center justify-center">
          <div className="w-9 h-9 rounded-full border-2 border-zinc-200 dark:border-[#27272a] border-t-zinc-900 dark:border-t-zinc-200 animate-spin" />
        </div>

        <div className="flex flex-col items-center gap-1">
          <h4 className="text-sm font-semibold font-geist text-zinc-900 dark:text-[#e4e1e5] tracking-tight">
            {effectiveMessage}
          </h4>
          {description && (
            <p className="text-xs font-sans text-zinc-500 dark:text-zinc-400 text-center leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {children}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
 * 5. SKELETON PRESETS (Cards, Tables, Stats)
 * ───────────────────────────────────────────────────────── */
export function SkeletonStat() {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <LoadingSkeleton className="h-3 w-24" />
          <LoadingSkeleton className="h-8 w-16" />
        </div>
        <LoadingSkeleton variant="rounded" className="w-10 h-10 rounded-xl" />
      </div>
      <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between">
        <LoadingSkeleton className="h-2.5 w-20" />
        <LoadingSkeleton className="h-2.5 w-12" />
      </div>
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs space-y-4",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <LoadingSkeleton variant="circle" className="w-12 h-12 shrink-0" />
        <div className="space-y-2 flex-1">
          <LoadingSkeleton className="h-4 w-1/3" />
          <LoadingSkeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2 pt-2">
        <LoadingSkeleton className="h-3 w-full" />
        <LoadingSkeleton className="h-3 w-4/5" />
        <LoadingSkeleton className="h-3 w-2/3" />
      </div>
      <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-[#27272a]">
        <LoadingSkeleton className="h-8 w-24 rounded-lg" />
        <LoadingSkeleton className="h-8 w-16 rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs">
      <div className="p-4 border-b border-zinc-100 dark:border-[#27272a] flex items-center justify-between">
        <LoadingSkeleton className="h-4 w-32" />
        <LoadingSkeleton className="h-7 w-20 rounded-lg" />
      </div>
      <div className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="p-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <LoadingSkeleton
                key={cIdx}
                className={cn(
                  "h-3.5",
                  cIdx === 0 ? "w-1/3" : cIdx === cols - 1 ? "w-16 ml-auto" : "w-1/4"
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
 * 6. LAZY WRAPPER (Suspense Component Helper)
 * ───────────────────────────────────────────────────────── */
export interface LazyWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
}

export function LazyWrapper({
  children,
  fallback = <SkeletonCard />,
  className,
}: LazyWrapperProps) {
  return (
    <Suspense fallback={<div className={className}>{fallback}</div>}>
      {children}
    </Suspense>
  );
}
