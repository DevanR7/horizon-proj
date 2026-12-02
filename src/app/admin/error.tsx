"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AdminErrorState } from "@/components/admin/AdminErrorState";
import { AnimatedHorizonLogo } from "@/components/ui/AnimatedHorizonLogo";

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
      <header className="h-16 px-4 sm:px-8 border-b border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#0e0e11] flex items-center justify-between">
        <Link
          href="/admin"
          className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#990026] rounded-lg px-1 py-1"
        >
          <div className="w-8 h-8 rounded-lg bg-[#800020] flex items-center justify-center text-white">
            <AnimatedHorizonLogo size={18} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold font-geist tracking-tight text-zinc-900 dark:text-white">
              Horizon <span className="text-[#800020] dark:text-rose-300">Admin</span>
            </span>
            <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
              Console Recovery
            </span>
          </div>
        </Link>

        <span className="font-mono text-xs font-semibold text-rose-700 dark:text-rose-300">
          Boundary Status: 500
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center py-8 px-4 sm:px-6">
        <AdminErrorState
          type="500"
          error={error}
          reset={reset}
          className="py-4"
        />
      </main>

      <footer className="min-h-14 pt-4 pb-20 sm:pb-4 px-4 sm:px-8 border-t border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#0e0e11] flex items-center justify-between text-xs font-mono text-zinc-600 dark:text-zinc-400">
        <span>Horizon Admin Console</span>
        <span>Sesi Terisolasi</span>
      </footer>
    </div>
  );
}
