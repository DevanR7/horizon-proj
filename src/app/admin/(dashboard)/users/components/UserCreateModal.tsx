"use client";

import React, { useState, useTransition } from "react";
import { User, Mail, Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { createAdminUserAction } from "../actions";

interface UserCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: { id: number; email: string; name: string | null }) => void;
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email dan kata sandi wajib diisi.");
      return;
    }

    if (password.length < 8) {
      toast.error("Kata sandi minimal harus 8 karakter.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("role", "ADMIN");

    startTransition(async () => {
      const res = await createAdminUserAction(formData);
      if (!res.success) {
        toast.error(res.error || "Gagal membuat pengguna baru.");
      } else {
        toast.success("Akun administrator baru berhasil ditambahkan!");
        setName("");
        setEmail("");
        setPassword("");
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
      onClose={onClose}
      maxWidth="md"
      title="Tambah Akun Pengelola Baru"
      description="Buat akun baru untuk memberikan hak akses administratif ke CMS portofolio."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
        <Input
          id="new-user-name"
          name="name"
          label="Nama Lengkap"
          placeholder="Devan (Asisten/Admin)"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          addonVariant="inline"
        />

        <Input
          id="new-user-password"
          name="password"
          type="password"
          required
          label="Kata Sandi Awal"
          placeholder="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="w-4 h-4" />}
          addonVariant="inline"
          helperText="Disarankan menggunakan kombinasi huruf besar, kecil, angka, dan simbol."
        />

        <div className="flex justify-end gap-2.5 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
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
          >
            Simpan Akun
          </Button>
        </div>
      </form>
    </Modal>
  );
}

