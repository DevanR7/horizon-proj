"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  RotateCcw,
  RotateCw,
  Database,
  Home,
  Copy,
  Check,
} from "lucide-react";

export default function CertificationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    console.error("[CertificationsError] Unhandled error in certifications module:", error);
  }, [error]);

  const isDbConnectionError =
    error.message?.includes("Can't reach database server") ||
    error.message?.includes("Connection pool timeout") ||
    error.message?.includes("Server has closed the connection") ||
    error.message?.includes("pooled.db.prisma.io") ||
    error.message?.includes("P1001") ||
    error.message?.includes("P1002");

  const handleCopy = () => {
    if (error.message) {
      navigator.clipboard.writeText(error.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl bg-white dark:bg-[#161619] border border-zinc-200/80 dark:border-white/10 shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center backdrop-blur-sm">
        {/* Icon */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 shadow-inner">
          {isDbConnectionError ? (
            <Database className="w-7 h-7 sm:w-8 sm:h-8" />
          ) : (
            <AlertTriangle className="w-7 h-7 sm:w-8 sm:h-8" />
          )}
        </div>

        {/* Badge & Title */}
        <span className="font-mono text-[11px] sm:text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-1.5">
          {isDbConnectionError ? "Database Connection Notice" : "Modul Sertifikasi Terkendala"}
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mb-2 font-geist tracking-tight">
          {isDbConnectionError
            ? "Koneksi Database Sedang Tidak Terjangkau"
            : "Terjadi Kendala Memuat Sertifikasi"}
        </h2>

        {/* Description */}
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md mb-5">
          {isDbConnectionError
            ? "Layanan database serverless sedang mengalami cold-start atau latensi jaringan sesaat. Silakan klik Coba Lagi untuk menyambung ulang."
            : "Halaman modul sertifikasi tidak dapat dimuat secara normal karena terjadi kendala eksekusi permintaan."}
        </p>

        {/* Technical Error Snippet with Copy Option */}
        {error.message && (
          <div className="w-full mb-6 p-3.5 rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-white/5 text-left relative group">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase font-mono font-semibold text-zinc-400 dark:text-zinc-500">
                Pesan Kesalahan Teknis:
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors cursor-pointer px-1.5 py-0.5 rounded hover:bg-zinc-200 dark:hover:bg-white/10"
                title="Salin pesan error"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    <span className="text-emerald-500">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] font-mono text-rose-600 dark:text-rose-400/90 break-words leading-relaxed selection:bg-rose-500/20">
              {error.message}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] hover:brightness-110 shadow-lg shadow-[#800020]/25 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Coba Lagi (Retry)</span>
          </button>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-zinc-200 dark:border-white/10 transition-all active:scale-[0.98] cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Segarkan Halaman</span>
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-zinc-200 dark:border-white/10 transition-all active:scale-[0.98]"
          >
            <Home className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Beranda Admin</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
