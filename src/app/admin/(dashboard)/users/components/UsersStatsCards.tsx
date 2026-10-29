"use client";

import React from "react";
import { Users, ShieldCheck, KeyRound, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserItem } from "../types";

interface UsersStatsCardsProps {
  users: UserItem[];
  currentUserId: number;
}

export function UsersStatsCards({ users, currentUserId }: UsersStatsCardsProps) {
  const totalUsers = users.length;
  const twoFactorCount = users.filter((u) => u.twoFactorEnabled).length;
  const currentUser = users.find((u) => u.id === currentUserId);
  const isMy2FAActive = currentUser?.twoFactorEnabled ?? false;
  const totalTokens = users.reduce((acc, u) => acc + u.tokenVersion, 0);

  const stats = [
    {
      label: "Total Pengelola",
      value: totalUsers,
      subtext: `${totalUsers} akun memiliki hak akses administratif`,
      icon: Users,
      iconClass: "text-zinc-700 dark:text-zinc-300",
      iconBg: "bg-zinc-100 dark:bg-zinc-800",
    },
    {
      label: "Proteksi 2FA Aktif",
      value: `${twoFactorCount}/${totalUsers}`,
      subtext:
        totalUsers > 0
          ? `${Math.round((twoFactorCount / totalUsers) * 100)}% akun terlindungi TOTP`
          : "Belum ada data",
      icon: ShieldCheck,
      iconClass: "text-emerald-600 dark:text-emerald-400",
      iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      label: "Revisi Token Sesi",
      value: `v${totalTokens}`,
      subtext: "Pencabutan sesi aktif dapat dilakukan instan",
      icon: KeyRound,
      iconClass: "text-sky-600 dark:text-sky-400",
      iconBg: "bg-sky-50 dark:bg-sky-950/40",
    },
    {
      label: "Akun Anda",
      value: currentUser?.name || "Administrator",
      subtext: isMy2FAActive ? "2FA Aktif & Terproteksi" : "2FA Belum Diaktifkan",
      icon: UserCheck,
      iconClass: "text-[#800020] dark:text-[#ffb2b6]",
      iconBg: "bg-rose-50 dark:bg-[#2a0e14]",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div
            key={s.label}
            className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {s.label}
              </span>
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg shrink-0",
                  s.iconBg,
                  s.iconClass
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold font-geist text-zinc-900 dark:text-white truncate">
              {s.value}
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {s.subtext}
            </p>
          </div>
        );
      })}
    </div>
  );
}

