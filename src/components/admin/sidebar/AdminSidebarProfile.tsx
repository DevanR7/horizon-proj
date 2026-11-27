"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, UserCheck, KeyRound, ExternalLink, LogOut, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Tooltip } from "@/components/ui";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { cn, maskEmail } from "@/lib/utils";

interface AdminSidebarProfileProps {
  adminName: string;
  adminEmail: string;
  avatarUrl: string | null;
  isExpanded: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function AdminSidebarProfile({
  adminName,
  adminEmail,
  avatarUrl,
  isExpanded,
  setMobileOpen,
}: AdminSidebarProfileProps) {
  const { t } = useLanguage();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close profile popup on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [profileMenuOpen]);

  // Close profile popup on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  return (
    <div
      className="px-3 pt-3 border-t border-zinc-200 dark:border-[#27272a] relative w-full"
      ref={profileMenuRef}
    >
      {/* Popover Menu (Popping UP above the profile button with fluid spring physics) */}
      <AnimatePresence>
        {profileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              y: 8,
              scale: 0.95,
              filter: "blur(3px)",
              transition: { duration: 0.15, ease: "easeIn" },
            }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 28,
              mass: 0.8,
            }}
            style={{
              transformOrigin: isExpanded ? "bottom center" : "bottom left",
            }}
            className={cn(
              "absolute bottom-full mb-2.5 rounded-2xl bg-white/95 dark:bg-[#1b1b1e]/95 backdrop-blur-xl border border-zinc-200/90 dark:border-[#27272a] p-2.5 shadow-2xl shadow-zinc-900/15 dark:shadow-black/80 z-50 overflow-hidden",
              isExpanded ? "left-3 right-3" : "left-3 w-60"
            )}
          >
            
            
            

            {/* Profile Card Header */}
            <div className="relative z-10 p-2 pb-3 border-b border-zinc-100 dark:border-[#27272a] flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-[#131316] border border-zinc-200 dark:border-[#ffb2b6]/40 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={adminName} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-[#800020] dark:text-[#ffb2b6]" />
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    {adminName}
                  </span>
                  <Tooltip content="Sesi Aktif" side="top">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 cursor-default" />
                  </Tooltip>
                </div>
                <span className="text-[10px] text-zinc-500 dark:text-[#71717a] truncate max-w-[150px]">
                  {maskEmail(adminEmail)}
                </span>
              </div>
            </div>

            {/* Menu items */}
            <div className="relative z-10 flex flex-col gap-1 pt-2 text-xs font-medium">
              <Link
                href="/admin/profile"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-zinc-700 dark:text-[#e4e1e5] hover:bg-zinc-100 dark:hover:bg-[#25252a] hover:text-zinc-900 dark:hover:text-white transition-all duration-150 group"
              >
                <UserCheck className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] transition-transform duration-200 group-hover:scale-110" />
                <span className="flex-1">
                  <Trans>{t.admin.nav.editProfile}</Trans>
                </span>
              </Link>

              <Link
                href="/admin/profile"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-zinc-700 dark:text-[#e4e1e5] hover:bg-zinc-100 dark:hover:bg-[#25252a] hover:text-zinc-900 dark:hover:text-white transition-all duration-150 group"
              >
                <KeyRound className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] transition-transform duration-200 group-hover:scale-110" />
                <span className="flex-1">
                  Keamanan & Kredensial
                </span>
              </Link>

              <Link
                href="/"
                target="_blank"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-100 dark:hover:bg-[#25252a] hover:text-zinc-900 dark:hover:text-white transition-all duration-150 group"
              >
                <ExternalLink className="w-4 h-4 text-zinc-400 dark:text-[#71717a] transition-transform duration-200 group-hover:scale-110" />
                <span className="flex-1">
                  <Trans>{t.admin.nav.publicSite}</Trans>
                </span>
                <span className="text-[9px] font-geist font-semibold uppercase text-zinc-400 dark:text-[#71717a] bg-zinc-100 dark:bg-[#151518] px-1.5 py-0.5 rounded border border-zinc-200/60 dark:border-white/[0.04]">
                  live
                </span>
              </Link>

              <div className="h-px bg-zinc-100 dark:bg-[#27272a] my-1" />

              <form
                action="/admin/logout"
                method="POST"
                onSubmit={() => {
                  setProfileMenuOpen(false);
                  setMobileOpen(false);
                }}
              >
                <button
                  type="submit"
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 transition-all duration-150 group font-medium cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400 transition-transform duration-200 group-hover:translate-x-0.5" />
                  <span>
                    <Trans>{t.admin.nav.signOut}</Trans>
                  </span>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Button: User Profile Card */}
      <Tooltip
        content={adminName}
        side="right"
        disabled={isExpanded || profileMenuOpen}
        className="w-full block"
      >
        <button
          type="button"
          onClick={() => setProfileMenuOpen(!profileMenuOpen)}
          aria-expanded={profileMenuOpen}
          aria-label={adminName}
          className={cn(
            "w-full flex items-center h-12 px-2 rounded-xl border transition-all text-left group cursor-pointer active:scale-[0.98]",
            profileMenuOpen
              ? "bg-zinc-100 dark:bg-[#1f1f22] border-[#800020]/40 dark:border-[#ffb2b6]/50 shadow-md shadow-[#800020]/10"
              : "bg-zinc-50 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#27272a] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] hover:border-zinc-300 dark:hover:border-[#3f3f46]"
          )}
        >
          {/* Avatar container centered at the exact icon column */}
          <div className="w-10 h-10 flex items-center justify-center shrink-0">
            <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-[#131316] border border-zinc-300 dark:border-[#ffb2b6]/40 flex items-center justify-center overflow-hidden shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={adminName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              )}
            </div>
          </div>

          {/* Profile name and email: smooth max-width expansion */}
          <div
            className={cn(
              "flex flex-col min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out text-left flex-1",
              isExpanded
                ? "max-w-[145px] opacity-100 ml-1.5"
                : "max-w-0 opacity-0 ml-0 pointer-events-none"
            )}
          >
            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
              {adminName}
            </span>
            <span className="text-[10px] text-zinc-500 dark:text-[#71717a] truncate">
              Administrator
            </span>
          </div>

          {/* Chevron icon with spring rotation */}
          <div
            className={cn(
              "overflow-hidden transition-all duration-300 ease-in-out shrink-0 ml-auto",
              isExpanded ? "max-w-[20px] opacity-100" : "max-w-0 opacity-0 pointer-events-none"
            )}
          >
            <motion.div
              animate={{ rotate: profileMenuOpen ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
            >
              <ChevronUp className="w-4 h-4 text-zinc-400 dark:text-[#71717a] group-hover:text-zinc-700 dark:group-hover:text-white" />
            </motion.div>
          </div>
        </button>
      </Tooltip>
    </div>
  );
}
