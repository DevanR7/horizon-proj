"use client";

import React, { useState, useTransition } from "react";
import { Check, Copy, KeyRound, Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import { confirmMy2FAAction } from "../actions";
import { TwoFactorSetupData } from "../types";

interface UserTwoFactorSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  setupData: TwoFactorSetupData | null;
  onSuccess: () => void;
}

export function UserTwoFactorSetupModal({
  isOpen,
  onClose,
  setupData,
  onSuccess,
}: UserTwoFactorSetupModalProps) {
  const [isPending, startTransition] = useTransition();
  const [currentPassword, setCurrentPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);

  const copySecret = () => {
    if (!setupData?.secret) return;
    navigator.clipboard.writeText(setupData.secret);
    setCopiedSecret(true);
    toast.success("Kunci rahasia berhasil disalin!");
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupData || verificationCode.length !== 6 || !currentPassword.trim()) return;

    startTransition(async () => {
      const res = await confirmMy2FAAction(currentPassword, verificationCode);
      if (!res.success) {
        toast.error(res.error || "Kode autentikasi tidak valid.");
      } else {
        toast.success("Two-Factor Authentication (2FA) berhasil diaktifkan!");
        setCurrentPassword("");
        setVerificationCode("");
        onSuccess();
        onClose();
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="md"
      title="Siapkan Google Authenticator (2FA)"
      description="Pindai QR code ini menggunakan aplikasi Google Authenticator, Authy, atau 1Password."
    >
      {setupData && (
        <div className="flex flex-col items-center gap-4 py-2">
          {/* QR Code Container */}
          <div className="p-3 bg-white rounded-xl border border-zinc-200 shadow-xs flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={setupData.qrCodeUrl}
              alt="2FA QR Code"
              className="w-48 h-48 block"
            />
          </div>

          {/* Manual Secret Key */}
          <div className="w-full flex flex-col gap-1 text-center">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Atau masukkan kunci rahasia secara manual jika tidak dapat memindai:
            </span>
            <div className="flex items-center justify-center gap-2">
              <code className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs font-mono font-bold tracking-wider text-zinc-800 dark:text-zinc-200 select-all border border-zinc-200 dark:border-zinc-700">
                {setupData.secret}
              </code>
              <Tooltip content={copiedSecret ? "Tersalin!" : "Salin Kunci Rahasia"} side="top">
                <button
                  type="button"
                  onClick={copySecret}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors cursor-pointer"
                  aria-label="Salin Kunci Rahasia"
                >
                  {copiedSecret ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </Tooltip>
            </div>
          </div>

          {/* Verification Code Form */}
          <form onSubmit={handleConfirm} className="w-full flex flex-col gap-3 mt-2">
            <PasswordInput
              id="setup-2fa-current-password"
              name="currentPassword"
              required
              label="Kata Sandi Akun Saat Ini"
              placeholder="Masukkan kata sandi Anda..."
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              addonVariant="inline"
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="setup-2fa-otp-code"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 text-center uppercase tracking-wider"
              >
                Masukkan Kode 6-Digit dari Aplikasi:
              </label>
              <input
                id="setup-2fa-otp-code"
                type="text"
                maxLength={6}
                inputMode="numeric"
                pattern="[0-9]*"
                required
                placeholder="000000"
                value={verificationCode}
                onChange={(e) =>
                  setVerificationCode(e.target.value.replace(/\D/g, ""))
                }
                className="w-full text-center tracking-[0.4em] font-mono text-xl font-bold py-2.5 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#800020]/30 dark:focus:ring-[#ffb2b6]/30 focus:border-[#800020] dark:focus:border-[#ffb2b6] transition-all"
              />
            </div>

            <div className="flex justify-end gap-2.5 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isPending}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isPending}
                disabled={verificationCode.length !== 6 || !currentPassword.trim()}
                leftIcon={<KeyRound className="w-4 h-4" />}
              >
                Verifikasi & Aktifkan
              </Button>
            </div>
          </form>
        </div>
      )}
    </Modal>
  );
}

