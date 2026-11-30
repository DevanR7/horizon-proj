"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { Modal, Button, Input, Textarea, Switch, toast } from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { updateResumeAction } from "../actions";
import { ResumeItem } from "./ResumeCard";

interface ResumeEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeItem | null;
  onSuccess: () => void;
}

interface ResumeEditValidationForm {
  title: string;
}

const resumeEditValidationSchema: FormValidationSchema<ResumeEditValidationForm> = {
  title: {
    required: "Judul versi CV wajib diisi",
    label: "Judul Versi CV",
    elementId: "resume-edit-title",
  },
};

export function ResumeEditModal({
  isOpen,
  onClose,
  resume,
  onSuccess,
}: ResumeEditModalProps) {
  const [title, setTitle] = useState("");
  const [versionTag, setVersionTag] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isPrimary, setIsPrimary] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { errors, validate, clearError, clearAllErrors } =
    useAdminFormValidation(resumeEditValidationSchema, {
      showToastOnInvalid: true,
    });

  useEffect(() => {
    clearAllErrors();
    if (resume) {
      setTitle(resume.title);
      setVersionTag(resume.versionTag || "");
      setDescription(resume.description || "");
      setIsActive(resume.isActive);
      setIsPrimary(resume.isPrimary);
    }
  }, [resume, clearAllErrors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) return;

    const isValid = validate({ title });
    if (!isValid) return;

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.set("title", title.trim());
      formData.set("versionTag", versionTag.trim());
      formData.set("description", description.trim());
      formData.set("isActive", String(isActive));
      formData.set("isPrimary", String(isActive && isPrimary));

      const res = await updateResumeAction(resume.id, formData);
      if (res.success) {
        toast.success("Informasi versi CV berhasil diperbarui!");
        onSuccess();
        onClose();
      } else {
        toast.error(res.error || "Gagal memperbarui CV.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Informasi Versi CV"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 font-sans">
        <AdminFormAlert errors={errors} />

        <Input
          id="resume-edit-title"
          label="Judul Versi CV"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearError("title");
          }}
          error={errors.title}
          placeholder="e.g. CV ATS - Senior Full-Stack (English)"
          required
        />

        <Input
          label="Tag Versi"
          value={versionTag}
          onChange={(e) => setVersionTag(e.target.value)}
          placeholder="e.g. ATS-Friendly, Kreatif, ID, EN"
        />

        <div className="pt-1 flex flex-col gap-3">
          <div className="p-3 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#121215]">
            <Switch
              checked={isActive}
              onChange={(checked) => {
                setIsActive(checked);
                if (!checked) setIsPrimary(false);
              }}
              color="emerald"
              icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              label="Status Aktif Publik"
              description="Izinkan pengunjung memilih dan mengunduh versi CV ini"
            />
          </div>

          <div className="p-3 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#121215]">
            <Switch
              checked={isPrimary}
              onChange={(checked) => {
                setIsPrimary(checked);
                if (checked) setIsActive(true);
              }}
              color="emerald"
              icon={<Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
              label="Jadikan CV Utama (Primary)"
              description="Ditampilkan paling atas pada daftar pilihan CV aktif"
            />
          </div>
        </div>

        <Textarea
          label="Catatan / Deskripsi"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Catatan peruntukan versi..."
          rows={3}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-[#27272a]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSaving}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSaving}
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
