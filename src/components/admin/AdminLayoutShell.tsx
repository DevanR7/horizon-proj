"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SidebarProvider, useSidebar } from "./SidebarContext";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader, NotificationItem } from "./AdminHeader";
import { AdminFooter } from "./AdminFooter";
import { AdminProgressBar } from "./AdminProgressBar";
import { AdminSessionManager } from "./AdminSessionManager";
import { cn } from "@/lib/utils";

interface AdminLayoutShellProps {
  children: React.ReactNode;
  adminEmail?: string;
  adminName?: string;
  avatarUrl?: string | null;
  unreadCount?: number;
  recentNotifications?: NotificationItem[];
  appVersion?: string | null;
}

function AdminLayoutShellContent({
  children,
  adminEmail,
  adminName,
  avatarUrl,
  unreadCount = 0,
  recentNotifications = [],
  appVersion = "v1.0.0",
}: AdminLayoutShellProps) {
  const { isCollapsed } = useSidebar();
  const pathname = usePathname();

  // Reset scroll to top on every route transition within admin layout
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#f8f7f9] dark:bg-[#131316] text-zinc-900 dark:text-[#e4e1e5] antialiased flex flex-col relative w-full overflow-x-hidden font-sans">
      {/* Top Navigation Progress Indicator for instantaneous transition feedback */}
      <AdminProgressBar />

      {/* Automatic Administrator Session Expiry & Warning Monitor */}
      <AdminSessionManager />

      {/* Sidebar with Drawer on Mobile & Collapsible + Locking on Desktop */}
      <AdminSidebar
        unreadCount={unreadCount}
        adminName={adminName}
        adminEmail={adminEmail}
        avatarUrl={avatarUrl}
      />

      {/* Main Content Area (Dynamic padding based on collapse state) */}
      <div
        className={cn(
          "w-full min-w-0 flex-1 flex flex-col transition-all duration-300 ease-in-out min-h-screen",
          isCollapsed ? "lg:pl-20" : "lg:pl-64"
        )}
      >
        <AdminHeader
          unreadCount={unreadCount}
          recentNotifications={recentNotifications}
        />
        <main className="pt-20 px-4 sm:px-6 lg:px-8 pb-12 w-full min-w-0 flex-1">
          {children}
        </main>
        <AdminFooter
          appVersion={appVersion}
          adminName={adminName}
        />
      </div>
    </div>
  );
}

export function AdminLayoutShell(props: AdminLayoutShellProps) {
  return (
    <SidebarProvider>
      <AdminLayoutShellContent {...props} />
    </SidebarProvider>
  );
}
