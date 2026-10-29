"use client";

import React from "react";
import { ShieldCheck, ShieldAlert, QrCode } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface UsersTwoFactorBannerProps {
  isEnabled: boolean;
  onEnableClick: () => void;
  onDisableClick: () => void;
  isLoading?: boolean;
}

export function UsersTwoFactorBanner({
  isEnabled,
  onEnableClick,
  onDisableClick,
  isLoading = false,
}: UsersTwoFactorBannerProps) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
            isEnabled
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40"
              : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/40"
          }`}
        >
          {isEnabled ? (
            <ShieldCheck className="w-5 h-5" />
          ) : (
            <ShieldAlert className="w-5 h-5" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-zinc-900 dark:text-white text-sm sm:text-base">
              Two-Factor Authentication (2FA)
            </h3>
            {/* Quiet status indicator (solid dot without animate-ping) */}
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isEnabled ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <span className="font-medium">
                {isEnabled ? "Aktif & Terproteksi" : "Belum Aktif"}
              </span>
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {isEnabled
              ? "Akun Anda dilindungi oleh kode 6-digit TOTP dari aplikasi Google Authenticator saat login."
              : "Tingkatkan keamanan akun Anda dengan mewajibkan verifikasi kode 6-digit saat login."}
          </p>
        </div>
      </div>

      <div className="shrink-0">
        {isEnabled ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDisableClick}
            className="text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 border-rose-200 dark:border-rose-900/30 text-xs"
          >
            Nonaktifkan 2FA
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<QrCode className="w-4 h-4" />}
            onClick={onEnableClick}
            isLoading={isLoading}
            className="text-xs"
          >
            Aktifkan 2FA Sekarang
          </Button>
        )}
      </div>
    </div>
  );
}

