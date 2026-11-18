"use client";

import React, { useState, useRef, useTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAdminAction, verify2FALoginAction } from "../actions";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Tooltip } from "@/components/ui/Tooltip";
import { useLanguage } from "@/context/LanguageContext";
import { maskEmail, getSafeRedirectUrl } from "@/lib/utils";
import { TurnstileWidget, TurnstileWidgetRef } from "./TurnstileWidget";

function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.27 21.36 7.34 24 12 24z"
        fill="#34A853"
      />
      <path
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.97 0 12s.46 3.83 1.26 5.42l4.02-3.15z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.27 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
        fill="#EA4335"
      />
    </svg>
  );
}

export interface AdminLoginFormProps {
  isRecoveryEnabled?: boolean;
}

export function AdminLoginForm({ isRecoveryEnabled }: AdminLoginFormProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // 2FA Flow State
  const [is2FAStep, setIs2FAStep] = useState(false);
  const [twoFactorChallenge, setTwoFactorChallenge] = useState<{
    challengeToken: string;
    email: string;
  } | null>(null);
  const [otpCode, setOtpCode] = useState("");

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileWidgetRef>(null);

  const isId = language === "id";
  const isRecoveryLinkEnabled =
    typeof isRecoveryEnabled === "boolean"
      ? isRecoveryEnabled
      : process.env.NEXT_PUBLIC_ADMIN_RECOVERY_ENABLED === "true" ||
        process.env.NEXT_PUBLIC_ENABLE_ADMIN_RECOVERY === "true";

  // Focus email field gracefully on mount
  useEffect(() => {
    if (!is2FAStep) {
      const timer = setTimeout(() => {
        emailRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [is2FAStep]);

  // Periksa parameter error atau tantangan 2FA dari Google OAuth callback
  useEffect(() => {
    const stepParam = searchParams.get("step");
    const challengeParam = searchParams.get("challengeToken");
    const emailParam = searchParams.get("email");

    if (stepParam === "2fa" && challengeParam) {
      setIs2FAStep(true);
      setTwoFactorChallenge({
        challengeToken: challengeParam,
        email: emailParam || "",
      });
      setTimeout(() => {
        otpRef.current?.focus();
      }, 150);
      return;
    }

    const errorParam = searchParams.get("error");

    if (errorParam) {
      if (errorParam === "unauthorized_google") {
        const masked = emailParam ? maskEmail(emailParam) : null;
        setServerError(
          isId
            ? `Akses ditolak: Akun Google (${masked || "ini"}) tidak terdaftar sebagai pengelola.`
            : `Access denied: Google account (${masked || "this"}) is not registered as an administrator.`
        );
      } else if (errorParam === "google_unconfigured") {
        setServerError(
          isId
            ? "Google OAuth belum dikonfigurasi. Harap isi GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET pada file .env."
            : "Google OAuth is not configured. Please fill in GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in .env."
        );
      } else if (errorParam === "google_cancelled") {
        setServerError(
          isId
            ? "Otorisasi akun Google dibatalkan."
            : "Google authentication was cancelled."
        );
      } else if (errorParam === "csrf_detected") {
        setServerError(
          isId
            ? "Sesi otorisasi Google kedaluwarsa demi keamanan. Silakan coba kembali."
            : "Google authorization session expired. Please try again."
        );
      } else if (errorParam === "google_auth_failed") {
        setServerError(
          isId
            ? "Terjadi kendala saat menghubungkan ke akun Google. Silakan coba kembali."
            : "Failed to connect to Google account. Please try again."
        );
      }
    }
  }, [searchParams, isId]);

  const handleGoogleLogin = () => {
    setIsGoogleLoading(true);
    setServerError(null);
    const redirectParam = searchParams.get("redirect");
    const googleLoginUrl = redirectParam
      ? `/api/auth/google?redirect=${encodeURIComponent(redirectParam)}`
      : "/api/auth/google";
    window.location.href = googleLoginUrl;
  };

  const getTargetRedirect = () => {
    return getSafeRedirectUrl(searchParams.get("redirect"), "/admin");
  };

  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await loginAdminAction(formData);
      if (!res.success) {
        const errorMsg =
          res.error ||
          (isId ? "Autentikasi gagal. Silakan coba lagi." : "Authentication failed. Please try again.");
        setServerError(errorMsg);
        toast.error(errorMsg, {
          title: isId ? "Gagal Masuk" : "Login Failed",
        });

        turnstileRef.current?.reset();
      } else if (res.require2FA && res.challengeToken) {
        // Alihkan ke langkah 2FA
        setIs2FAStep(true);
        setTwoFactorChallenge({
          challengeToken: res.challengeToken,
          email: res.email || "",
        });
        setTimeout(() => {
          otpRef.current?.focus();
        }, 150);
      } else {
        toast.success(
          isId ? "Autentikasi berhasil. Mengalihkan..." : "Authentication successful. Redirecting...",
          {
            title: isId ? "Akses Diterima" : "Access Granted",
          }
        );
        setTimeout(() => {
          router.push(getTargetRedirect());
          router.refresh();
        }, 500);
      }
    });
  };

  const handle2FASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorChallenge || !otpCode) return;
    setServerError(null);

    startTransition(async () => {
      const res = await verify2FALoginAction(twoFactorChallenge.challengeToken, otpCode);
      if (!res.success) {
        const errorMsg = res.error || (isId ? "Kode 2FA tidak valid." : "Invalid 2FA code.");
        setServerError(errorMsg);
        toast.error(errorMsg, {
          title: isId ? "Verifikasi 2FA Gagal" : "2FA Verification Failed",
        });
      } else {
        toast.success(
          isId ? "Verifikasi 2FA berhasil. Mengalihkan..." : "2FA verification succeeded. Redirecting...",
          {
            title: isId ? "Akses Diterima" : "Access Granted",
          }
        );
        setTimeout(() => {
          router.push(getTargetRedirect());
          router.refresh();
        }, 400);
      }
    });
  };

  return (
    <div className="w-full flex flex-col justify-center h-full max-w-md mx-auto lg:mx-0">
      {/* Alert Error Component */}
      {serverError && (
        <Alert
          type="error"
          message={serverError}
          onClose={() => setServerError(null)}
          className="mb-4 text-xs"
        />
      )}

      {/* TAMPILAN 1: Form Verifikasi 2FA (Jika diaktifkan) */}
      {is2FAStep ? (
        <div className="flex flex-col gap-4 animate-in fade-in duration-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 border border-violet-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-geist">
                {isId ? "Verifikasi Dua Langkah (2FA)" : "Two-Step Verification"}
              </h1>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 font-sans">
                {isId
                  ? "Masukkan kode 6 digit dari aplikasi Authenticator Anda"
                  : `Enter the 6-digit code from your Authenticator app`}
              </p>
            </div>
          </div>

          <form onSubmit={handle2FASubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-otp-code"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {isId ? "Kode Autentikasi 6-Digit" : "6-Digit Security Code"}
              </label>
              <input
                ref={otpRef}
                id="admin-otp-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                autoComplete="one-time-code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full text-center tracking-[0.4em] font-mono text-2xl font-bold py-3 px-4 rounded-xl border border-zinc-300 dark:border-white/10 bg-white/80 dark:bg-[#0e0e11]/80 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all shadow-2xs"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isPending}
              disabled={otpCode.length < 6}
              className="w-full bg-[#6c35de] hover:bg-[#7b3fe4] dark:bg-[#6c35de] dark:hover:bg-[#7b3fe4] text-white font-semibold transition-all shadow-md shadow-[#6c35de]/25 border-transparent cursor-pointer justify-center h-11"
            >
              {isPending
                ? isId
                  ? "Memverifikasi..."
                  : "Verifying..."
                : isId
                ? "Konfirmasi & Masuk"
                : "Verify & Enter"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setIs2FAStep(false);
                setTwoFactorChallenge(null);
                setOtpCode("");
              }}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white flex items-center justify-center gap-1.5 py-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isId ? "Kembali ke Login Password" : "Back to Password Login"}</span>
            </button>
          </form>
        </div>
      ) : (
        /* TAMPILAN 2: Form Login Standar (Email + Password) */
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-geist">
              {isId ? "Masuk ke Konsol" : "Sign In"}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 font-sans">
              {isId
                ? "Masukkan kredensial Anda untuk melanjutkan."
                : "Enter your credentials to continue."}
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3.5 mt-1">
            {/* Input Email */}
            <Input
              ref={emailRef}
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              label={isId ? "Email Akun" : "Email Address"}
              placeholder="admin@portfolio.com"
              leftIcon={<Mail className="w-4 h-4" />}
              addonVariant="inline"
              wrapperClassName="bg-white/80 dark:bg-[#0e0e11]/80 border-zinc-200/90 dark:border-white/10 shadow-2xs dark:shadow-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  passwordRef.current?.focus();
                }
              }}
            />

            {/* Input Password */}
            <div className="flex flex-col gap-1">
              <Input
                ref={passwordRef}
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                label={isId ? "Kata Sandi" : "Password"}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                addonVariant="inline"
                wrapperClassName="bg-white/80 dark:bg-[#0e0e11]/80 border-zinc-200/90 dark:border-white/10 shadow-2xs dark:shadow-none"
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
                    aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                }
              />
              {isRecoveryLinkEnabled && (
                <div className="flex justify-end pt-0.5">
                  <Link
                    href="/admin/recovery"
                    className="text-[11px] text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 font-medium transition-colors"
                  >
                    {isId ? "Lupa kata sandi / Pemulihan?" : "Forgot password / Recovery?"}
                  </Link>
                </div>
              )}
            </div>

            {/* Widget CAPTCHA Cloudflare Turnstile */}
            <div className="pt-1">
              <TurnstileWidget ref={turnstileRef} />
            </div>

            {/* Hidden Session Persistence */}
            <input type="hidden" name="remember" value="on" />

            {/* Action Buttons: Sign In (Primary) & Google (Icon-Only Split) */}
            <div className="flex items-center gap-2.5 mt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isPending}
                rightIcon={!isPending ? <ArrowRight className="w-4 h-4" /> : undefined}
                className="flex-1 bg-[#6c35de] hover:bg-[#7b3fe4] dark:bg-[#6c35de] dark:hover:bg-[#7b3fe4] text-white font-semibold transition-all shadow-md shadow-[#6c35de]/25 border-transparent cursor-pointer justify-center h-11"
              >
                {isPending
                  ? isId
                    ? "Memverifikasi..."
                    : "Verifying..."
                  : "Sign In"}
              </Button>

              <Tooltip content={isId ? "Masuk dengan Google" : "Sign in with Google"} side="top">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isGoogleLoading || isPending}
                  aria-label={isId ? "Masuk dengan Google" : "Sign in with Google"}
                  className="w-11 h-11 shrink-0 rounded-xl border border-zinc-200/90 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] hover:bg-zinc-50 dark:hover:bg-white/[0.08] hover:border-zinc-300 dark:border-white/20 text-zinc-800 dark:text-zinc-100 flex items-center justify-center transition-all duration-200 shadow-2xs hover:shadow cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none active:scale-[0.96]"
                >
                  {isGoogleLoading ? (
                    <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <GoogleIcon className="w-5 h-5 shrink-0" />
                  )}
                </button>
              </Tooltip>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
