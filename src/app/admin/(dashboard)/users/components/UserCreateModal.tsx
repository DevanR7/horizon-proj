"use client";

import React, { useState, useTransition, useMemo } from "react";
import { User, Mail, Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { createAdminUserAction } from "../actions";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";

interface UserCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: { id: number; email: string; name: string | null }) => void;
}

interface UserCreateFormValues {
  name: string;
  email: string;
  password: string;
  currentPassword: string;
}

export function UserCreateModal({
  isOpen,
  onClose,
  onSuccess,
}: UserCreateModalProps) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  const userCreateSchema = useMemo<FormValidationSchema<UserCreateFormValues>>(
    () => ({
      name: {
        label: "Nama Lengkap",
        maxLength: [60, "Nama lengkap maksimal 60 karakter."],
        elementId: "new-user-name",
      },
      email: {
        label: "Alamat Email",
        type: "email",
        required: "Alamat email pengelola wajib diisi.",
        elementId: "new-user-email",
      },
      password: {
        label: "Kata Sandi Awal",
        required: "Kata sandi awal wajib diisi.",
        minLength: [8, "Kata sandi minimal harus 8 karakter."],
        elementId: "new-user-password",
      },
      currentPassword: {
        label: "Kata Sandi Anda Saat Ini",
        required: "Kata sandi Anda saat ini wajib diisi untuk otorisasi keamanan.",
        elementId: "new-user-current-password",
      },
    }),
    []
  );

  const { errors, validate, clearError, clearAllErrors, setFieldError } =
    useAdminFormValidation<UserCreateFormValues>(userCreateSchema, {
      alertTitle: "Data Akun Belum Lengkap",
      showToastOnInvalid: true,
      scrollToFirstError: true,
    });

  const handleResetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setCurrentPassword("");
    clearAllErrors();
  };

  const handleClose = () => {
    if (!isPending) {
      handleResetForm();
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      name,
      email,
      password,
      currentPassword,
    });
    if (!isValid) return;

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("currentPassword", currentPassword);
    formData.append("role", "ADMIN");

    startTransition(async () => {
      const res = await createAdminUserAction(formData);
      if (!res.success) {
        const errorMsg = res.error || "Gagal membuat pengguna baru.";
        if (errorMsg.toLowerCase().includes("email")) {
          setFieldError("email", errorMsg, "Alamat Email");
        } else if (errorMsg.toLowerCase().includes("verifikasi")) {
          setFieldError("currentPassword", errorMsg, "Kata Sandi Anda Saat Ini");
        } else if (
          errorMsg.toLowerCase().includes("sandi") ||
          errorMsg.toLowerCase().includes("password")
        ) {
          setFieldError("password", errorMsg, "Kata Sandi Awal");
        }
        toast.error(errorMsg);
      } else {
        toast.success("Akun administrator baru berhasil ditambahkan!");
        handleResetForm();
        if (res.user) {
          onSuccess(res.user);
        }
        onClose();
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="md"
      title="Tambah Akun Pengelola Baru"
      description="Buat akun baru untuk memberikan hak akses administratif ke CMS portofolio."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 mt-2">
        {/* Standard Admin Form Alert with clickable pills */}
        <AdminFormAlert errors={errors} onDismiss={clearAllErrors} compact />

        <Input
          id="new-user-name"
          name="name"
          label="Nama Lengkap"
          placeholder="Devan (Asisten/Admin)"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) clearError("name");
          }}
          error={errors.name}
          leftIcon={<User className="w-4 h-4" />}
          addonVariant="inline"
        />

        <Input
          id="new-user-email"
          name="email"
          type="email"
          required
          label="Alamat Email (Gmail / Kerja)"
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

        {/* Password Input with Shadcn-Style Complexity Meter & Checklist */}
        <PasswordInput
          id="new-user-password"
          name="password"
          required
          label="Kata Sandi Awal"
          placeholder="Minimal 8 karakter..."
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
          helperText="Gunakan kombinasi huruf besar, kecil, angka, dan simbol untuk keamanan maksimal."
        />

        <PasswordInput
          id="new-user-current-password"
          name="currentPassword"
          required
          label="Konfirmasi Kata Sandi Anda Saat Ini"
          placeholder="Masukkan kata sandi akun Anda..."
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            if (errors.currentPassword) clearError("currentPassword");
          }}
          error={errors.currentPassword}
          leftIcon={<Lock className="w-4 h-4" />}
          addonVariant="inline"
          helperText="Wajib diisi untuk mengotorisasi penambahan pengelola baru."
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
            Simpan Akun
          </Button>
        </div>
      </form>
    </Modal>
  );
}
