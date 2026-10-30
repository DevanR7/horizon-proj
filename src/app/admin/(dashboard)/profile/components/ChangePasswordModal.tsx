/*  */"use client";

import React, { useState, useTransition, useEffect, useMemo } from "react";
import { Modal, Button, Alert, toast, PasswordInput } from "@/components/ui";
import { Lock, KeyRound, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { updateAdminCredentialsAction } from "../actions";
import { AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEmail?: string | null;
}

interface ChangePasswordFormValues {
  email: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
  currentEmail,
}: ChangePasswordModalProps) {
  const [email, setEmail] = useState(currentEmail || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (currentEmail) {
      setEmail(currentEmail);
    }
  }, [currentEmail, isOpen]);

  const isEmailChanged =
    email.trim() !== "" && email.trim().toLowerCase() !== (currentEmail || "").toLowerCase();
  const hasPasswordInput = newPassword.length > 0 || confirmPassword.length > 0;
  const isMinLength = newPassword.length >= 8;
  const isMatching = newPassword !== "" && newPassword === confirmPassword;

  const passwordValidationSchema = useMemo<FormValidationSchema<ChangePasswordFormValues>>(
    () => ({
      email: {
        label: "Email Login",
        dependsOn: () => isEmailChanged,
        type: "email",
        required: "Format email login baru wajib valid.",
        elementId: "new-email-input",
      },
      newPassword: {
        label: "Password Baru",
        dependsOn: () => hasPasswordInput,
        required: "Password baru wajib diisi jika ingin mengubah password.",
        minLength: [8, "Password baru harus memiliki minimal 8 karakter."],
        elementId: "new-password-input",
      },
      confirmPassword: {
        label: "Konfirmasi Password Baru",
        dependsOn: () => hasPasswordInput,
        required: "Konfirmasi password baru wajib diisi.",
        custom: (val, all) => (val !== all.newPassword ? "Konfirmasi password baru tidak cocok." : null),
        elementId: "confirm-password-input",
      },
      currentPassword: {
        label: "Password Saat Ini",
        required: "Password saat ini wajib diisi untuk verifikasi keamanan akun.",
        elementId: "current-password-input",
      },
    }),
    [isEmailChanged, hasPasswordInput]
  );

  const { errors, errorList, validate, clearError, clearAllErrors, setFieldError } =
    useAdminFormValidation<ChangePasswordFormValues>(passwordValidationSchema, {
      alertTitle: "Validasi Kredensial Gagal",
    });

  const handleResetForm = () => {
    setEmail(currentEmail || "");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    clearAllErrors();
  };

  const handleClose = () => {
    if (!isPending) {
      handleResetForm();
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isEmailChanged && !hasPasswordInput) {
      setFieldError("email", "Masukkan email baru atau password baru untuk memperbarui kredensial.", "Perubahan Kredensial");
      toast.error("Masukkan email baru atau password baru untuk memperbarui kredensial.", {
        title: "Tidak Ada Perubahan",
      });
      return;
    }

    const isValid = validate({
      email,
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!isValid) return;

    const formData = new FormData();
    formData.set("currentPassword", currentPassword);
    if (isEmailChanged) {
      formData.set("newEmail", email.trim().toLowerCase());
    }
    if (hasPasswordInput) {
      formData.set("newPassword", newPassword);
      formData.set("confirmPassword", confirmPassword);
    }

    startTransition(async () => {
      const res = await updateAdminCredentialsAction(formData);
      if (!res.success) {
        toast.error(res.error || "Gagal memperbarui kredensial.", {
          title: "Gagal Memperbarui",
        });
      } else {
        const message =
          res.emailUpdated && res.passwordUpdated
            ? "Email login dan password administrator berhasil diperbarui."
            : res.emailUpdated
            ? "Email login administrator berhasil diperbarui."
            : "Password administrator berhasil diperbarui.";

        toast.success(message, {
          title: "Kredensial Diperbarui",
        });
        handleResetForm();
        onClose();
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="md"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm sm:text-base font-bold font-geist text-zinc-900 dark:text-white">
              Perbarui Kredensial Login
            </span>
            <p className="text-[11px] font-normal text-zinc-500 dark:text-[#a1a1aa] mt-0.5">
              Kelola Email Identifier & Secret Key Administrator
            </p>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 font-sans">
        {/* Security Notice */}
        <Alert type="warning">
          Kredensial ini digunakan untuk autentikasi master dashboard admin. Anda dapat mengganti email login, password, atau keduanya sekaligus.
        </Alert>

        {/* Modular Alert Banner for Incomplete Credentials */}
        <AdminFormAlert
          errors={errorList}
          onDismiss={clearAllErrors}
          compact
          title="Kredensial Belum Lengkap"
          description="Silakan perbaiki data kredensial berikut sebelum menyimpan:"
        />

        {/* 1. Login Email (Identifier) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="new-email-input" className="text-[11px] font-bold font-geist text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Email Login (Identifier)
            </label>
            {isEmailChanged && (
              <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                Email akan diubah
              </span>
            )}
          </div>
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-zinc-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="new-email-input"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
              placeholder="admin@portfolio.com"
              className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-zinc-50 dark:bg-[#18181b] text-zinc-900 dark:text-white text-xs placeholder:text-zinc-400 focus:outline-none transition-all ${
                errors.email
                  ? "border-rose-500 ring-1 ring-rose-500/40"
                  : "border-zinc-200 dark:border-[#27272a] focus:border-[#800020] dark:focus:border-[#ffb2b6] focus:ring-1 focus:ring-[#800020] dark:focus:ring-[#ffb2b6]"
              }`}
            />
          </div>
          {errors.email ? (
            <p className="text-[11px] text-rose-500 font-medium font-sans flex items-center gap-1">
              <span>•</span> {errors.email}
            </p>
          ) : (
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
              Email ini digunakan sebagai akun login di <code className="font-mono text-[#800020] dark:text-[#ffb2b6]">/admin/login</code>.
            </span>
          )}
        </div>

        <div className="h-px bg-zinc-200/70 dark:bg-[#27272a] my-1" />

        {/* 2. New Password (Optional if only changing email) */}
        <PasswordInput
          id="new-password-input"
          label="Password Baru (Opsional)"
          placeholder="Minimal 8 karakter..."
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            clearError("newPassword");
          }}
          error={errors.newPassword}
          leftIcon={<KeyRound className="w-4 h-4" />}
          addonVariant="inline"
          showStrengthMeter={true}
          showRequirements={true}
          helperText="Kosongkan jika hanya ingin memperbarui email login."
        />

        {/* 3. Confirm New Password */}
        {hasPasswordInput && (
          <div className="flex flex-col gap-1.5 animate-in fade-in-50 duration-150">
            <PasswordInput
              id="confirm-password-input"
              label="Konfirmasi Password Baru"
              placeholder="Ulangi password baru..."
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError("confirmPassword");
              }}
              error={errors.confirmPassword}
              leftIcon={<Lock className="w-4 h-4" />}
              addonVariant="inline"
              showStrengthMeter={false}
              showRequirements={false}
            />

            {/* Matching Indicator */}
            {confirmPassword.length > 0 && (
              <div className="flex items-center gap-1.5 text-[11px] px-1 mt-0.5">
                {isMatching ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Konfirmasi password sesuai
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span className="text-rose-500 font-medium">
                      Konfirmasi password belum cocok
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <div className="h-px bg-zinc-200/70 dark:bg-[#27272a] my-1" />

        {/* 4. Current Password Field (Wajib untuk otorisasi) */}
        <PasswordInput
          id="current-password-input"
          required
          label="Password Saat Ini (Wajib)"
          placeholder="Masukkan password saat ini..."
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            clearError("currentPassword");
          }}
          error={errors.currentPassword}
          leftIcon={<Lock className="w-4 h-4" />}
          addonVariant="inline"
          showStrengthMeter={false}
          showRequirements={false}
          helperText="Konfirmasi otorisasi pemilik akun sebelum menyimpan perubahan."
        />

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200/80 dark:border-[#27272a]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={isPending}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isPending}
            isLoading={isPending}
            className="bg-[#800020] hover:bg-[#6b081e] text-white"
          >
            Simpan Kredensial Baru
          </Button>
        </div>
      </form>
    </Modal>
  );
}
