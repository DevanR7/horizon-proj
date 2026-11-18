"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  BriefcaseBusiness,
  Award,
  GraduationCap,
  Zap,
  BarChart2,
  Workflow,
  Handshake,
  Share2,
  Compass,
  HelpCircle,
  UserCheck,
  ShieldCheck,
  FileText,
  Mail,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import { NavItemDef } from "./types";

interface AdminSidebarNavProps {
  unreadCount: number;
  isExpanded: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function AdminSidebarNav({
  unreadCount,
  isExpanded,
  setMobileOpen,
}: AdminSidebarNavProps) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems: NavItemDef[] = [
    {
      name: t.admin.nav.dashboard || "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: t.admin.nav.projects,
      href: "/admin/projects",
      icon: FolderKanban,
    },
    {
      name: t.admin.nav.experience,
      href: "/admin/experience",
      icon: BriefcaseBusiness,
    },
    {
      name: t.admin.nav.certifications || "Sertifikasi & Kursus",
      href: "/admin/certifications",
      icon: Award,
    },
    {
      name: t.admin.nav.activities || "Kegiatan & Organisasi",
      href: "/admin/activities",
      icon: GraduationCap,
    },
    {
      name: t.admin.nav.skills,
      href: "/admin/skills",
      icon: Zap,
    },
    {
      name: t.admin.nav.metrics,
      href: "/admin/metrics",
      icon: BarChart2,
    },
    {
      name: t.admin.nav.pillars,
      href: "/admin/pillars-process",
      icon: Workflow,
    },
    {
      name: t.admin.nav.explore || "Kartu Beranda",
      href: "/admin/explore",
      icon: Compass,
    },
    {
      name: t.admin.nav.faq || "FAQ & Tanya Jawab",
      href: "/admin/faq",
      icon: HelpCircle,
    },
    {
      name: t.admin.nav.clients || "Klien & Partner",
      href: "/admin/clients",
      icon: Handshake,
    },
    {
      name: t.admin.nav.social || "Sosial & Kanal Media",
      href: "/admin/social",
      icon: Share2,
    },
    {
      name: "Berkas CV / Resume",
      href: "/admin/resumes",
      icon: FileText,
    },
    {
      name: t.admin.nav.profile,
      href: "/admin/profile",
      icon: UserCheck,
    },
    {
      name: "Pengelola & 2FA",
      href: "/admin/users",
      icon: ShieldCheck,
    },
    {
      name: t.admin.nav.messages,
      href: "/admin/messages",
      icon: Mail,
    },
  ];

  return (
    <nav suppressHydrationWarning className="flex flex-col gap-1.5 px-3 w-full">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        const isMessages = item.href === "/admin/messages";

        return (
          <div key={item.href} suppressHydrationWarning className="relative group w-full">
            <Link
              href={item.href}
              suppressHydrationWarning
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center w-full h-11 px-2 rounded-xl text-xs font-medium transition-colors relative",
                isActive
                  ? "bg-[#800020] dark:bg-[#6b081e] text-white shadow-sm shadow-[#800020]/25 font-semibold"
                  : "text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] hover:text-zinc-900 dark:hover:text-white"
              )}
            >
              {/* Fixed Icon Container: Always centered in the 80px column, zero horizontal jumping */}
              <div className="w-10 h-10 flex items-center justify-center shrink-0 relative">
                <Icon
                  className={cn(
                    "w-4 h-4",
                    isActive
                      ? "text-white dark:text-[#ffb2b6]"
                      : "text-zinc-400 dark:text-[#71717a] group-hover:text-zinc-900 dark:group-hover:text-white"
                  )}
                />

                {/* Dot beacon on icon: ONLY rendered in collapsed mode, flawless circle with ping animation */}
                {!isExpanded && isMessages && unreadCount > 0 && (
                  <span className="absolute top-2 right-2 flex h-2 w-2 pointer-events-none">
                    <span className="inline-flex rounded-full h-2 w-2 bg-[#800020] dark:bg-[#ffb2b6]" />
                  </span>
                )}
              </div>

              {/* Label: Slides and fades in with max-width transition */}
              <span
                className={cn(
                  "overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out font-medium text-left flex-1",
                  isExpanded
                    ? "max-w-[145px] opacity-100 ml-1.5"
                    : "max-w-0 opacity-0 ml-0 pointer-events-none"
                )}
              >
                <Trans>{item.name}</Trans>
              </span>

              {/* Unread Badge when expanded: Perfect circular / pill shape with no edge clipping */}
              {isMessages && unreadCount > 0 && (
                <div
                  className={cn(
                    "transition-all duration-300 ease-in-out shrink-0 flex items-center justify-end",
                    isExpanded
                      ? "max-w-[60px] opacity-100 ml-auto pr-1"
                      : "max-w-0 opacity-0 ml-0 pointer-events-none overflow-hidden"
                  )}
                >
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-100 dark:bg-[#6b081e] text-[#800020] dark:text-[#ffb2b6] text-[10px] font-geist font-bold border border-rose-200 dark:border-[#800020]/50 flex items-center justify-center shadow-sm">
                    {unreadCount}
                  </span>
                </div>
              )}
            </Link>

            {/* Floating Tooltip in Collapsed Mode */}
            {!isExpanded && (
              <div className="hidden lg:group-hover:flex absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-md bg-zinc-900 dark:bg-[#1b1b1e] border border-zinc-700 dark:border-[#3f3f46] text-white text-xs font-semibold whitespace-nowrap shadow-xl z-50 pointer-events-none items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
                <span>{item.name}</span>
                {isMessages && unreadCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#800020] text-white text-[10px] font-geist font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
                <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1 border-4 border-transparent border-r-zinc-900 dark:border-r-[#1b1b1e]" />
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
