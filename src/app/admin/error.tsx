"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AdminErrorState } from "@/components/admin/AdminErrorState";
import { ShieldAlert } from "lucide-react";

export default function AdminRootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminRootError] Critical error caught in admin root boundary:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#f8f7f9] dark:bg-[#131316] text-zinc-900 dark:text-[#e4e1e5] antialiased flex flex-col justify-between font-sans selection:bg-[#800020] selection:text-white">
      {/* Top Brand Bar */}
      <header className="h-16 px-6 sm:px-8 border-b border-zinc-200 dark:border-[#27272a] bg-white/80 dark:bg-[#0e0e11]/80 backdrop-blur-md flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#800020] to-[#990026] flex items-center justify-center text-white shadow-md shadow-[#800020]/20">
            <span className="font-mono font-bold text-xs">H</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold font-geist tracking-tight text-zinc-900 dark:text-white">
              Horizon <span className="text-[#990026] dark:text-[#a51d35]">Admin</span>
            </span>
            <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
              Control Enclave
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 font-mono text-[10px] uppercase font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>Enclave Alert</span>
          </span>
        </div>
      </header>

      {/* Main Error Component */}
      <main className="flex-1 flex items-center justify-center py-10 px-4">
        <AdminErrorState
          type="500"
          error={error}
          reset={reset}
          className="min-h-0"
        />
      </main>

      {/* Footer Notice */}
      <footer className="h-14 px-6 sm:px-8 border-t border-zinc-200 dark:border-[#27272a] bg-white/60 dark:bg-[#0e0e11]/60 flex items-center justify-between text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
        <span>Horizon Enclave Resilience Layer</span>
        <span>Secure Protocol // Error Isolated</span>
      </footer>
    </div>
  );
}
