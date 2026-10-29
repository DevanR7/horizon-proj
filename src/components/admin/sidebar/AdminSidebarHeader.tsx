"use client";

import React from "react";
import Link from "next/link";
import { Pin, PinOff, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface AdminSidebarHeaderProps {
  isExpanded: boolean;
  isLocked: boolean;
  toggleLock: () => void;
  setMobileOpen: (open: boolean) => void;
}

export function AdminSidebarHeader({
  isExpanded,
  isLocked,
  toggleLock,
  setMobileOpen,
}: AdminSidebarHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="px-3 flex items-center justify-between min-h-[44px] w-full">
      <Link href="/admin" className="flex items-center min-w-0">
        {/* Logo icon box stays in the exact same anchored coordinate */}
        <div className="w-10 h-10 rounded-xl bg-[#800020] dark:bg-[#6b081e] border border-rose-400/25 dark:border-[#ffb2b6]/30 p-2 flex items-center justify-center shadow-md shadow-[#800020]/25 shrink-0 group mx-2 overflow-hidden transition-all duration-300">
          <img
            src="/Horizon-Logo-White.svg"
            alt="Horizon Logo"
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
          />
        </div>

        {/* Brand text glides in/out smoothly without text wrap or unmount jumping */}
        <div
          className={cn(
            "flex flex-col min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out text-left",
            isExpanded
              ? "max-w-[155px] opacity-100 ml-1"
              : "max-w-0 opacity-0 ml-0 pointer-events-none"
          )}
        >
          <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-white truncate font-geist">
            PROJECT HORIZON
          </span>
          <span className="text-[10px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider font-semibold">
            CMS Engine
          </span>
        </div>
      </Link>

      {/* Desktop Lock / Collapse Toggle with smooth opacity/width glide */}
      <div
        className={cn(
          "hidden lg:flex items-center overflow-hidden transition-all duration-300 ease-in-out shrink-0",
          isExpanded ? "max-w-[40px] opacity-100 mr-1" : "max-w-0 opacity-0 pointer-events-none"
        )}
      >
        <Tooltip
          content={isLocked ? t.admin.nav.unpinSidebar : t.admin.nav.pinSidebar}
          side="right"
        >
          <button
            type="button"
            onClick={toggleLock}
            className={cn(
              "p-1.5 rounded-lg text-xs transition-all flex items-center justify-center cursor-pointer",
              isLocked
                ? "text-[#800020] dark:text-[#ffb2b6] bg-rose-50 dark:bg-[#6b081e]/30 border border-rose-200 dark:border-[#800020]/40 hover:bg-rose-100 dark:hover:bg-[#6b081e]/50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-[#a1a1aa] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#1f1f22]"
            )}
            aria-label={isLocked ? t.admin.nav.unpinSidebar : t.admin.nav.pinSidebar}
          >
            {isLocked ? (
              <Pin className="w-4 h-4 fill-current rotate-45" />
            ) : (
              <PinOff className="w-4 h-4" />
            )}
          </button>
        </Tooltip>
      </div>

      {/* Mobile Close Button */}
      <button
        type="button"
        onClick={() => setMobileOpen(false)}
        className="lg:hidden p-1.5 rounded-lg text-zinc-500 dark:text-[#71717a] hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#1f1f22] transition-colors cursor-pointer"
        aria-label="Close sidebar"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
