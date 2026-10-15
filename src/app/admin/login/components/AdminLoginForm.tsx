"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loginAdminAction } from "../actions";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function AdminLoginForm() {
  const router = useRouter();
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await loginAdminAction(formData);
      if (!res.success) {
        toast.error(res.error || t.admin.login.authFailed, {
          title: "Autentikasi Gagal",
        });
      } else {
        toast.success(t.admin.login.authSuccess, {
          title: "Autentikasi Berhasil",
        });
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 600);
      }
    });
  };

  return (
    <div className="max-w-md w-full py-8 my-auto">
      {/* Brand Header & Metadata */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl p-2 bg-[#800020] dark:bg-[#6b081e] border border-rose-400/30 dark:border-[#ffb2b6]/30 shadow-lg shadow-[#800020]/25 flex items-center justify-center shrink-0">
            <img
              src="/Horizon-Logo-White.svg"
              alt="Horizon Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-geist text-[11px] text-[#800020] dark:text-[#ffb2b6] tracking-widest uppercase font-bold">
              <Trans>{t.admin.login.enclaveBadge}</Trans>
            </span>
            <span className="font-sans text-[10px] text-zinc-500 dark:text-[#A1A1AA]">
              HORIZON CMS v1.0
            </span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white leading-none mb-2.5">
          <Trans>{t.admin.login.kernelAccess}</Trans>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-[#A1A1AA] leading-relaxed">
          <Trans>{t.admin.login.kernelDesc}</Trans>
        </p>
      </div>

      {/* Authentication Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Identifier Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-geist text-[10px] tracking-wider">
            <label
              htmlFor="email"
              className="font-bold text-[#800020] dark:text-[#ffb2b6] uppercase"
            >
              <Trans>{t.admin.login.emailLabel}</Trans>
            </label>
          </div>
          <div className="flex items-center rounded-lg border border-zinc-200 dark:border-[#27272A] bg-zinc-50 dark:bg-[#131316] overflow-hidden focus-within:border-[#800020] dark:focus-within:border-[#ffb2b6] focus-within:ring-1 focus-within:ring-[#800020] dark:focus-within:ring-[#ffb2b6] transition-all shadow-inner">
            <div className="flex items-center justify-center px-3.5 h-12 bg-zinc-100/80 dark:bg-[#18181c] border-r border-zinc-200 dark:border-[#27272A] text-[#800020] dark:text-[#ffb2b6] shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <input
              key={`email-${t.admin.login.emailPlaceholder}`}
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder={t.admin.login.emailPlaceholder}
              className="w-full h-12 px-3.5 bg-transparent text-zinc-900 dark:text-white text-sm placeholder:text-zinc-400 dark:placeholder:text-[#574142] focus:outline-none font-sans"
            />
          </div>
        </div>

        {/* Secret Key Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-geist text-[10px] tracking-wider">
            <label
              htmlFor="password"
              className="font-bold text-[#800020] dark:text-[#ffb2b6] uppercase"
            >
              <Trans>{t.admin.login.passwordLabel}</Trans>
            </label>
          </div>
          <div className="flex items-center rounded-lg border border-zinc-200 dark:border-[#27272A] bg-zinc-50 dark:bg-[#131316] overflow-hidden focus-within:border-[#800020] dark:focus-within:border-[#ffb2b6] focus-within:ring-1 focus-within:ring-[#800020] dark:focus-within:ring-[#ffb2b6] transition-all shadow-inner">
            <div className="flex items-center justify-center px-3.5 h-12 bg-zinc-100/80 dark:bg-[#18181c] border-r border-zinc-200 dark:border-[#27272A] text-[#800020] dark:text-[#ffb2b6] shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <input
              key={`pwd-${t.admin.login.passwordPlaceholder}`}
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder={t.admin.login.passwordPlaceholder}
              className="w-full h-12 px-3.5 bg-transparent text-zinc-900 dark:text-white text-sm placeholder:text-zinc-400 dark:placeholder:text-[#574142] focus:outline-none font-sans"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="h-12 px-3.5 flex items-center justify-center text-zinc-400 hover:text-zinc-800 dark:text-[#A1A1AA] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Toggle password visibility"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Session Verification Checkbox */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="flex items-center gap-2.5 cursor-pointer select-none group">
            <input
              id="remember"
              name="remember"
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded bg-zinc-100 dark:bg-[#131316] border-zinc-300 dark:border-[#27272A] accent-[#800020] dark:accent-[#6b081e] cursor-pointer"
            />
            <span className="text-xs text-zinc-600 dark:text-[#A1A1AA] group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
              <Trans>{t.admin.login.rememberMe}</Trans>
            </span>
          </label>
        </div>

        {/* Action Button */}
        <div className="flex flex-col items-stretch mt-2">
          <button
            type="submit"
            disabled={isPending}
            className="group relative w-full h-12 bg-gradient-to-r from-[#6b081e] to-[#800020] hover:from-[#800020] hover:to-[#a63745] text-white text-xs font-semibold rounded-lg shadow-lg shadow-[#6b081e]/30 flex items-center justify-center gap-2 border border-rose-400/20 transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
          >
            {isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span><Trans>{t.admin.login.submittingBtn}</Trans></span>
              </>
            ) : (
              <>
                <span className="tracking-wide"><Trans>{t.admin.login.submitBtn}</Trans></span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
