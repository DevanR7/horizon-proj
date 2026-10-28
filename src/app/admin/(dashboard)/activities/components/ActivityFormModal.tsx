"use client";

import React, { useState, useEffect } from "react";
import {
  Users2,
  Calendar,
  Building2,
  MapPin,
  FileText,
  Tag,
  Link as LinkIcon,
  Sparkles,
  CheckCircle2,
  Layers,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  CustomSelect,
  SelectOption,
  Dropzone,
  DatePicker,
} from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { ActivityItem, ACTIVITY_TYPE_OPTIONS } from "../types";
import { formatFormDateValue } from "@/lib/date-utils";

interface ActivityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingActivity: ActivityItem | null;
  onSubmit: (formData: FormData) => void;
  isPending: boolean;
  defaultType?: string;
}

const TYPE_SELECT_OPTIONS: SelectOption[] = ACTIVITY_TYPE_OPTIONS.filter(
  (o: SelectOption) => o.value !== "ALL"
);

const ORG_SUGGESTIONS = [
  "Badan Eksekutif Mahasiswa (BEM)",
  "Himpunan Mahasiswa Jurusan (HIMA)",
  "Senat Mahasiswa (SM)",
  "Unit Kegiatan Mahasiswa (UKM)",
  "Komite Seminar & Workshop",
  "Laboratorium Komputer & Riset",
  "Kepanitiaan Masa Bimbingan Mahasiswa (Mabim)",
];

const ROLE_SUGGESTIONS = [
  "Ketua / Koordinator Utama",
  "Wakil Ketua",
  "Sekretaris",
  "Bendahara",
  "Koordinator Divisi Acara",
  "Koordinator Divisi Humas & Publikasi",
  "Koordinator Divisi Logistik & Perlengkapan",
  "Asisten Praktikum / Dosen",
  "Anggota Tim Kreatif",
];

interface ActivityModalValidationForm {
  title: string;
  type: string;
  organization: string;
  startDate: string;
  linkUrl?: string;
}

const activityValidationSchema: FormValidationSchema<ActivityModalValidationForm> = {
  title: {
    required: "Nama posisi / peran / acara wajib diisi",
    label: "Nama Posisi / Peran / Acara",
    elementId: "activity-modal-title",
  },
  type: {
    required: "Kategori kegiatan wajib dipilih",
    label: "Kategori Kegiatan",
    elementId: "activity-modal-type",
  },
  organization: {
    required: "Organisasi / penyelenggara wajib diisi",
    label: "Organisasi / Kampus Penyelenggara",
    elementId: "activity-modal-organization",
  },
  startDate: {
    required: "Tanggal mulai wajib diisi",
    label: "Tanggal Mulai",
    elementId: "activity-modal-start-date",
  },
  linkUrl: {
    type: "url",
    label: "Tautan Dokumentasi",
    elementId: "activity-modal-link-url",
  },
};

export function ActivityFormModal({
  isOpen,
  onClose,
  editingActivity,
  onSubmit,
  isPending,
  defaultType = "ORGANIZATION",
}: ActivityFormModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState(defaultType && defaultType !== "ALL" ? defaultType : "ORGANIZATION");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [skills, setSkills] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  const { errors, validate, clearError, clearAllErrors } =
    useAdminFormValidation(activityValidationSchema, {
      showToastOnInvalid: true,
    });

  useEffect(() => {
    clearAllErrors();
    if (editingActivity) {
      setTitle(editingActivity.title || "");
      setType(editingActivity.type || "ORGANIZATION");
      setOrganization(editingActivity.organization || "");
      setRole(editingActivity.role || "");
      setLocation(editingActivity.location || "");
      setStartDate(
        editingActivity.startDate
          ? formatFormDateValue(editingActivity.startDate)
          : ""
      );
      setEndDate(
        editingActivity.endDate
          ? formatFormDateValue(editingActivity.endDate)
          : ""
      );
      setIsCurrent(editingActivity.isCurrent ?? false);
      setDescription(editingActivity.description || "");
      setAttachmentUrl(editingActivity.attachmentUrl || "");
      setAttachmentName(editingActivity.attachmentName || "");
      setSkills(editingActivity.skills || "");
      setLinkUrl(editingActivity.linkUrl || "");
      setIsFeatured(editingActivity.isFeatured ?? false);
    } else {
      setTitle("");
      setType(defaultType && defaultType !== "ALL" ? defaultType : "ORGANIZATION");
      setOrganization("");
      setRole("");
      setLocation("");
      setStartDate(formatFormDateValue(new Date()));
      setEndDate("");
      setIsCurrent(false);
      setDescription("");
      setAttachmentUrl("");
      setAttachmentName("");
      setSkills("");
      setLinkUrl("");
      setIsFeatured(false);
    }
  }, [editingActivity, isOpen, defaultType, clearAllErrors]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      title,
      type,
      organization,
      startDate,
      linkUrl,
    });
    if (!isValid) return;

    const formData = new FormData();
    if (editingActivity) {
      formData.append("id", editingActivity.id.toString());
    }
    formData.append("title", title);
    formData.append("type", type);
    formData.append("organization", organization);
    formData.append("role", role);
    formData.append("location", location);
    formData.append("startDate", startDate);
    if (!isCurrent && endDate) {
      formData.append("endDate", endDate);
    }
    formData.append("isCurrent", isCurrent ? "true" : "false");
    formData.append("description", description);
    formData.append("attachmentUrl", attachmentUrl);
    formData.append("attachmentName", attachmentName);
    formData.append("skills", skills);
    formData.append("linkUrl", linkUrl);
    formData.append("isFeatured", isFeatured ? "true" : "false");

    onSubmit(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingActivity ? "Edit Data Aktivitas" : "Tambah Kegiatan & Organisasi"
      }
      description="Catat riwayat kepengurusan organisasi, kepanitiaan event kampus, asisten akademik, dan unggah dokumen bukti SK / sertifikat."
      maxWidth="xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500 hidden sm:inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Wajib diisi • Tekan <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-[10px] font-mono text-zinc-700 dark:text-zinc-300 font-bold">Ctrl+Enter</kbd> untuk simpan cepat
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="activity-form"
              size="sm"
              isLoading={isPending}
              className="bg-[#800020] hover:bg-[#6b081e] text-white shadow-sm shadow-[#800020]/25"
            >
              {editingActivity ? "Simpan Perubahan" : "Simpan Kegiatan"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        id="activity-form"
        onSubmit={handleSubmit}
        noValidate
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            handleSubmit(e);
          }
        }}
        className="space-y-6 pt-1"
      >
        <AdminFormAlert errors={errors} />

        {/* SECTION 1: Kategori & Informasi Peran */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-[#800020] dark:text-[#ffb2b6] font-mono text-[10px] font-bold border border-rose-200 dark:border-rose-900/40">
                01
              </span>
              <Users2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Kategori &amp; Identitas Kegiatan
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Klasifikasi &amp; Entitas</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div id="activity-modal-type">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Kategori Kegiatan <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                value={type}
                onChange={(val) => {
                  setType(val);
                  clearError("type");
                }}
                options={TYPE_SELECT_OPTIONS}
              />
              {errors.type && (
                <p className="text-[11px] text-rose-500 mt-1">{errors.type}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Nama Posisi / Peran / Acara <span className="text-rose-500">*</span>
              </label>
              <Input
                id="activity-modal-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError("title");
                }}
                placeholder="Contoh: Koordinator Acara Seminar Nasional AI"
                error={errors.title}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Organisasi / Kampus Penyelenggara <span className="text-rose-500">*</span>
              </label>
              <Input
                id="activity-modal-organization"
                value={organization}
                onChange={(e) => {
                  setOrganization(e.target.value);
                  clearError("organization");
                }}
                placeholder="Contoh: BEM Fakultas Ilmu Komputer"
                error={errors.organization}
                required
              />
              {/* Quick suggestions */}
              <div className="flex flex-wrap gap-1 mt-1.5">
                {ORG_SUGGESTIONS.slice(0, 3).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setOrganization(item)}
                    className={`text-[10px] px-2 py-0.5 rounded-md transition-colors ${
                      organization === item
                        ? "bg-[#800020] text-white font-medium"
                        : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200"
                    }`}
                  >
                    {item.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Peran Spesifik / Jabatan
              </label>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Contoh: Ketua Divisi, Staff Ahli, Moderator"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {ROLE_SUGGESTIONS.slice(0, 3).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`text-[10px] px-2 py-0.5 rounded-md transition-colors ${
                      role === item
                        ? "bg-[#800020] text-white font-medium"
                        : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Periode & Lokasi */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-mono text-[10px] font-bold border border-sky-200 dark:border-sky-900/40">
                02
              </span>
              <Calendar className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Periode Waktu &amp; Lokasi
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Durasi Masa Bakti</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            <div>
              <DatePicker
                id="activity-modal-start-date"
                label="Tanggal Mulai"
                name="startDate"
                value={startDate}
                onChange={(val) => {
                  setStartDate(val);
                  clearError("startDate");
                }}
                error={errors.startDate}
                required
                leftIcon={<Calendar className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
                placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
                helperText="Ketik manual atau pilih dari kalender. Bisa Bulan-Tahun saja."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Tanggal Selesai
                </span>
                <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isCurrent}
                    onChange={(e) => setIsCurrent(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-zinc-300 dark:border-zinc-700 text-[#800020] focus:ring-[#800020]"
                  />
                  <span className="text-[11px] font-medium">Masih Aktif</span>
                </label>
              </div>

              {!isCurrent ? (
                <DatePicker
                  name="endDate"
                  value={endDate}
                  onChange={setEndDate}
                  leftIcon={<Calendar className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
                  placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
                  helperText="Kosongkan jika masih berlangsung."
                />
              ) : (
                <div className="h-10 px-3 rounded-xl bg-emerald-50/60 dark:bg-[#082015] border border-dashed border-emerald-300 dark:border-emerald-800/50 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span className="text-[11px]">Sedang aktif berlangsung.</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Lokasi / Kampus
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Semarang, Indonesia / Kampus Utama"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Tanggung Jawab, Capaian & Soft-Skill */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 font-mono text-[10px] font-bold border border-purple-200 dark:border-purple-900/40">
                03
              </span>
              <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Tanggung Jawab, Program Kerja &amp; Keahlian
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Kontribusi &amp; Kompetensi</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Deskripsi Tanggung Jawab &amp; Kontribusi
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan peran Anda, program kerja yang terlaksana, kepemimpinan tim, serta dampak/hasil yang dicapai..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Kompetensi &amp; Skill yang Diasah (Pisahkan koma)
              </label>
              <Input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Contoh: Kepemimpinan, Manajemen Waktu, Public Speaking, Negosiasi"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Tautan Dokumentasi / Berita Publikasi
              </label>
              <Input
                id="activity-modal-link-url"
                type="url"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  clearError("linkUrl");
                }}
                error={errors.linkUrl}
                placeholder="Contoh: https://instagram.com/p/... atau web berita"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Unggah Bukti Dokumen (SK / Sertifikat / Foto) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold border border-amber-200 dark:border-amber-900/40">
                04
              </span>
              <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Berkas Bukti (Sertifikat / Surat Keputusan / Foto Dokumentasi)
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Bukti Fisik / SK</span>
          </div>

          <div>
            <Dropzone
              label="Unggah Berkas Bukti Kegiatan"
              helperText="Format yang didukung: PDF, PNG, JPG, WebP. Maksimal 25 MB."
              value={attachmentUrl}
              onChange={(url) => setAttachmentUrl(url)}
              uploadFolder="activities"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              maxSizeMB={25}
              variant="dropzone"
            />
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-[#151518] border border-zinc-200 dark:border-[#2b2b30] cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-[#1a1a1e] transition-colors">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-[#800020] focus:ring-[#800020]"
              />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Sematkan Sebagai Kegiatan Unggulan
                </span>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Kegiatan ini akan diprioritaskan di highlight pengalaman kepemimpinan dan profil mahasiswa.
                </p>
              </div>
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
}
