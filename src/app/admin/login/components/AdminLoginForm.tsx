"use client";

import React, { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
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

export function AdminLoginForm() {
  const router = useRouter();
  const { language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const passwordRef = useRef<HTMLInputElement>(null);

  const isId = language === "id";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await loginAdminAction(formData);
      if (!res.success) {
        const errorMsg = res.error || (isId ? "Autentikasi gagal. Silakan coba lagi." : "Authentication failed. Please try again.");
        setServerError(errorMsg);
        toast.error(errorMsg, {
          title: isId ? "Gagal Masuk" : "Login Failed",
        });
      } else {
        toast.success(isId ? "Autentikasi berhasil. Mengalihkan..." : "Authentication successful. Redirecting...", {
          title: isId ? "Akses Diterima" : "Access Granted",
        });
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 500);
      }
    });
  };

  return (
    <div className="w-full flex flex-col justify-center h-full max-w-md mx-auto lg:mx-0">
      {/* Clean & simple header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-geist">
          {isId ? "Masuk ke Akun" : "Sign In"}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 font-sans">
          {isId
            ? "Masukkan kredensial Anda untuk melanjutkan."
            : "Enter your credentials to continue."}
        </p>
      </div>

      {/* Standard UI Alert Component */}
      {serverError && (
        <Alert
          type="error"
          message={serverError}
          onClose={() => setServerError(null)}
          className="mb-4"
        />
      )}

      {/* Form using Standard Project UI Components */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Standard UI Input: Email */}
        <Input
          id="admin-email"
          name="email"
          type="email"
          required
          autoFocus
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

        {/* Standard UI Input: Password */}
        <div className="flex flex-col gap-1.5">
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

          {/* Forgot Password Link */}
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

        {/* Hidden Session Persistence */}
        <input type="hidden" name="remember" value="on" />

        {/* Standard UI Button Component */}
        <div className="mt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isPending}
            rightIcon={!isPending ? <ArrowRight className="w-4 h-4" /> : undefined}
            className="w-full bg-[#6c35de] hover:bg-[#7b3fe4] dark:bg-[#6c35de] dark:hover:bg-[#7b3fe4] text-white font-semibold transition-all shadow-md shadow-[#6c35de]/25 border-transparent cursor-pointer"
          >
            {isPending
              ? (isId ? "Memproses..." : "Logging in...")
              : (isId ? "Masuk ke Admin" : "Log In")}
          </Button>
        </div>

        {/* Access info helper */}
        <div className="text-center mt-3 pt-1 flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-sans">
          <span>{isId ? "Belum memiliki akses? " : "Need access help? "}</span>
          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="font-medium text-zinc-900 hover:text-violet-600 dark:text-white dark:hover:text-violet-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            {isId ? "Bantuan Akses" : "Access Guide"}
          </button>
        </div>
      </form>

      {/* Modal 1: Forgot Password Guide */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        maxWidth="md"
        title={
          <div className="flex items-center gap-2.5 text-zinc-900 dark:text-white">
            <KeyRound className="w-4 h-4 text-violet-500" />
            <span className="font-semibold text-base">
              {isId ? "Panduan Reset Kata Sandi" : "Password Reset Guide"}
            </span>
          </div>
        }
        description={
          isId
            ? "Instruksi pemulihan kredensial untuk sistem portofolio mandiri."
            : "Credential recovery instructions for self-hosted instances."
        }
      >
        <div className="space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 font-sans">
          <p>
            {isId
              ? "Sistem portofolio ini menggunakan database internal mandiri. Kredensial administrator dapat dipulihkan langsung melalui server database atau terminal proyek:"
              : "This portfolio system uses an internal self-hosted database. Administrator credentials can be reset directly through terminal commands:"}
          </p>

          <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-[#18191f] border border-zinc-200 dark:border-neutral-800 font-mono text-[11px] sm:text-xs">
            <div className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-semibold mb-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>{isId ? "Reset via CLI (Database Seed)" : "Reset via CLI (Seed)"}</span>
            </div>
            <code className="text-zinc-800 dark:text-zinc-200 block py-1">
              npx prisma db seed
            </code>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
              {isId
                ? "Perintah ini akan mereset akun admin ke kredensial bawaan: admin@portfolio.com / admin123"
                : "This resets the admin account to default credentials: admin@portfolio.com / admin123"}
            </p>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {isId
              ? "Setelah berhasil masuk, Anda dapat segera mengganti email dan kata sandi baru melalui menu Profil Admin."
              : "Once logged in, you can update your email and password from the Admin Profile menu."}
          </p>
        </div>
      </Modal>

      {/* Modal 2: Access & Registration Information */}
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
              ? "Panel ini adalah konsol administratif privat untuk pemilik portofolio. Registrasi publik dinonaktifkan demi keamanan integritas konten dan data portofolio."
              : "This panel is a private administrative console for the portfolio owner. Public registration is disabled for data security and integrity."}
          </p>

          <p>
            {isId
              ? "Jika Anda adalah pemilik sistem ini dan belum mengonfigurasi akun, jalankan perintah migrasi basis data di terminal proyek:"
              : "If you own this system and have not initialized an account, run the database migration command:"}
          </p>

          <div className="p-3 rounded-xl bg-zinc-100 dark:bg-[#18191f] border border-zinc-200 dark:border-neutral-800 font-mono text-[11px]">
            <code className="text-zinc-800 dark:text-zinc-200">npx prisma migrate dev</code>
          </div>
        </div>
      </Modal>
    </div>
  );
}
