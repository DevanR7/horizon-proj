import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getVerifiedSession } from "@/lib/auth";
import { TWO_FACTOR_CHALLENGE_COOKIE, verify2FAChallengeToken } from "@/lib/two-factor";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import {
  AdminLoginForm,
  AdminLoginSecurityFooter,
  AdminLoginBackground,
  AdminLoginWelcoming,
} from "./components";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In | Horizon",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage() {
  // Jika sudah terautentikasi aktif sebagai ADMIN di DB, langsung arahkan ke dasbor
  const session = await getVerifiedSession();
  if (session && session.role === "ADMIN") {
    redirect("/admin");
  }

  const cookieStore = await cookies();
  const pendingChallengeCookie = cookieStore.get(TWO_FACTOR_CHALLENGE_COOKIE)?.value;
  const hasPending2FAChallenge = Boolean(
    await verify2FAChallengeToken(pendingChallengeCookie)
  );

  const isRecoveryEnabled =
    process.env.ADMIN_RECOVERY_ENABLED === "true" ||
    process.env.ENABLE_ADMIN_RECOVERY === "true";

  return (
    <div className="w-full min-h-screen relative flex flex-col justify-between items-center p-4 sm:p-6 lg:p-8 font-sans overflow-x-hidden selection:bg-violet-500 selection:text-white">
      {/* Dark Veil Live Reactive Background */}
      <AdminLoginBackground />

      <div className="w-full flex-1 flex items-center justify-center my-auto z-10 py-6">
        {/* Main Clean Card (max-w-4xl, seamless 2-column layout) */}
        <main className="w-full max-w-4xl rounded-2xl bg-white/70 dark:bg-[#121316]/75 border border-white/60 dark:border-white/10 shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] ring-1 ring-black/[0.04] dark:ring-white/[0.06] backdrop-blur-2xl relative overflow-hidden transition-colors duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[480px]">
            {/* Left Column: Welcoming Panel with Grainient Backdrop and Seamless Fade */}
            <div className="lg:col-span-6 w-full relative">
              <AdminLoginWelcoming />
            </div>

            {/* Right Column: Controls + Login Form */}
            <div className="lg:col-span-6 w-full flex flex-col justify-between p-6 sm:p-8 lg:p-10 relative z-10">
              {/* Top Controls: Language & Theme Switchers */}
              <div className="w-full flex items-center justify-end gap-2 mb-4 sm:mb-6">
                <LanguageToggle variant="admin" />
                <ThemeToggle className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-100/90 hover:bg-zinc-200/90 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-200 shadow-2xs flex items-center justify-center transition-colors cursor-pointer" />
              </div>

              {/* Login Form Container with Suspense boundary for useSearchParams */}
              <div className="my-auto py-2">
                <Suspense
                  fallback={
                    <div className="w-full h-48 flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  }
                >
                  <AdminLoginForm
                    isRecoveryEnabled={isRecoveryEnabled}
                    hasPending2FAChallenge={hasPending2FAChallenge}
                  />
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
