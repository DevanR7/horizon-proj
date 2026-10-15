"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#fcfaf6] dark:bg-[#141211] text-[#1e1b19] dark:text-[#F5F2EB] px-4 font-sans relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#C29B72]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full p-8 rounded-2xl bg-white/90 dark:bg-[#1C1917]/90 border border-stone-200/80 dark:border-[#2E2A27] shadow-xl text-center space-y-5 backdrop-blur-xl">
        <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h2 className="font-geist text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Terjadi Kendala Sistem
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
            Terjadi anomali saat memuat komponen ini. Anda dapat mencoba memuat ulang status atau kembali ke beranda.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs transition-all shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Coba Lagi</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-100 dark:bg-[#292524] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-[#2E2A27] font-semibold text-xs transition-all cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
