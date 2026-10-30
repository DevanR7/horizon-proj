"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { maskEmail } from "@/lib/utils";
import dynamic from "next/dynamic";

const ChangePasswordModal = dynamic(
  () => import("./ChangePasswordModal").then((m) => m.ChangePasswordModal),
  { ssr: false }
);

interface ProfileSecurityEnclaveCardProps {
  adminEmail?: string | null;
}

export function ProfileSecurityEnclaveCard({
  adminEmail,
}: ProfileSecurityEnclaveCardProps) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden shadow-xs font-sans">
      <div className="p-4 sm:p-5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {isEn ? "Admin Security & Credentials" : "Kredensial & Keamanan Admin"}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] truncate">
              {isEn
                ? "Active login email, session authentication, and administrator password management."
                : "Email login aktif, autentikasi sesi, dan pengelolaan kata sandi administrator."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPasswordModalOpen(true)}
            leftIcon={<KeyRound className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />}
            className="border-[#800020]/30 hover:border-[#800020] dark:border-[#ffb2b6]/30 dark:hover:border-[#ffb2b6] text-zinc-800 dark:text-zinc-200 shadow-2xs font-semibold"
          >
            {isEn ? "Change Login / Password" : "Ubah Email / Password"}
          </Button>
        </div>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Admin Login Email */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white">
              {isEn ? "Login Email (Admin Account)" : "Email Akun Login Admin"}
            </span>
          </div>
          <div className="flex items-center justify-between font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200 bg-white dark:bg-black/30 p-2.5 px-3 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            <span className="truncate">
              {showEmail ? (adminEmail || "admin@portfolio.com") : maskEmail(adminEmail || "admin@portfolio.com")}
            </span>
            <Tooltip content={showEmail ? "Samarkan Email" : "Tampilkan Email"} side="top">
              <button
                type="button"
                onClick={() => setShowEmail(!showEmail)}
                className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors ml-2 shrink-0 cursor-pointer"
                aria-label={showEmail ? "Samarkan Email" : "Tampilkan Email"}
              >
                {showEmail ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Password Security Status */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white">
              {isEn ? "Session & Encryption" : "Autentikasi & Enkripsi"}
            </span>
          </div>
          <div className="flex items-center justify-between bg-white dark:bg-black/30 p-2 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 pl-1">
              ••••••••••••••••
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setIsPasswordModalOpen(true)}
              className="text-[#800020] dark:text-[#ffb2b6] hover:underline"
            >
              {isEn ? "Update" : "Perbarui"}
            </Button>
          </div>
        </div>
      </div>

      <div className="px-5 py-3.5 bg-zinc-50/50 dark:bg-[#121216]/40 border-t border-zinc-200/80 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          {isEn
            ? "Looking to manage multi-admin access or TOTP Two-Factor Authentication?"
            : "Ingin mengelola akun pengelola tambahan atau proteksi 2FA TOTP?"}
        </span>
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1 font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline shrink-0"
        >
          <span>{isEn ? "Go to User Access Management" : "Buka Manajemen Akses Admin"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {isPasswordModalOpen && (
        <ChangePasswordModal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          currentEmail={adminEmail}
        />
      )}
    </div>
  );
}
export default ProfileSecurityEnclaveCard;
