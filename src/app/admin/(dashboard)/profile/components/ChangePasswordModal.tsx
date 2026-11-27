/*  */"use client";

import React, { useState, useTransition, useEffect, useMemo } from "react";
import { Modal, Button, Alert, toast, PasswordInput, Input } from "@/components/ui";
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
          <Input
            id="new-email-input"
            type="email"
            label="Email Login (Identifier)"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError("email");
            }}
            placeholder="admin@portfolio.com"
            error={errors.email}
            leftIcon={<Mail className="w-4 h-4 text-zinc-400" />}
            helperText={
              isEmailChanged
                ? "Email ini akan diubah dan digunakan saat login di /admin/login."
                : "Email ini digunakan sebagai akun login di /admin/login."
            }
          />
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
