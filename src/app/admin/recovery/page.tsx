import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { AdminLoginBackground } from "../login/components/AdminLoginBackground";
import { AdminLoginSecurityFooter } from "../login/components/AdminLoginSecurityFooter";
import { RecoveryWelcoming } from "./RecoveryWelcoming";
import { RecoveryClient } from "./RecoveryClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pemulihan Akun | Horizon Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRecoveryPage() {
  const isRecoveryEnabled =
    process.env.ADMIN_RECOVERY_ENABLED === "true" ||
    process.env.ENABLE_ADMIN_RECOVERY === "true";

  if (!isRecoveryEnabled) {
    notFound();
  }

  return (
    <div className="w-full min-h-screen relative flex flex-col justify-between items-center p-4 sm:p-6 lg:p-8 font-sans overflow-x-hidden selection:bg-rose-600 selection:text-white">
      {/* Live Reactive Background */}
      <AdminLoginBackground />

      <div className="w-full flex-1 flex items-center justify-center my-auto z-10 py-6">
        {/* Main 2-Column Seamless Card matching Login Page */}
        <main className="w-full max-w-4xl rounded-2xl bg-white/70 dark:bg-[#121316]/75 border border-white/60 dark:border-white/10 shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] ring-1 ring-black/[0.04] dark:ring-white/[0.06] backdrop-blur-2xl relative overflow-hidden transition-colors duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[500px]">
            {/* Left Column: Welcoming & Digital Clock (Crimson Theme) */}
            <div className="lg:col-span-6 w-full relative">
              <RecoveryWelcoming />
            </div>

            {/* Right Column: Controls + Recovery Form */}
            <div className="lg:col-span-6 w-full flex flex-col justify-between p-6 sm:p-8 lg:p-10 relative z-10">
              {/* Top Controls: Language & Theme Switchers */}
              <div className="w-full flex items-center justify-end gap-2 mb-4 sm:mb-6">
                <LanguageToggle variant="admin" />
                <ThemeToggle className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-100/90 hover:bg-zinc-200/90 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-200 shadow-2xs flex items-center justify-center transition-colors cursor-pointer" />
              </div>

              {/* Form Container with Suspense boundary */}
              <div className="my-auto py-2">
                <Suspense
                  fallback={
                    <div className="w-full h-48 flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-rose-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                  }
                >
                  <RecoveryClient />
                </Suspense>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Clean, Quiet Footer */}
      <AdminLoginSecurityFooter />
    </div>
  );
}
