"use client";

import React, { useState, useTransition, useMemo, useEffect } from "react";
import { User, Mail, Lock, Info, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { updateAdminUserAction } from "../actions";
import { UserItem } from "../types";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";

interface UserEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserItem | null;
  currentUserId: number;
  onSuccess: (updatedUser: UserItem) => void;
}

interface UserEditFormValues {
  name: string;
  email: string;
  password?: string;
  currentPassword: string;
}

export function UserEditModal({
  isOpen,
  onClose,
  user,
  currentUserId,
  onSuccess,
}: UserEditModalProps) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  const isSelf = user?.id === currentUserId;

  // Sinkronisasi data saat user dipilih
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPassword("");
      setCurrentPassword("");
    }
  }, [user, isOpen]);

  const userEditSchema = useMemo<FormValidationSchema<UserEditFormValues>>(
    () => ({
      name: {
        label: "Nama Lengkap",
        maxLength: [60, "Nama lengkap maksimal 60 karakter."],
        elementId: "edit-user-name",
      },
      email: {
        label: "Alamat Email",
        type: "email",
        required: "Alamat email pengelola wajib diisi.",
        elementId: "edit-user-email",
      },
      password: {
        label: "Kata Sandi Baru",
        dependsOn: () => Boolean(password.trim()),
        minLength: [8, "Kata sandi baru minimal harus 8 karakter."],
        elementId: "edit-user-password",
      },
      currentPassword: {
        label: "Kata Sandi Anda Saat Ini",
        required: "Kata sandi Anda saat ini wajib diisi untuk verifikasi keamanan.",
        elementId: "edit-user-current-password",
      },
    }),
    [password]
  );

  const { errors, validate, clearError, clearAllErrors, setFieldError } =
    useAdminFormValidation<UserEditFormValues>(userEditSchema, {
      alertTitle: "Perubahan Belum Lengkap",
      showToastOnInvalid: true,
      scrollToFirstError: true,
    });

  const handleClose = () => {
    if (!isPending) {
      setPassword("");
      setCurrentPassword("");
      clearAllErrors();
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const isValid = validate({
      name,
      email,
      password,
      currentPassword,
    });
    if (!isValid) return;

    const formData = new FormData();
    formData.append("id", String(user.id));
    formData.append("name", name);
    formData.append("email", email);
    formData.append("currentPassword", currentPassword);
    if (password.trim()) {
      formData.append("password", password.trim());
    }

    startTransition(async () => {
      const res = await updateAdminUserAction(formData);
      if (!res.success) {
        const errorMsg = res.error || "Gagal memperbarui akun pengelola.";
        if (errorMsg.toLowerCase().includes("email")) {
          setFieldError("email", errorMsg, "Alamat Email");
        } else if (errorMsg.toLowerCase().includes("verifikasi")) {
          setFieldError("currentPassword", errorMsg, "Kata Sandi Anda Saat Ini");
        } else if (
          errorMsg.toLowerCase().includes("sandi") ||
          errorMsg.toLowerCase().includes("password")
        ) {
          setFieldError("password", errorMsg, "Kata Sandi Baru");
        }
        toast.error(errorMsg);
      } else {
        toast.success(
          isSelf
            ? "Akun Anda berhasil diperbarui!"
            : `Akun ${email} berhasil diperbarui!`
        );
        clearAllErrors();
        setPassword("");
        setCurrentPassword("");
        if (res.user) {
          onSuccess(res.user as UserItem);
        }
        onClose();
      }
    });
  };

  if (!user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="md"
      title={
        <div className="flex items-center gap-2">
          <span>{isSelf ? "Edit Akun Anda" : "Edit Akun Pengelola"}</span>
          {isSelf && (
            <span className="text-[10px] font-medium text-[#800020] dark:text-[#ffb2b6] bg-rose-50 dark:bg-[#2a0e14] px-1.5 py-0.5 rounded border border-rose-200 dark:border-[#521320]">
              Akun Aktif
            </span>
          )}
        </div>
      }
      description={
        isSelf
          ? "Perbarui kredensial akses login akun administrator Anda (Nama, Email, atau Reset Kata Sandi)."
          : `Perbarui data akun pengelola ${user.email}.`
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 mt-2 font-sans">
        {/* Banner konteks akun aktif */}
        {isSelf && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold block">Pemberitahuan Akun Sendiri</span>
              Jika Anda mengubah email atau kata sandi, gunakan kredensial baru tersebut saat login berikutnya. Anda tidak dapat menghapus akun ini saat sedang aktif.
            </div>
          </div>
        )}

        {/* Standard Admin Form Alert */}
        <AdminFormAlert errors={errors} onDismiss={clearAllErrors} compact />

        {/* Nama Lengkap */}
        <Input
          id="edit-user-name"
          name="name"
          label="Nama Lengkap"
          placeholder="Nama administrator"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) clearError("name");
          }}
          error={errors.name}
          leftIcon={<User className="w-4 h-4" />}
          addonVariant="inline"
        />

        {/* Email Login */}
        <Input
          id="edit-user-email"
          name="email"
          type="email"
          required
          label="Alamat Email (Akun Login)"
          placeholder="admin@perusahaan.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) clearError("email");
          }}
          error={errors.email}
          leftIcon={<Mail className="w-4 h-4" />}
          addonVariant="inline"
        />

        {/* Password Baru (Opsional) */}
        <PasswordInput
          id="edit-user-password"
          name="password"
          label="Kata Sandi Baru (Opsional)"
          placeholder="Kosongkan jika tidak ingin mengubah..."
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) clearError("password");
          }}
          error={errors.password}
          leftIcon={<Lock className="w-4 h-4" />}
          addonVariant="inline"
          showStrengthMeter={true}
          showRequirements={true}
          helperText="Kosongkan kolom ini jika hanya ingin memperbarui nama atau alamat email."
        />

        <PasswordInput
          id="edit-user-current-password"
          name="currentPassword"
          required
          label="Konfirmasi Kata Sandi Anda Saat Ini"
          placeholder="Masukkan kata sandi akun aktif Anda..."
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            if (errors.currentPassword) clearError("currentPassword");
          }}
          error={errors.currentPassword}
          leftIcon={<Lock className="w-4 h-4" />}
          addonVariant="inline"
          helperText="Diperlukan untuk memverifikasi identitas Anda sebelum mengubah data akun."
        />

        <div className="flex justify-end gap-2.5 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <Button
            type="button"
            variant="outline"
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
            isLoading={isPending}
          >
            Simpan Perubahan
          </Button>
        </div>
      </form>
    </Modal>
  );
}

