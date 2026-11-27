"use client";

import React, { useState, useRef, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { executeEmergencyRecoveryAction } from "./actions";
import {
  KeyRound,
  Lock,
  Mail,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { toast } from "@/components/ui/Toast";
import { useLanguage } from "@/context/LanguageContext";
import { TurnstileWidget, TurnstileWidgetRef } from "../login/components/TurnstileWidget";

export function RecoveryClient() {
  const router = useRouter();
  const { language } = useLanguage();
  const isId = language === "id";

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState("");
  const turnstileRef = useRef<TurnstileWidgetRef>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    const formData = new FormData(e.currentTarget);
    formData.set("recoveryKey", recoveryKey);

    startTransition(async () => {
      const res = await executeEmergencyRecoveryAction(formData);
      if (!res.success) {
        setErrorMsg(res.error || (isId ? "Gagal memproses pemulihan." : "Recovery failed."));
        toast.error(res.error || (isId ? "Gagal memproses pemulihan." : "Recovery failed."));
        turnstileRef.current?.reset();
      } else {
        setIsSuccess(true);
        toast.success(
          isId
            ? "Kata sandi berhasil diperbarui. Mengalihkan ke halaman login..."
            : "Password updated successfully. Redirecting to login..."
        );
        setTimeout(() => {
          router.push("/admin/login");
        }, 1800);
      }
    });
  };

  return (
    <div className="w-full flex flex-col justify-center h-full max-w-md mx-auto lg:mx-0 font-sans">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-geist">
          {isId ? "Pemulihan Akun Admin" : "Admin Account Recovery"}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
          {isId
            ? "Masukkan email, Recovery Key dari file .env, dan kata sandi baru Anda."
            : "Enter your email, Recovery Key from your .env file, and new password."}
        </p>
      </div>

      {errorMsg && (
        <Alert
          type="error"
          message={errorMsg}
          onClose={() => setErrorMsg(null)}
          className="mb-4 text-xs"
        />
      )}

      {isSuccess ? (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center flex flex-col items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            {isId ? "Kata Sandi Berhasil Diperbarui" : "Password Updated"}
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {isId
              ? "Seluruh sesi login sebelumnya telah dicabut. Anda akan dialihkan ke halaman login..."
              : "All previous active sessions have been revoked. Redirecting to login..."}
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => router.push("/admin/login")}
            className="mt-2 bg-[#991b1b] hover:bg-[#800020] dark:bg-[#be123c] dark:hover:bg-[#9f1239] text-white"
          >
            {isId ? "Masuk Sekarang" : "Sign In Now"}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {/* Email Administrator */}
          <Input
            id="recovery-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            label={isId ? "Email Akun Administrator" : "Admin Email Address"}
            placeholder="admin@portfolio.com"
            leftIcon={<Mail className="w-4 h-4" />}
            addonVariant="inline"
            wrapperClassName="bg-white/80 dark:bg-[#0e0e11]/80 border-zinc-200/90 dark:border-white/10 shadow-2xs dark:shadow-none"
          />

          {/* Master Recovery Key */}
          <Input
            id="recovery-key"
            name="recoveryKey"
            type="text"
            required
            value={recoveryKey}
            onChange={(e) => setRecoveryKey(e.target.value.toUpperCase())}
            label={isId ? "Recovery Key (dari .env)" : "Recovery Key (from .env)"}
            placeholder="HZREC-XXXX-XXXX-XXXX-XXXX"
            leftIcon={<KeyRound className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
            addonVariant="inline"
            wrapperClassName="bg-white/80 dark:bg-[#0e0e11]/80 border-zinc-200/90 dark:border-white/10 shadow-2xs dark:shadow-none font-mono"
          />

          {/* Opsi Reset 2FA */}
          <label className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/10 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              name="reset2FA"
              className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 cursor-pointer"
            />
            <span>
              {isId
                ? "Reset autentikasi 2FA (Centang jika Anda kehilangan ponsel/Authenticator)"
                : "Reset 2FA authentication (Check if you lost your phone/Authenticator)"}
            </span>
          </label>

          {/* Kata Sandi Baru */}
          <Input
            id="new-password"
            name="newPassword"
            type={showPassword ? "text" : "password"}
            required
            label={isId ? "Kata Sandi Baru" : "New Password"}
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
            addonVariant="inline"
            wrapperClassName="bg-white/80 dark:bg-[#0e0e11]/80 border-zinc-200/90 dark:border-white/10 shadow-2xs dark:shadow-none"
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />

          {/* Konfirmasi Kata Sandi Baru */}
          <Input
            id="confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            label={isId ? "Konfirmasi Kata Sandi Baru" : "Confirm New Password"}
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
            addonVariant="inline"
            wrapperClassName="bg-white/80 dark:bg-[#0e0e11]/80 border-zinc-200/90 dark:border-white/10 shadow-2xs dark:shadow-none"
          />

          {/* Widget CAPTCHA Cloudflare Turnstile */}
          <div className="pt-0.5">
            <TurnstileWidget ref={turnstileRef} />
          </div>

          {/* Action Button: Perbarui Kata Sandi */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isPending}
            rightIcon={!isPending ? <ArrowRight className="w-4 h-4" /> : undefined}
            className="w-full mt-1 bg-[#991b1b] hover:bg-[#800020] dark:bg-[#be123c] dark:hover:bg-[#9f1239] text-white font-semibold transition-all shadow-md shadow-rose-900/25 border-transparent cursor-pointer justify-center h-11"
          >
            {isPending
              ? isId
                ? "Memperbarui..."
                : "Updating..."
              : isId
              ? "Perbarui Kata Sandi"
              : "Update Password"}
          </Button>

          {/* Link Kembali ke Login */}
          <div className="flex justify-center mt-1">
            <Link
              href="/admin/login"
              className="text-xs text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 flex items-center gap-1.5 transition-colors py-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isId ? "Kembali ke Halaman Login" : "Back to Sign In"}</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
