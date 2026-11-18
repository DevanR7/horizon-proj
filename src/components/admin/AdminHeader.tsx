"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bell, Search, Menu, Clock, Inbox, ArrowUpRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { AdminTimeWidget } from "./AdminTimeWidget";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { useSidebar } from "./SidebarContext";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/Tooltip";
import { motion } from "motion/react";
import { AdminCommandPalette } from "./AdminCommandPalette";

export interface NotificationItem {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface AdminHeaderProps {
  unreadCount?: number;
  recentNotifications?: NotificationItem[];
  onOpenSidebar?: () => void;
}

export function AdminHeader({
  unreadCount = 0,
  recentNotifications = [],
  onOpenSidebar,
}: AdminHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { isCollapsed, toggleCollapse, toggleMobile } = useSidebar();
  const { t, isSwitching } = useLanguage();

  // Global keyboard shortcut: Ctrl+K / Cmd+K to toggle Command Palette
  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Close dropdown on escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 h-16 bg-white/90 dark:bg-[#0e0e11]/85 backdrop-blur-xl border-b border-zinc-200 dark:border-[#27272a] z-30 flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:left-20" : "lg:left-64"
      )}
    >
      {/* Left: Mobile Drawer Trigger / Desktop Collapse Toggle + Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        {/* Mobile Hamburger Button */}
        <button
          onClick={onOpenSidebar || toggleMobile}
          type="button"
          aria-label={t.admin.nav.expandSidebar}
          className="lg:hidden p-2 rounded-xl text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] hover:text-zinc-900 dark:hover:text-white transition-colors border border-zinc-200 dark:border-[#27272a] shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop Collapse / Expand Toggle Button */}
        <Tooltip
          content={isCollapsed ? t.admin.nav.expandSidebar : t.admin.nav.collapseSidebar}
          side="bottom"
        >
          <button
            onClick={toggleCollapse}
            type="button"
            aria-label="Toggle sidebar collapse"
            className="hidden lg:flex p-2 rounded-xl text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] hover:text-zinc-900 dark:hover:text-white transition-colors border border-zinc-200 dark:border-[#27272a] shrink-0 cursor-pointer"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </Tooltip>

        {/* Interactive Global Command Search Trigger */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center w-full h-9 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-100/90 dark:bg-[#1b1b1e] hover:bg-white dark:hover:bg-[#202024] hover:border-[#800020]/40 dark:hover:border-white/20 transition-all cursor-pointer text-left group overflow-hidden pr-2.5 shadow-2xs"
          aria-label={t.admin.header.searchPlaceholder || "Cari modul atau menu (Ctrl+K)"}
        >
          <div className="flex items-center justify-center px-2.5 h-full bg-zinc-200/50 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a] text-zinc-400 dark:text-[#71717a] shrink-0 group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors">
            <Search className="w-3.5 h-3.5" />
          </div>
          <span className="flex-1 px-2.5 text-xs text-zinc-400 dark:text-[#71717a] truncate select-none">
            {t.admin.header.searchPlaceholder || "Cari modul atau menu..."}
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-md bg-white dark:bg-[#25252a] text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-white/10 shrink-0 shadow-2xs">
            <span className="text-[11px]">⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Right Tools: Time Widget, Language Switcher, Theme Toggle, & Notification Bell */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Real-time Clock Widget */}
        <AdminTimeWidget />

        {/* Language Switcher (EN / ID) */}
        <LanguageToggle variant="admin" />

        {/* Theme Toggle (Dark & Light) */}
        <ThemeToggle />

        {/* Notifications Popover Trigger & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <Tooltip
            content={
              unreadCount > 0
                ? `${unreadCount} ${t.admin.header.notifications}`
                : t.admin.header.notifications
            }
            side="bottom"
            disabled={isOpen}
          >
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Pusat Notifikasi"
              aria-expanded={isOpen}
              className={`relative p-2.5 rounded-xl transition-all flex items-center justify-center border ${
                isOpen
                  ? "bg-zinc-100 dark:bg-[#1f1f22] text-zinc-900 dark:text-white border-zinc-300 dark:border-[#3f3f46] shadow-sm"
                  : "text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] hover:text-zinc-900 dark:hover:text-white border-transparent hover:border-zinc-200 dark:hover:border-[#27272a]"
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#800020] text-white text-[10px] font-bold flex items-center justify-center border border-white dark:border-[#800020]/60 shadow-sm">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-[#27272a]" />
              )}
            </button>
          </Tooltip>

          {/* Interactive Popover Dropdown */}
          {isOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#27272a] shadow-xl shadow-zinc-900/10 dark:shadow-2xl dark:shadow-black/70 z-50 overflow-hidden animate-dropdown-in">
              {/* Popover Header */}
              <div className="p-3.5 sm:p-4 border-b border-zinc-200 dark:border-[#27272a] flex items-center justify-between bg-zinc-50 dark:bg-[#131316]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight font-geist">
                    <Trans>{t.admin.header.notifications}</Trans>
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-[#6b081e] text-[#800020] dark:text-[#ffb2b6] text-[10px] font-bold border border-rose-200 dark:border-[#800020]/50">
                      {unreadCount} <Trans>{t.admin.header.newBadge}</Trans>
                    </span>
                  )}
                </div>
                <Link
                  href="/admin/messages"
                  onClick={() => setIsOpen(false)}
                  className="text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline font-semibold"
                >
                  <Trans>{t.admin.header.viewAll}</Trans>
                </Link>
              </div>

              {/* Notification Items List */}
              <div className="max-h-[340px] overflow-y-auto divide-y divide-zinc-100 dark:divide-[#27272a]/60">
                {recentNotifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-500 dark:text-[#71717a] space-y-2">
                    <Inbox className="w-7 h-7 mx-auto text-zinc-300 dark:text-[#3f3f46]" />
                    <p className="font-medium text-zinc-900 dark:text-white"><Trans>{t.admin.header.noNotifications}</Trans></p>
                    <p className="text-[11px]"><Trans>{t.admin.header.notificationsDesc}</Trans></p>
                  </div>
                ) : (
                  recentNotifications.map((notif) => {
                    const timeAgo = new Date(notif.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <Link
                        key={notif.id}
                        href="/admin/messages"
                        onClick={() => setIsOpen(false)}
                        className={`p-3.5 hover:bg-zinc-50 dark:hover:bg-[#1f1f22] transition-colors flex items-start gap-3 block text-left group ${
                          !notif.isRead ? "bg-rose-50/40 dark:bg-[#1f1f22]/50" : ""
                        }`}
                      >
                        <div className="mt-1">
                          {!notif.isRead ? (
                            <span className="w-2 h-2 rounded-full bg-[#800020] dark:bg-[#ffb2b6] block shrink-0" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-[#3f3f46] block shrink-0" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors truncate max-w-[160px]">
                              {notif.name}
                            </span>
                            <span className="text-[10px] text-zinc-500 dark:text-[#71717a] shrink-0 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-zinc-400 dark:text-[#71717a]" />
                              {timeAgo}
                            </span>
                          </div>

                          <div className="text-[11px] text-zinc-700 dark:text-[#ddc0c0] font-medium truncate mb-0.5">
                            {notif.subject || "(Tanpa Subjek)"}
                          </div>

                          <p className="text-[11px] text-zinc-500 dark:text-[#71717a] line-clamp-2 leading-relaxed">
                            {notif.message}
                          </p>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>

              {/* Popover Footer */}
              <div className="p-3 bg-zinc-50 dark:bg-[#131316] border-t border-zinc-200 dark:border-[#27272a] text-center">
                <Link
                  href="/admin/messages"
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span><Trans>{t.admin.header.viewAll}</Trans></span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Smooth Shimmer Indicator on Language Change */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isSwitching ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#800020] dark:via-[#ffb2b6] to-transparent pointer-events-none"
      />

      {/* Global Interactive Command Palette Dialog */}
      <AdminCommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </header>
  );
}
