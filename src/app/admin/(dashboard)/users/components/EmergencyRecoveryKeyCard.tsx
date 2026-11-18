"use client";

import React, { useState } from "react";
import { KeyRound, Eye, EyeOff, Copy, Check, ExternalLink } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";

interface EmergencyRecoveryKeyCardProps {
  hasKeyConfigured?: boolean;
  isEnabled?: boolean;
}

export function EmergencyRecoveryKeyCard({
  hasKeyConfigured = true,
  isEnabled = true,
}: EmergencyRecoveryKeyCardProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const displayKey = isId
    ? "Tersimpan aman di .env server"
    : "Stored securely in server .env";

  const handleCopy = () => {
    toast.info(
      isId
        ? "Demi keamanan standar OWASP, kunci master darurat tidak ditransmisikan ke browser. Buka berkas .env server untuk menyalin RECOVERY_MASTER_KEY."
        : "For security, emergency master key is kept offline in server .env. Inspect RECOVERY_MASTER_KEY on the server."
    );
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-white/70 dark:bg-[#121316]/80 border border-zinc-200/80 dark:border-white/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5 font-sans">
      <div className="flex items-start gap-3.5 max-w-2xl">
        <div className="w-11 h-11 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
          <KeyRound className="w-6 h-6" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-zinc-900 dark:text-white text-sm sm:text-base">
              Kunci Pemulihan Darurat (Master Key)
            </h3>
            {isEnabled ? (
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                {isId ? "Status: Aktif" : "Status: Active"}
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                {isId ? "Status: Nonaktif (.env)" : "Status: Disabled (.env)"}
              </span>
            )}
            {hasKeyConfigured ? (
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                {isId ? "Enclave .env Siap" : "Enclave .env Ready"}
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                {isId ? "Kunci Belum Diisi" : "Key Missing"}
              </span>
            )}
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
            Kunci pemulihan darurat ini dikonfigurasi di file <code className="font-mono text-zinc-700 dark:text-zinc-300">.env</code> sebagai <code className="font-mono text-amber-600 dark:text-amber-400 font-bold">RECOVERY_MASTER_KEY</code>. Simpan kunci ini di Password Manager offline Anda. Kunci ini digunakan untuk mengakses halaman <code className="font-mono">/admin/recovery</code> jika Anda kehilangan akses 2FA atau lupa kata sandi.
          </p>
        </div>
      </div>

      {/* Key Box with Copy & Reveal + Recovery Page Icon Button */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1 sm:gap-2 p-1.5 sm:p-2 rounded-xl bg-zinc-100/90 dark:bg-white/[0.04] border border-zinc-200/90 dark:border-white/10">
          <code className="px-2 font-mono text-xs font-bold tracking-wider text-zinc-800 dark:text-zinc-200 select-all min-w-[200px] text-center">
            {showKey ? displayKey : (hasKeyConfigured ? "HZREC-••••-••••-••••-••••" : "BELUM-DIKONFIGURASI")}
          </code>

          <Tooltip content={showKey ? (isId ? "Sembunyikan Kunci" : "Hide Key") : (isId ? "Tampilkan Kunci" : "Show Key")} side="top">
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              aria-label={showKey ? "Sembunyikan Kunci" : "Tampilkan Kunci"}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </Tooltip>

          <Tooltip content={copied ? (isId ? "Tersalin!" : "Copied!") : (isId ? "Salin Kunci" : "Copy Key")} side="top">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Salin Kunci"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-zinc-200/60 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </Tooltip>
        </div>

        {/* Tombol Ikon Buka Halaman Pemulihan dengan Tooltip */}
        <Tooltip
          content={isId ? "Buka Halaman Pemulihan (Tab Baru)" : "Open Recovery Page (New Tab)"}
          side="top"
          align="end"
        >
          <Link
            href="/admin/recovery"
            target="_blank"
            aria-label={isId ? "Buka Halaman Pemulihan" : "Open Recovery Page"}
            className="w-10 h-10 rounded-xl border border-zinc-200/90 dark:border-white/10 bg-zinc-100/90 hover:bg-zinc-200/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-2xs group"
          >
            <ExternalLink className="w-4 h-4 transition-transform group-hover:scale-110" />
          </Link>
        </Tooltip>
      </div>
    </div>
  );
}

