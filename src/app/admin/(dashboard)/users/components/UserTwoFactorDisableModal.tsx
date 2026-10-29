"use client";

import React, { useState, useTransition } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { disableMy2FAAction } from "../actions";

interface UserTwoFactorDisableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function UserTwoFactorDisableModal({
  isOpen,
  onClose,
  onSuccess,
}: UserTwoFactorDisableModalProps) {
  const [isPending, startTransition] = useTransition();
  const [password, setPassword] = useState("");

  const handleDisable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast.error("Kata sandi wajib diisi.");
      return;
    }

    startTransition(async () => {
      const res = await disableMy2FAAction(password);
      if (!res.success) {
        toast.error(res.error || "Kata sandi yang Anda masukkan salah.");
      } else {
        toast.success("Proteksi 2FA berhasil dinonaktifkan.");
        setPassword("");
        onSuccess();
        onClose();
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="sm"
      title={
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>Nonaktifkan 2FA</span>
        </div>
      }
      description="Masukkan kata sandi akun Anda untuk mengonfirmasi penonaktifan proteksi Two-Factor Authentication."
    >
      <form onSubmit={handleDisable} className="flex flex-col gap-3.5 mt-2">
        <Input
          id="disable-2fa-pass"
          name="password"
          type="password"
          required
          label="Kata Sandi Akun"
          placeholder="Masukkan kata sandi akun Anda"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="w-4 h-4" />}
          addonVariant="inline"
        />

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
            variant="danger"
            size="sm"
            isLoading={isPending}
            disabled={!password}
          >
            Konfirmasi Nonaktifkan
          </Button>
        </div>
      </form>
    </Modal>
  );
}

