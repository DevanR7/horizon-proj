"use client";

import React, { useState, useRef, useTransition, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAdminAction } from "../actions";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Terminal,
  HelpCircle,
  KeyRound,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { useLanguage } from "@/context/LanguageContext";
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

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileWidgetRef>(null);

  const isId = language === "id";

  // Focus email field gracefully on mount without browser autofocus contention
  useEffect(() => {
    const timer = setTimeout(() => {
      emailRef.current?.focus();
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  // Periksa parameter error dari Google OAuth callback
  useEffect(() => {
    const errorParam = searchParams.get("error");
    const emailParam = searchParams.get("email");

    if (errorParam) {
      if (errorParam === "unauthorized_google") {
        setServerError(
          isId
            ? `Akses ditolak: Akun Google (${emailParam || "ini"}) bukan pemilik portofolio.`
            : `Access denied: Google account (${emailParam || "this"}) is not registered as the portfolio owner.`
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
    window.location.href = "/api/auth/google";
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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

        // Reset widget Turnstile agar token baru bisa dibuat untuk percobaan berikutnya
        turnstileRef.current?.reset();
      } else {
        toast.success(
          isId ? "Autentikasi berhasil. Mengalihkan..." : "Authentication successful. Redirecting...",
          {
            title: isId ? "Akses Diterima" : "Access Granted",
          }
        );
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 500);
      }
    });
  };

  return (
    <div className="w-full flex flex-col justify-center h-full max-w-md mx-auto lg:mx-0">
      {/* Clean & simple header without badges */}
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

      {/* Alert Error Component */}
      {serverError && (
        <Alert
          type="error"
          message={serverError}
          onClose={() => setServerError(null)}
          className="mb-4 text-xs"
        />
      )}

      {/* Form Login Email & Password */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 mt-1">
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
            placeholder={isId ? "Masukkan kata sandi" : "Enter password"}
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

          {/* Lupa Kata Sandi */}
          <div className="flex justify-end pt-0.5">
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-xs text-zinc-500 hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-300 transition-colors cursor-pointer"
            >
              {isId ? "Lupa kata sandi?" : "Forgot password?"}
            </button>
          </div>
        </div>

        {/* Widget CAPTCHA Cloudflare Turnstile */}
        <div className="pt-1">
          <TurnstileWidget ref={turnstileRef} />
        </div>

        {/* Hidden Session Persistence */}
        <input type="hidden" name="remember" value="on" />

        {/* Action Buttons: Sign In (Primary) & Google (Icon-Only Split) */}
        <div className="flex items-center gap-2.5 mt-2">
          {/* Tombol Sign In */}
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

          {/* Tombol Masuk Google (Icon-Only) */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isPending}
            title={isId ? "Masuk dengan Google" : "Sign in with Google"}
            aria-label={isId ? "Masuk dengan Google" : "Sign in with Google"}
            className="w-11 h-11 shrink-0 rounded-xl border border-zinc-200/90 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] hover:bg-zinc-50 dark:hover:bg-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 text-zinc-800 dark:text-zinc-100 flex items-center justify-center transition-all duration-200 shadow-2xs hover:shadow cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none active:scale-[0.96]"
          >
            {isGoogleLoading ? (
              <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <GoogleIcon className="w-5 h-5 shrink-0" />
            )}
          </button>
        </div>

        {/* Bantuan Akses */}
        <div className="text-center mt-2 flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-sans">
          <span>{isId ? "Perlu panduan akses? " : "Need access guide? "}</span>
          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="font-medium text-zinc-900 hover:text-violet-600 dark:text-white dark:hover:text-violet-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            {isId ? "Bantuan Akses" : "Access Guide"}
          </button>
        </div>
      </form>

      {/* Modal 1: Panduan Reset Kata Sandi */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        maxWidth="md"
        title={
          <div className="flex items-center gap-2.5 text-zinc-900 dark:text-white">
            <KeyRound className="w-4 h-4 text-violet-500" />
            <span className="font-semibold text-base">
              {isId ? "Pemulihan Kredensial Admin" : "Credential Recovery"}
            </span>
          </div>
        }
        description={
          isId
            ? "Instruksi pemulihan kredensial mandiri untuk pemilik portofolio."
            : "Self-hosted credential recovery instructions for portfolio owner."
        }
      >
        <div className="space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 font-sans">
          <p>
            {isId
              ? "Jika Anda kehilangan akses password atau ingin masuk cepat, Anda dapat menggunakan opsi berikut:"
              : "If you lost password access or want quick sign-in, you can use the following options:"}
          </p>

          <div className="p-3.5 rounded-xl bg-violet-500/5 border border-violet-500/20 text-xs">
            <p className="font-medium text-violet-700 dark:text-violet-300 mb-1">
              {isId ? "1. Masuk Menggunakan Google" : "1. Sign in using Google"}
            </p>
            <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
              {isId
                ? "Gunakan tombol 'Masuk dengan Google' jika email Google Anda sama dengan email admin yang terdaftar di basis data."
                : "Use 'Continue with Google' if your Google email matches the registered admin email in the database."}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-[#18191f] border border-zinc-200 dark:border-neutral-800 font-mono text-[11px] sm:text-xs">
            <div className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-semibold mb-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>{isId ? "2. Reset Password via Terminal" : "2. Reset Password via Terminal"}</span>
            </div>
            <code className="text-zinc-800 dark:text-zinc-200 block py-1">
              npm run reset-admin &quot;email@anda.com&quot; &quot;passwordBaru123&quot;
            </code>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
              {isId
                ? "Skrip ini akan langsung memperbarui email dan kata sandi admin di basis data PostgreSQL Anda."
                : "This script will immediately update admin credentials in your PostgreSQL database."}
            </p>
          </div>
        </div>
      </Modal>

      {/* Modal 2: Informasi Akses Administrator */}
      <Modal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        maxWidth="md"
        title={
          <div className="flex items-center gap-2.5 text-zinc-900 dark:text-white">
            <HelpCircle className="w-4 h-4 text-violet-500" />
            <span className="font-semibold text-base">
              {isId ? "Informasi Akses Administrator" : "Administrator Access Information"}
            </span>
          </div>
        }
        description={
          isId
            ? "Mengenai kepemilikan dan hak akses panel CMS."
            : "Regarding ownership and CMS panel access."
        }
      >
        <div className="space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 font-sans">
          <p>
            {isId
              ? "Panel ini adalah konsol administratif privat untuk pemilik portofolio. Tidak ada formulir pendaftaran terbuka untuk umum."
              : "This panel is a private administrative console for the portfolio owner. Public registration is closed."}
          </p>

          <p>
            {isId
              ? "Login dilindungi oleh enkripsi kata sandi bcrypt, token CAPTCHA Cloudflare Turnstile, serta validasi email Google OAuth secara ketat."
              : "Authentication is secured by bcrypt password encryption, Cloudflare Turnstile CAPTCHA tokens, and strict Google OAuth email validation."}
          </p>
        </div>
      </Modal>
    </div>
  );
}
