import React from "react";
import { LucideIcon } from "lucide-react";

export interface NavItemDef {
  name: string;
  href: string;
  icon: LucideIcon;
}

export interface AdminSidebarProps {
  unreadCount?: number;
  adminName?: string;
  adminEmail?: string;
  avatarUrl?: string | null;
}
