"use client";

import React from "react";
import { useSidebar } from "./SidebarContext";
import { cn } from "@/lib/utils";
import {
  AdminSidebarProps,
  AdminSidebarHeader,
  AdminSidebarNav,
  AdminSidebarProfile,
} from "./sidebar";

export function AdminSidebar({
  unreadCount = 0,
  adminName = "Administrator",
  adminEmail = "admin@portfolio.com",
  avatarUrl = null,
}: AdminSidebarProps) {
  const {
    mobileOpen,
    setMobileOpen,
    isCollapsed,
    isLocked,
    isHovered,
    setIsHovered,
    toggleLock,
    isExpanded,
  } = useSidebar();

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        onMouseEnter={() => {
          if (isCollapsed) setIsHovered(true);
        }}
        onMouseLeave={() => {
          if (isCollapsed) setIsHovered(false);
        }}
        className={cn(
          "fixed left-0 top-0 bottom-0 bg-white dark:bg-[#0e0e11] border-r border-zinc-200 dark:border-[#27272a] z-50 flex flex-col justify-between py-5 transition-all duration-300 ease-in-out overflow-x-hidden select-none",
          // Mobile open/close
          mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0",
          // Desktop collapsed vs expanded
          isExpanded ? "lg:w-64" : "lg:w-20",
          // Floating elevation shadow when temporarily hovered in collapsed mode
          isCollapsed &&
            isHovered &&
            "shadow-2xl shadow-black/40 border-r-zinc-300 dark:border-r-[#3f3f46]"
        )}
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Brand Header */}
          <AdminSidebarHeader
            isExpanded={isExpanded}
            isLocked={isLocked}
            toggleLock={toggleLock}
            setMobileOpen={setMobileOpen}
          />

          {/* Navigation Items */}
          <AdminSidebarNav
            unreadCount={unreadCount}
            isExpanded={isExpanded}
            setMobileOpen={setMobileOpen}
          />
        </div>

        {/* Footer Area: User Profile Popover & Dropdown Menu */}
        <AdminSidebarProfile
          adminName={adminName}
          adminEmail={adminEmail}
          avatarUrl={avatarUrl}
          isExpanded={isExpanded}
          setMobileOpen={setMobileOpen}
        />
      </aside>
    </>
  );
}

export default AdminSidebar;
