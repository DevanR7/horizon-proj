"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Award,
  Building2,
  Calendar,
  ShieldCheck,
  ExternalLink,
  Tag,
  FileText,
  Sparkles,
  Check,
  CheckCircle2,
  HelpCircle,
  Clock,
  Layers,
  BookOpen,
  Terminal,
  GraduationCap,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
  DatePicker,
  Textarea,
  CustomSelect,
  SelectOption,
  Badge,
  Dropzone,
} from "@/components/ui";
import { CertificationItem, CredentialType } from "../types";
import { formatFormDateValue } from "@/lib/date-utils";
import { AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";

interface CertificationModalFormValues {
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  doesNotExpire: boolean;
  credentialUrl: string;
}

interface CertificationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCert: CertificationItem | null;
  onSubmit: (formData: FormData) => void;
  isPending: boolean;
}

const CATEGORY_SUGGESTIONS = [
  "Web Development",
  "Cloud & DevOps",
  "Software Architecture",
  "Cybersecurity",
  "Data Science & AI",
  "Mobile Development",
  "Database Engineering",
  "Professional Accreditation",
  "Academic & Honors",
  "UI/UX Design",
];

const ISSUER_SUGGESTIONS = [
  "Amazon Web Services (AWS)",
  "Google Cloud Platform (GCP)",
  "Microsoft Azure",
  "Dicoding Indonesia",
  "Badan Nasional Sertifikasi Profesi (BNSP)",
  "Coursera / Meta",
  "freeCodeCamp",
  "Linux Foundation",
  "Oracle Corporation",
  "Universitas / Institusi Pendidikan",
];

export function CertificationFormModal({
  isOpen,
  onClose,
  editingCert,
  onSubmit,
  isPending,
}: CertificationFormModalProps) {
  const [type, setType] = useState<CredentialType>("CERTIFICATION");
  const [name, setName] = useState("");
  const [issuer, setIssuer] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [issueDate, setIssueDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [doesNotExpire, setDoesNotExpire] = useState(true);
  const [credentialId, setCredentialId] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  const certValidationSchema = useMemo<FormValidationSchema<CertificationModalFormValues>>(() => ({
    name: {
      label: "Nama Sertifikasi / Lisensi",
      required: "Nama sertifikasi atau lisensi wajib diisi.",
      elementId: "cert-modal-name",
    },
    issuer: {
      label: "Lembaga / Institusi Penerbit",
      required: "Lembaga penerbit sertifikat wajib diisi.",
      elementId: "cert-modal-issuer",
    },
    issueDate: {
      label: "Tanggal Penerbitan",
      required: "Tanggal terbit sertifikat wajib diisi.",
    },
    expiryDate: {
      label: "Masa Berlaku Kedaluwarsa",
      dependsOn: (vals) => !vals.doesNotExpire,
      required: "Tanggal kedaluwarsa wajib diisi jika sertifikat tidak berlaku selamanya.",
    },
    credentialUrl: {
      label: "Tautan URL Verifikasi",
      type: "url",
    },
  }), []);

  const { errors, errorList, validate, clearError, clearAllErrors } =
    useAdminFormValidation<CertificationModalFormValues>(certValidationSchema, {
      alertTitle: "Data Sertifikasi Belum Lengkap",
    });

  useEffect(() => {
    if (editingCert) {
      setType(editingCert.type || "CERTIFICATION");
      setName(editingCert.name || "");
      setIssuer(editingCert.issuer || "");
      setCategory(editingCert.category || "Web Development");
      setIssueDate(
        editingCert.issueDate
          ? formatFormDateValue(editingCert.issueDate)
          : ""
      );
      setExpiryDate(
        editingCert.expiryDate
          ? formatFormDateValue(editingCert.expiryDate)
          : ""
      );
      setDoesNotExpire(editingCert.doesNotExpire ?? true);
      setCredentialId(editingCert.credentialId || "");
      setCredentialUrl(editingCert.credentialUrl || "");
      setFileUrl(editingCert.fileUrl || "");
      setSkills(editingCert.skills || "");
      setDescription(editingCert.description || "");
      setIsFeatured(editingCert.isFeatured ?? false);
    } else {
      // Default clean values for new certificate
      setType("CERTIFICATION");
      setName("");
      setIssuer("");
      setCategory("Web Development");
      setIssueDate(formatFormDateValue(new Date()));
      setExpiryDate("");
      setDoesNotExpire(true);
      setCredentialId("");
      setCredentialUrl("");
      setFileUrl("");
      setSkills("");
      setDescription("");
      setIsFeatured(false);
    }
    clearAllErrors();
  }, [editingCert, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      name,
      issuer,
      issueDate,
      expiryDate,
      doesNotExpire,
      credentialUrl,
    });
    if (!isValid) return;

    const formData = new FormData();
    if (editingCert) {
      formData.append("id", editingCert.id.toString());
    }
    formData.append("type", type);
    formData.append("name", name.trim());
    formData.append("issuer", issuer.trim());
    formData.append("category", category.trim());
    formData.append("issueDate", issueDate);
    if (!doesNotExpire && expiryDate) {
      formData.append("expiryDate", expiryDate);
    }
    formData.append("doesNotExpire", doesNotExpire ? "true" : "false");
    formData.append("credentialId", credentialId.trim());
    formData.append("credentialUrl", credentialUrl.trim());
    formData.append("fileUrl", fileUrl);
    formData.append("skills", skills);
    formData.append("description", description);
    formData.append("isFeatured", isFeatured ? "true" : "false");

    onSubmit(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingCert ? "Perbarui Data Sertifikasi" : "Tambah Sertifikasi Baru"
      }
      description="Catat kredensial sertifikasi, lisensi profesi, bukti kelulusan, dan tautan verifikasi resmi."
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
              form="cert-form"
              size="sm"
              isLoading={isPending}
              className="bg-[#800020] hover:bg-[#6b081e] text-white shadow-sm shadow-[#800020]/25"
            >
              {editingCert ? "Simpan Perubahan" : "Tambahkan Sertifikasi"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        id="cert-form"
        onSubmit={handleSubmit}
        noValidate
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            handleSubmit(e);
          }
        }}
        className="space-y-6 pt-1"
      >
        {/* Modular Alert Banner for Incomplete Certification Form */}
        <AdminFormAlert
          errors={errorList}
          onDismiss={clearAllErrors}
          compact
          title="Data Sertifikasi Belum Lengkap"
          description="Silakan periksa dan lengkapi kolom berikut sebelum menyimpan:"
        />

        {/* SECTION 1: Informasi Pokok */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-[#800020] dark:text-[#ffb2b6] font-mono text-[10px] font-bold border border-rose-200 dark:border-rose-900/40">
                01
              </span>
              <Award className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Informasi Pokok Sertifikasi
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Identitas Kredensial</span>
          </div>

          {/* Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Tipe Kredensial / Pembelajaran <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "CERTIFICATION" as const, label: "Sertifikasi", icon: Award, color: "text-purple-600 dark:text-purple-400" },
                { id: "COURSE" as const, label: "Kursus", icon: BookOpen, color: "text-sky-600 dark:text-sky-400" },
                { id: "BOOTCAMP" as const, label: "Bootcamp", icon: Terminal, color: "text-emerald-600 dark:text-emerald-400" },
                { id: "WORKSHOP" as const, label: "Workshop", icon: GraduationCap, color: "text-amber-600 dark:text-amber-400" },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = type === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setType(item.id);
                      if (item.id !== "CERTIFICATION") {
                        setDoesNotExpire(true);
                        setExpiryDate("");
                        clearError("expiryDate");
                      }
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#800020] dark:border-[#ffb2b6] bg-rose-50/60 dark:bg-rose-950/20 text-[#800020] dark:text-[#ffb2b6] font-semibold"
                        : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Nama Sertifikasi / Lisensi <span className="text-rose-500">*</span>
              </label>
              <Input
                id="cert-modal-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                error={errors.name}
                placeholder="Contoh: AWS Certified Solutions Architect - Associate"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Lembaga / Institusi Penerbit <span className="text-rose-500">*</span>
              </label>
              <Input
                id="cert-modal-issuer"
                value={issuer}
                onChange={(e) => {
                  setIssuer(e.target.value);
                  clearError("issuer");
                }}
                error={errors.issuer}
                placeholder="Contoh: Amazon Web Services (AWS)"
                required
              />
              {/* Quick issuer suggestions */}
              <div className="flex flex-wrap gap-1 mt-1.5">
                {ISSUER_SUGGESTIONS.slice(0, 4).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setIssuer(item);
                      clearError("issuer");
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded-md transition-colors ${
                      issuer === item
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
                Kategori Spesialisasi
              </label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Contoh: Cloud & DevOps, Web Development"
              />
              {/* Category pills */}
              <div className="flex flex-wrap gap-1 mt-1.5">
                {CATEGORY_SUGGESTIONS.slice(0, 4).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`text-[10px] px-2 py-0.5 rounded-md transition-colors ${
                      category === c
                        ? "bg-[#800020] text-white font-medium"
                        : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Validitas & Tanggal */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-mono text-[10px] font-bold border border-sky-200 dark:border-sky-900/40">
                02
              </span>
              <Calendar className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Tanggal Terbit &amp; Masa Berlaku
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Periode Validitas</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div>
              <DatePicker
                label="Tanggal Terbit"
                value={issueDate}
                onChange={(val) => {
                  setIssueDate(val);
                  clearError("issueDate");
                }}
                error={errors.issueDate}
                required
                leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
                placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Masa Berlaku
                </label>
                <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={doesNotExpire}
                    onChange={(e) => {
                      setDoesNotExpire(e.target.checked);
                      if (e.target.checked) {
                        clearError("expiryDate");
                      }
                    }}
                    className="w-3.5 h-3.5 rounded border-zinc-300 dark:border-zinc-700 text-[#800020] focus:ring-[#800020]"
                  />
                  <span className="text-[11px] font-medium">Berlaku Selamanya</span>
                </label>
              </div>

              {!doesNotExpire ? (
                <DatePicker
                  value={expiryDate}
                  onChange={(val) => {
                    setExpiryDate(val);
                    clearError("expiryDate");
                  }}
                  error={errors.expiryDate}
                  placeholder="DD/MM/YYYY atau MM/YYYY"
                  required={!doesNotExpire}
                  leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
                />
              ) : (
                <div className="h-10 px-3 rounded-xl bg-emerald-50/60 dark:bg-[#082015] border border-dashed border-emerald-300 dark:border-emerald-800/50 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span className="text-[11px]">Sertifikat ini tidak memiliki kedaluwarsa.</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 3: Nomor Kredensial & Verifikasi */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold border border-emerald-200 dark:border-emerald-900/40">
                03
              </span>
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Bukti Kredensial &amp; Tautan Verifikasi
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Verifikasi Online</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Nomor / ID Kredensial Lisensi
              </label>
              <Input
                value={credentialId}
                onChange={(e) => setCredentialId(e.target.value)}
                placeholder="Contoh: AWS-PSA-49204 atau DICODING-FE-129"
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Kode lisensi resmi yang dapat dicek pada penerbit sertifikasi.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                URL Verifikasi Online
              </label>
              <Input
                type="url"
                id="cert-modal-credential-url"
                value={credentialUrl}
                onChange={(e) => {
                  setCredentialUrl(e.target.value);
                  clearError("credentialUrl");
                }}
                error={errors.credentialUrl}
                placeholder="Contoh: https://www.credly.com/badges/..."
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Tautan publik langsung untuk memverifikasi keaslian kredensial.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 4: Keahlian & Deskripsi */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 font-mono text-[10px] font-bold border border-purple-200 dark:border-purple-900/40">
                04
              </span>
              <Tag className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Tag Skill &amp; Ringkasan Silabus
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Kompetensi Teknis</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Tag Keahlian Terkait (Pisahkan dengan koma)
            </label>
            <Input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Contoh: AWS Lambda, Docker, Microservices, TypeScript, REST API"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Deskripsi Singkat / Lingkup Materi
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan secara ringkas materi yang dikuasai, ujian kelulusan, atau pencapaian nilai..."
              rows={3}
            />
          </div>
        </div>

        {/* SECTION 5: Unggah Berkas Dokumen & Opsi Unggulan */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold border border-amber-200 dark:border-amber-900/40">
                05
              </span>
              <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Unggah Berkas Sertifikat (PDF / Gambar)
              </h3>
            </div>
            <span className="text-[10px] text-zinc-400">Arsip Digital</span>
          </div>

          <div>
            <Dropzone
              label="Berkas Dokumen Sertifikat"
              helperText="Unggah scan sertifikat atau salinan digital (Format: PDF, PNG, JPG, WebP. Maksimal 25 MB)."
              value={fileUrl}
              onChange={(url) => setFileUrl(url)}
              uploadFolder="certificates"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              maxSizeMB={25}
              variant="dropzone"
            />
          </div>

          <div className="pt-2">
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
                  Jadikan Sertifikasi Unggulan (Featured)
                </span>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Sertifikasi ini akan diprioritaskan di baris teratas etalase kredensial dan disematkan lencana khusus.
                </p>
              </div>
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
}
