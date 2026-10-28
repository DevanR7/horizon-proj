"use client";

import React, { useState, useEffect } from "react";
import {
  BriefcaseBusiness,
  Building,
  GraduationCap,
  Users,
  MapPin,
  Calendar,
  FileText,
  Sparkles,
  Check,
  Clock,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
  CustomSelect,
  SelectOption,
  Badge,
  DatePicker,
  RichTextEditor,
} from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { calculateDuration } from "../utils";
import { formatFormDateValue } from "@/lib/date-utils";

interface ExperienceItem {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
}

interface ExperienceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingExp: ExperienceItem | null;
  onSubmit: (formData: FormData) => void;
  isPending: boolean;
}

const typeOptions: SelectOption[] = [
  {
    value: "WORK",
    label: "Pekerjaan (Work / Professional)",
    icon: <BriefcaseBusiness className="w-4 h-4 text-rose-500" />,
  },
  {
    value: "EDUCATION",
    label: "Pendidikan (Education / Degree)",
    icon: <GraduationCap className="w-4 h-4 text-sky-500" />,
  },
  {
    value: "ORGANIZATION",
    label: "Organisasi (Community / Volunteer)",
    icon: <Users className="w-4 h-4 text-amber-500" />,
  },
];

const employmentTypeOptions: SelectOption[] = [
  {
    value: "FULL_TIME",
    label: "Penuh Waktu (Full-time)",
    icon: <BriefcaseBusiness className="w-4 h-4 text-emerald-500" />,
  },
  {
    value: "INTERNSHIP",
    label: "Magang / PKL (Internship)",
    icon: <Sparkles className="w-4 h-4 text-amber-500" />,
  },
  {
    value: "CONTRACT",
    label: "Kontrak (Contract)",
    icon: <Clock className="w-4 h-4 text-purple-500" />,
  },
  {
    value: "FREELANCE",
    label: "Lepas / Proyek (Freelance)",
    icon: <FileText className="w-4 h-4 text-sky-500" />,
  },
  {
    value: "PART_TIME",
    label: "Paruh Waktu (Part-time)",
    icon: <Calendar className="w-4 h-4 text-blue-500" />,
  },
];

const LOCATION_SUGGESTIONS = [
  "Remote",
  "Jakarta, Indonesia",
  "Surabaya, Indonesia",
  "Bandung, Indonesia",
  "Hybrid",
];

const experienceValidationSchema: FormValidationSchema = {
  position: {
    required: true,
    label: "Posisi / Jurusan / Gelar",
    minLength: 2,
    elementId: "exp-modal-position",
  },
  institution: {
    required: true,
    label: "Institusi / Perusahaan / Kampus",
    minLength: 2,
    elementId: "exp-modal-institution",
  },
  startDate: {
    required: true,
    label: "Tanggal Mulai",
    elementId: "exp-modal-start-date",
  },
  endDate: {
    required: false,
    label: "Tanggal Selesai",
    dependsOn: (values: any) => !values?.isCurrent,
    custom: (val, allValues) => {
      if (!allValues?.isCurrent && (!val || !String(val).trim())) {
        return "Tanggal selesai wajib diisi jika pengalaman tidak sedang berlangsung";
      }
      return null;
    },
    elementId: "exp-modal-end-date",
  },
};

export function ExperienceFormModal({
  isOpen,
  onClose,
  editingExp,
  onSubmit,
  isPending,
}: ExperienceFormModalProps) {
  const [selectedType, setSelectedType] = useState<string>("WORK");
  const [selectedEmploymentType, setSelectedEmploymentType] = useState<string>("FULL_TIME");
  const [position, setPosition] = useState("");
  const [institution, setInstitution] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState("");

  // Modular Form Validation
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(experienceValidationSchema, {
      showToastOnInvalid: true,
    });

  useEffect(() => {
    if (editingExp) {
      setSelectedType(editingExp.type || "WORK");
      setSelectedEmploymentType(editingExp.employmentType || "FULL_TIME");
      setPosition(editingExp.position || "");
      setInstitution(editingExp.institution || "");
      setLocation(editingExp.location || "");
      setStartDate(
        editingExp.startDate
          ? formatFormDateValue(editingExp.startDate)
          : ""
      );
      setEndDate(
        editingExp.endDate
          ? formatFormDateValue(editingExp.endDate)
          : ""
      );
      setIsCurrent(editingExp.isCurrent || false);
      setDescription(editingExp.description || "");
    } else {
      setSelectedType("WORK");
      setSelectedEmploymentType("FULL_TIME");
      setPosition("");
      setInstitution("");
      setLocation("");
      setStartDate("");
      setEndDate("");
      setIsCurrent(false);
      setDescription("");
    }
    clearAllErrors();
  }, [editingExp, isOpen]);

  const liveDuration = calculateDuration(startDate, endDate, isCurrent);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({
      position,
      institution,
      startDate,
      endDate,
      isCurrent,
    });
    if (!isValid) return;

    const formData = new FormData(e.currentTarget);
    formData.set("type", selectedType);
    if (selectedType === "WORK") {
      formData.set("employmentType", selectedEmploymentType);
    }
    formData.set("position", position);
    formData.set("institution", institution);
    formData.set("location", location);
    formData.set("startDate", startDate);
    formData.set("endDate", isCurrent ? "" : endDate);
    if (isCurrent) {
      formData.set("isCurrent", "on");
    } else {
      formData.delete("isCurrent");
    }
    formData.set("description", description);

    onSubmit(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            {selectedType === "EDUCATION" ? (
              <GraduationCap className="w-5 h-5 text-sky-500" />
            ) : selectedType === "ORGANIZATION" ? (
              <Users className="w-5 h-5 text-amber-500" />
            ) : (
              <BriefcaseBusiness className="w-5 h-5 text-rose-500" />
            )}
          </div>
          <div>
            <span className="text-base font-bold text-zinc-900 dark:text-white">
              {editingExp ? "Edit Riwayat Pengalaman" : "Tambah Pengalaman Baru"}
            </span>
            <p className="text-xs text-zinc-400 font-normal mt-0.5">
              Catat karir profesional, riwayat pendidikan formal, atau aktivitas organisasi.
            </p>
          </div>
        </div>
      }
      maxWidth="2xl"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="text-[11px] text-zinc-400 hidden sm:inline">
            Semua field bertanda <span className="text-rose-500 font-bold">*</span> wajib diisi.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="experience-modal-form"
              variant="primary"
              size="sm"
              isLoading={isPending}
              leftIcon={<Check className="w-4 h-4" />}
            >
              {editingExp ? "Simpan Perubahan" : "Tambah ke Timeline"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        id="experience-modal-form"
        onSubmit={handleFormSubmit}
        noValidate
        className="flex flex-col gap-5 text-xs"
      >
        {editingExp && <input type="hidden" name="id" value={editingExp.id} />}

        {/* Modular Alert Banner for Incomplete Form */}
        <AdminFormAlert
          errors={errorList}
          onDismiss={clearAllErrors}
          compact
          title="Data Pengalaman Belum Lengkap"
          description="Silakan periksa dan lengkapi kolom berikut sebelum menyimpan:"
        />

        {/* 1. Tipe Pengalaman */}
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">
            Tipe Pengalaman <span className="text-rose-500">*</span>
          </label>
          <CustomSelect
            value={selectedType}
            onChange={setSelectedType}
            options={typeOptions}
            placeholder="Pilih kategori pengalaman..."
          />
        </div>

        {/* Employment Type for WORK */}
        {selectedType === "WORK" && (
          <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-rose-500/5 dark:bg-rose-500/[0.03] border border-rose-500/20">
            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs flex items-center justify-between">
              <span>Status Hubungan Kerja / Magang</span>
              <span className="text-[10px] text-zinc-400 font-mono">{selectedEmploymentType}</span>
            </label>
            <CustomSelect
              value={selectedEmploymentType}
              onChange={setSelectedEmploymentType}
              options={employmentTypeOptions}
              placeholder="Pilih jenis hubungan kerja..."
            />
          </div>
        )}

        {/* 2. Position & Institution */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="exp-modal-position"
            label="Posisi / Jurusan / Gelar"
            name="position"
            value={position}
            onChange={(e) => {
              setPosition(e.target.value);
              clearError("position");
            }}
            error={errors.position}
            required
            leftIcon={
              selectedType === "EDUCATION" ? (
                <GraduationCap className="w-4 h-4 text-sky-500" />
              ) : selectedType === "ORGANIZATION" ? (
                <Users className="w-4 h-4 text-amber-500" />
              ) : (
                <BriefcaseBusiness className="w-4 h-4 text-rose-500" />
              )
            }
            placeholder={
              selectedType === "EDUCATION"
                ? "S1 Teknik Informatika"
                : selectedType === "ORGANIZATION"
                ? "Ketua Divisi Riset & Teknologi"
                : "Full-Stack Web Developer"
            }
            helperText="Jabatan resmi atau spesialisasi program studi."
          />

          <Input
            id="exp-modal-institution"
            label="Institusi / Perusahaan / Kampus"
            name="institution"
            value={institution}
            onChange={(e) => {
              setInstitution(e.target.value);
              clearError("institution");
            }}
            error={errors.institution}
            required
            leftIcon={<Building className="w-4 h-4 text-purple-500" />}
            placeholder={
              selectedType === "EDUCATION"
                ? "Institut Teknologi Sepuluh Nopember"
                : selectedType === "ORGANIZATION"
                ? "Google Developer Student Club"
                : "UD. Trois Dinamika"
            }
            helperText="Nama tempat atau organisasi penyelenggara."
          />
        </div>

        {/* 3. Location */}
        <div>
          <Input
            label="Lokasi (Kota / Remote)"
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            leftIcon={<MapPin className="w-4 h-4 text-emerald-500" />}
            placeholder="Jakarta, Indonesia / Remote / Surabaya"
            helperText="Lokasi penempatan atau mode kerja."
          />
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="text-[10px] text-zinc-400">Pilihan cepat:</span>
            {LOCATION_SUGGESTIONS.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => setLocation(sug)}
                className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Dates & Current Active Toggle */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DatePicker
              id="exp-modal-start-date"
              label="Tanggal Mulai"
              name="startDate"
              mode="month-year"
              value={startDate}
              onChange={(val) => {
                setStartDate(val);
                clearError("startDate");
              }}
              error={errors.startDate}
              required
              leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
              placeholder="MM/YYYY (cth: 10/2025)"
              helperText="Ketik MM/YYYY atau pilih Bulan & Tahun dari kalender."
            />

            <DatePicker
              id="exp-modal-end-date"
              label="Tanggal Selesai"
              name="endDate"
              mode="month-year"
              value={isCurrent ? "" : endDate}
              onChange={(val) => {
                setEndDate(val);
                clearError("endDate");
              }}
              error={errors.endDate}
              disabled={isCurrent}
              leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
              placeholder="MM/YYYY (cth: 10/2025)"
              helperText={
                isCurrent
                  ? "Status aktif dipilih (otomatis 'Sekarang')"
                  : "Kosongkan jika masih berlangsung."
              }
            />
          </div>

          {/* Active Switch & Duration preview */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-200/80 dark:border-[#27272a]/80">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isCurrent}
                onChange={(e) => {
                  setIsCurrent(e.target.checked);
                  if (e.target.checked) {
                    clearError("endDate");
                  }
                }}
                className="w-4 h-4 rounded bg-zinc-100 dark:bg-[#0e0e11] border-zinc-300 dark:border-[#27272a] accent-purple-600 cursor-pointer"
              />
              <span className="text-zinc-800 dark:text-zinc-200 font-medium text-xs">
                Masih berlangsung saat ini (Currently Active)
              </span>
            </label>

            {liveDuration && (
              <span className="inline-flex items-center gap-1 text-[11px] font-sans px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-medium">
                <Clock className="w-3 h-3" />
                Est. Durasi: {liveDuration}
              </span>
            )}
          </div>
        </div>

        {/* 5. Rich Text Description */}
        <RichTextEditor
          label="Deskripsi & Tanggung Jawab"
          name="description"
          value={description}
          onChange={setDescription}
          leftIcon={<FileText className="w-4 h-4 text-zinc-400" />}
          placeholder="Ceritakan peran teknis, kontribusi arsitektur, atau capaian selama menjabat..."
          helperText="Mendukung format bold, italic, bullet & numbering. Ditampilkan pada detail riwayat dan timeline publik."
          minHeight={90}
        />

        {/* 6. Live Mini Timeline Card Preview */}
        {(position || institution) && (
          <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20">
            <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider block mb-1">
              Pratinjau Kartu Timeline:
            </span>
            <div className="flex items-start gap-2.5 text-xs">
              <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1a1a20] text-purple-500 shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <strong className="text-zinc-900 dark:text-white">
                    {position || "Posisi / Gelar"}
                  </strong>
                  {isCurrent && (
                    <Badge variant="emerald" size="sm">
                      Aktif
                    </Badge>
                  )}
                </div>
                <div className="text-[11px] text-[#800020] dark:text-[#ffb2b6] font-medium">
                  {institution || "Nama Institusi"}
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
