"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface SidebarContextType {
  // Mobile drawer state
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  toggleMobile: () => void;

  // Desktop collapse & locking state
  isCollapsed: boolean;
  isLocked: boolean;
  isHovered: boolean;
  setIsHovered: (hovered: boolean) => void;
  toggleCollapse: () => void;
  toggleLock: () => void;

  // Helper: Is the sidebar effectively expanded right now (either locked open or temporarily hovered)
  isExpanded: boolean;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

const STORAGE_KEY_COLLAPSED = "horizon_admin_sidebar_collapsed";
const STORAGE_KEY_LOCKED = "horizon_admin_sidebar_locked";

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  // Initialize from localStorage after mounting on client
  useEffect(() => {
    setHasMounted(true);
    try {
      const storedCollapsed = localStorage.getItem(STORAGE_KEY_COLLAPSED);
      const storedLocked = localStorage.getItem(STORAGE_KEY_LOCKED);

      if (storedCollapsed !== null) {
        setIsCollapsed(storedCollapsed === "true");
      }
      if (storedLocked !== null) {
        setIsLocked(storedLocked === "true");
      }
    } catch {
      // Ignore localStorage errors (e.g. incognito/disabled)
    }
  }, []);

  const saveState = (collapsed: boolean, locked: boolean) => {
    setIsCollapsed(collapsed);
    setIsLocked(locked);
    try {
      localStorage.setItem(STORAGE_KEY_COLLAPSED, String(collapsed));
      localStorage.setItem(STORAGE_KEY_LOCKED, String(locked));
    } catch {}
  };

  const toggleCollapse = () => {
    if (isCollapsed) {
      // Expand and lock
      saveState(false, true);
    } else {
      // Collapse and unlock
      saveState(true, false);
      setIsHovered(false);
    }
  };

  const toggleLock = () => {
    if (isLocked) {
      // Unlock: collapse sidebar
      saveState(true, false);
    } else {
      // Lock: keep sidebar expanded permanently
      saveState(false, true);
    }
  };

  const toggleMobile = () => {
    setMobileOpen((prev) => !prev);
  };

  // If collapsed but hovered, it is temporarily expanded
  // When not mounted yet on client, default to not collapsed to avoid flash
  const effectiveCollapsed = hasMounted ? isCollapsed : false;
  const isExpanded = !effectiveCollapsed || isHovered;

  return (
    <SidebarContext.Provider
      value={{
        mobileOpen,
        setMobileOpen,
        toggleMobile,
        isCollapsed: effectiveCollapsed,
        isLocked,
        isHovered,
        setIsHovered,
        toggleCollapse,
        toggleLock,
        isExpanded,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}

export function useOptionalSidebar() {
  return useContext(SidebarContext) ?? null;
}
