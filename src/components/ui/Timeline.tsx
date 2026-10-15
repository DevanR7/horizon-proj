"use client";

import React, { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

// ==========================================
// 1. CONTEXT & PROPS
// ==========================================

interface TimelineContextType {
  size?: "sm" | "md" | "lg";
}

const TimelineContext = createContext<TimelineContextType>({ size: "md" });

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function Timeline({
  size = "md",
  className,
  children,
  ...props
}: TimelineProps) {
  return (
    <TimelineContext.Provider value={{ size }}>
      <div
        className={cn("flex flex-col w-full relative", className)}
        {...props}
      >
        {children}
      </div>
    </TimelineContext.Provider>
  );
}

// ==========================================
// 2. TIMELINE ITEM
// ==========================================

export interface TimelineItemProps extends React.HTMLAttributes<HTMLDivElement> {
  isLast?: boolean;
  children: React.ReactNode;
}

export function TimelineItem({
  isLast = false,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <div
      className={cn(
        "relative flex gap-4 sm:gap-6 group items-stretch",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ==========================================
// 3. TIMELINE SEPARATOR (Left Column Stem)
// ==========================================

export interface TimelineSeparatorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function TimelineSeparator({
  className,
  children,
  ...props
}: TimelineSeparatorProps) {
  const { size } = useContext(TimelineContext);

  const widthClass = {
    sm: "w-7 sm:w-8",
    md: "w-8 sm:w-10",
    lg: "w-10 sm:w-12",
  }[size || "md"];

  return (
    <div
      className={cn(
        "flex flex-col items-center shrink-0 self-stretch select-none",
        widthClass,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ==========================================
// 4. TIMELINE DOT / NODE
// ==========================================

export interface TimelineDotProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "active" | "success" | "warning" | "outline";
  size?: "sm" | "md" | "lg";
  children?: React.ReactNode;
}

export function TimelineDot({
  variant = "default",
  size: dotSize,
  className,
  children,
  ...props
}: TimelineDotProps) {
  const ctx = useContext(TimelineContext);
  const size = dotSize || ctx.size || "md";

  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm",
    lg: "w-10 h-10 sm:w-11 sm:h-11 text-sm sm:text-base",
  }[size];

  const variantClasses = {
    default:
      "bg-white dark:bg-[#18181b] border-2 border-zinc-300 dark:border-[#383842] text-zinc-500 dark:text-zinc-400 group-hover:border-purple-500/60 dark:group-hover:border-purple-400/60 group-hover:text-purple-500 transition-colors shadow-xs",
    active:
      "bg-white dark:bg-[#18181b] border-2 border-emerald-500 text-emerald-500 shadow-md shadow-emerald-500/25 ring-4 ring-emerald-500/10",
    success:
      "bg-emerald-500 text-white border-2 border-emerald-400 shadow-sm shadow-emerald-500/20",
    warning:
      "bg-white dark:bg-[#18181b] border-2 border-amber-500 text-amber-500 shadow-md shadow-amber-500/20",
    outline:
      "bg-transparent border-2 border-purple-500 text-purple-500",
  }[variant];

  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center shrink-0 z-10 transition-transform group-hover:scale-105",
        sizeClasses,
        variantClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ==========================================
// 5. TIMELINE CONNECTOR (Vertical Line)
// ==========================================

export interface TimelineConnectorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "gradient" | "solid" | "dashed";
}

export function TimelineConnector({
  variant = "gradient",
  className,
  ...props
}: TimelineConnectorProps) {
  const lineStyles = {
    gradient:
      "bg-gradient-to-b from-purple-500/60 via-zinc-200 dark:via-[#27272a] to-zinc-200 dark:to-[#27272a]/40",
    solid: "bg-zinc-200 dark:bg-[#27272a]",
    dashed:
      "border-l-2 border-dashed border-zinc-300 dark:border-[#33333d] bg-transparent w-0",
  }[variant];

  return (
    <div
      className={cn(
        "w-0.5 flex-1 my-1.5 transition-colors group-hover:from-purple-500 group-hover:to-zinc-300 dark:group-hover:to-[#383842]",
        lineStyles,
        className
      )}
      {...props}
    />
  );
}

// ==========================================
// 6. TIMELINE CONTENT (Right Column)
// ==========================================

export interface TimelineContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function TimelineContent({
  className,
  children,
  ...props
}: TimelineContentProps) {
  return (
    <div
      className={cn(
        "flex-1 min-w-0 pb-8 sm:pb-10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ==========================================
// 7. COMPACT HELPER EXPORTS
// ==========================================

export function TimelineHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 mb-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TimelineTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "font-bold text-sm sm:text-base text-zinc-900 dark:text-white leading-snug",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function TimelineTime({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("text-xs text-zinc-400 font-sans", className)}
      {...props}
    >
      {children}
    </span>
  );
}

export function TimelineDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans mt-1.5",
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}
