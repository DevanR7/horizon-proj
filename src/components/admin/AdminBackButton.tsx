"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface AdminBackButtonProps {
  /** Target URL (e.g. "/admin/projects"). If omitted, uses router.back() */
  href?: string;
  /** Fallback URL if navigating back with router.back() */
  fallbackHref?: string;
  /** Text label (default: "Kembali") */
  label?: React.ReactNode;
  /** Current page title to render alongside breadcrumb trail */
  current?: React.ReactNode;
  /** Visual variant of the back component */
  variant?: "breadcrumb" | "button" | "ghost";
  /** Optional button size when variant="button" or "ghost" */
  size?: "sm" | "md" | "lg";
  /** Custom click handler */
  onClick?: () => void;
  /** Additional custom class names */
  className?: string;
}

export function AdminBackButton({
  href,
  fallbackHref = "/admin",
  label = "Kembali",
  current,
  variant = "breadcrumb",
  size = "sm",
  onClick,
  className,
}: AdminBackButtonProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      onClick();
      return;
    }

    if (!href) {
      e.preventDefault();
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push(fallbackHref);
      }
    }
  };

  // 1. Button variant (e.g. for page header actions or standalone back buttons)
  if (variant === "button") {
    const buttonContent = (
      <Button
        type="button"
        variant="outline"
        size={size}
        onClick={handleClick}
        leftIcon={
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        }
        className={cn("group font-medium text-xs sm:text-sm", className)}
      >
        <span>{label}</span>
      </Button>
    );

    if (href) {
      return (
        <Link href={href} className="inline-flex">
          {buttonContent}
        </Link>
      );
    }
    return buttonContent;
  }

  // 2. Ghost variant
  if (variant === "ghost") {
    const ghostContent = (
      <Button
        type="button"
        variant="ghost"
        size={size}
        onClick={handleClick}
        leftIcon={
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        }
        className={cn("group font-medium text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white", className)}
      >
        <span>{label}</span>
      </Button>
    );

    if (href) {
      return (
        <Link href={href} className="inline-flex">
          {ghostContent}
        </Link>
      );
    }
    return ghostContent;
  }

  // 3. Breadcrumb / Link variant (default)
  const linkContent = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-geist text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors group cursor-pointer",
        className
      )}
      onClick={!href ? handleClick : undefined}
    >
      <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform shrink-0" />
      <span>{label}</span>
    </span>
  );

  const interactiveLink = href ? (
    <Link href={href} className="inline-flex items-center">
      {linkContent}
    </Link>
  ) : (
    linkContent
  );

  // If a current active breadcrumb title is provided, wrap in breadcrumb trail
  if (current) {
    return (
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs font-geist text-zinc-500 dark:text-zinc-400"
      >
        {interactiveLink}
        <span className="text-zinc-400 dark:text-zinc-600 select-none">/</span>
        <span className="text-[#800020] dark:text-[#ffb2b6] font-semibold truncate">
          {current}
        </span>
      </nav>
    );
  }

  return interactiveLink;
}

export default AdminBackButton;
