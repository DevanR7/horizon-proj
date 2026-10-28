"use client";

import React, { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Globe,
  Layers,
  Calendar,
  Check,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Sun,
  Moon,
  Grid,
  Trash2,
  Handshake,
  Users,
  Compass,
  CheckCircle2,
  FileCheck,
  Sliders,
  Crop,
  Star,
  Eye,
} from "lucide-react";
import {
  Button,
  Input,
  Textarea,
  Switch,
  Chip,
  DatePicker,
  Dropzone,
  ExpandableCard,
  Badge,
  toast,
  ImageCropperModal,
} from "@/components/ui";
import {
  AdminBackButton,
  AdminFloatingBar,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { formatFormDateValue } from "@/lib/date-utils";
import {
  PartnerFormData,
  PartnerItem,
  PartnerType,
  PARTNER_TYPE_OPTIONS,
  PARTNER_TYPE_LABELS,
  PARTNER_TYPE_BADGE_VARIANTS,
} from "../types";
import { savePartnerAction } from "../actions";

const INDUSTRY_SUGGESTIONS = [
  "Lifestyle & Studio Grooming",
  "Trading & Logistics Distribution",
  "Higher Education & Technology",
  "Creative Media & Production",
  "F&B & Modern Retail",
  "Financial Technology & Banking",
  "Healthcare & Clinic Operations",
  "Software & Digital Agency",
];

const SCOPE_SUGGESTIONS = [
  "Full-Stack Web App & Booking System",
  "ERP & Inventory Operations System",
  "Information Systems & Portal",
  "UI/UX Redesign & Brand Identity",
  "POS & Retail Cashier Engine",
  "API Integration & Workflow Automation",
  "Company Profile & Digital Showcase",
];

interface PartnerFormProps {
  initialPartner?: PartnerItem | PartnerFormData | null;
  mode: "create" | "edit";
  onSuccess?: (partner: PartnerItem) => void;
  isModal?: boolean;
}

const partnerValidationSchema: FormValidationSchema = {
  name: {
    required: true,
    label: "Nama Klien / Brand",
    minLength: 2,
    elementId: "partner-form-name",
  },
  websiteUrl: {
    type: "url",
    label: "Tautan Situs Klien",
    elementId: "partner-form-website-url",
  },
};

export function PartnerForm({
  initialPartner,
  mode,
  onSuccess,
  isModal = false,
}: PartnerFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Form states
  const [name, setName] = useState(initialPartner?.name || "");
  const [type, setType] = useState<PartnerType>(initialPartner?.type || "CLIENT");
  const [industry, setIndustry] = useState(initialPartner?.industry || "");
  const [websiteUrl, setWebsiteUrl] = useState(initialPartner?.websiteUrl || "");
  const [projectScope, setProjectScope] = useState(initialPartner?.projectScope || "");
  const [description, setDescription] = useState(initialPartner?.description || "");
  const [order, setOrder] = useState<number>(initialPartner?.order ?? 1);
  const [isFeatured, setIsFeatured] = useState<boolean>(initialPartner?.isFeatured ?? true);

  // Date states
  const [startDate, setStartDate] = useState(
    formatFormDateValue(initialPartner?.startDate)
  );
  const [endDate, setEndDate] = useState(
    formatFormDateValue(initialPartner?.endDate)
  );
  const [isOngoing, setIsOngoing] = useState(
    !initialPartner?.endDate && Boolean(initialPartner?.startDate)
  );

  // Logo states
  const [logoUrl, setLogoUrl] = useState(initialPartner?.logoUrl || "");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPartner?.logoUrl || null);
  const [previewBg, setPreviewBg] = useState<"light" | "dark" | "checkered">("light");

  // Cropper Modal states
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [cropperRawSrc, setCropperRawSrc] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSvg = Boolean(
    (previewUrl && previewUrl.toLowerCase().includes(".svg")) ||
    (logoFile && logoFile.type === "image/svg+xml")
  );

  // Modular Form Validation
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(partnerValidationSchema, {
      showToastOnInvalid: true,
    });

  // Quality Checklist computation
  const checklist = useMemo(() => {
    return [
      { label: "Nama Klien / Brand", isDone: Boolean(name.trim()), required: true },
      { label: "Kategori Entitas", isDone: Boolean(type), required: true },
      { label: "Sektor Industri", isDone: Boolean(industry.trim()), required: false },
      { label: "Cakupan Proyek (Scope)", isDone: Boolean(projectScope.trim()), required: false },
      { label: "Berkas / Logo Klien", isDone: Boolean(previewUrl || logoUrl), required: false },
      { label: "Linimasa Kerjasama", isDone: Boolean(startDate), required: false },
      { label: "Tautan Website Resmi", isDone: Boolean(websiteUrl.trim()), required: false },
    ];
  }, [name, type, industry, projectScope, previewUrl, logoUrl, startDate, websiteUrl]);

  const completedChecklistCount = checklist.filter((c) => c.isDone).length;

  const handleFileSelect = (file: File | null) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Ukuran berkas logo maksimal 5 MB.");
        return;
      }
      setLogoFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setErrorMessage(null);
    } else {
      setLogoFile(null);
      setPreviewUrl(null);
      setLogoUrl("");
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setPreviewUrl(null);
    setLogoUrl("");
  };

  const handleOpenCropper = () => {
    if (previewUrl) {
      setCropperRawSrc(previewUrl);
      setIsCropperOpen(true);
    }
  };

  const handleCropComplete = async (blob: Blob) => {
    const fileObj = new File(
      [blob],
      logoFile?.name?.replace(/\.[^/.]+$/, ".png") || "partner-logo.png",
      { type: "image/png" }
    );
    const localUrl = URL.createObjectURL(blob);
    setLogoFile(fileObj);
    setPreviewUrl(localUrl);
    setIsCropperOpen(false);

    try {
      const formData = new FormData();
      formData.append("file", blob, fileObj.name);
      formData.append("folder", "clients");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success && data.url) {
        setLogoUrl(data.url);
        setPreviewUrl(data.url);
        toast.success("Logo berhasil di-crop dan diperbarui!");
      }
    } catch {
      // Local preview persists and will be uploaded on form save
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      name,
      websiteUrl,
    });
    if (!isValid) return;

    startTransition(async () => {
      const formData = new FormData();
      if (initialPartner?.id) {
        formData.set("id", initialPartner.id.toString());
      }
      formData.set("name", name.trim());
      formData.set("type", type);
      formData.set("industry", industry.trim());
      formData.set("websiteUrl", websiteUrl.trim());
      formData.set("projectScope", projectScope.trim());
      formData.set("description", description.trim());
      formData.set("order", order.toString());
      formData.set("isFeatured", isFeatured ? "true" : "false");
      formData.set("startDate", startDate);
      formData.set("endDate", isOngoing ? "" : endDate);
      formData.set("logoUrl", logoUrl.trim());

      if (logoFile) {
        formData.set("logoFile", logoFile);
      }

      const res = await savePartnerAction(formData);

      if (res.success && res.partner) {
        toast.success(
          mode === "create"
            ? `Klien "${res.partner.name}" berhasil ditambahkan!`
            : `Perubahan data "${res.partner.name}" berhasil disimpan!`
        );

        if (onSuccess) {
          onSuccess(res.partner);
        } else {
          router.push(`/admin/clients/${res.partner.id}`);
          router.refresh();
        }
      } else {
        const err = res.error || "Terjadi kesalahan saat menyimpan data.";
        setErrorMessage(err);
        toast.error(err);
      }
    });
  };

  return (
    <form id="partner-form" onSubmit={handleSubmit} noValidate className="w-full space-y-6">
      {/* Top Header Bar when in Standalone Page Mode */}
      {!isModal && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
          <div>
            <div className="pb-2">
              <AdminBackButton
                href="/admin/clients"
                label="Kembali ke Daftar Klien"
                current={mode === "create" ? "Tambah Klien Baru" : `Edit: ${name || "Klien"}`}
              />
            </div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
                {mode === "create" ? "Tambah Klien / Mitra Baru" : `Edit Data: ${name || "Klien"}`}
              </h1>
              <Badge variant={PARTNER_TYPE_BADGE_VARIANTS[type]} size="sm">
                {PARTNER_TYPE_LABELS[type]}
              </Badge>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Konfigurasi data klien komersial, logo instansi, sektor industri, dan cakupan rekayasa proyek.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => router.push("/admin/clients")}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isPending}
              leftIcon={<Check className="w-4 h-4" />}
            >
              {mode === "create" ? "Simpan Klien Baru" : "Simpan Perubahan"}
            </Button>
          </div>
        </div>
      )}

      {/* Modular Alert Banner for Incomplete Partner Form */}
      <AdminFormAlert
        errors={errorList}
        onDismiss={clearAllErrors}
        compact={isModal}
        title="Data Klien / Mitra Belum Lengkap"
        description="Periksa dan lengkapi kolom berikut sebelum menyimpan data:"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Primary Details with ExpandableCard */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Identitas & Kategori Entitas */}
          <ExpandableCard
            title="1. Identitas & Kategori Entitas"
            description="Tentukan nama resmi entitas dan klasifikasi hubungannya dengan portofolio Anda."
            icon={<Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
            defaultExpanded={true}
            badge={<Badge variant="burgundy" size="sm">Wajib Diisi</Badge>}
          >
            <div className="space-y-4 pt-1">
              {/* Nama Klien / Partner */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Nama Klien / Perusahaan / Brand <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="partner-form-name"
                  placeholder="Contoh: TangwinCut Hair Studio, UD. Trois Dinamika"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError("name");
                  }}
                  error={errors.name}
                  required
                  leftIcon={<Building2 className="w-4 h-4 text-zinc-400" />}
                />
              </div>

              {/* Type Selector (Cards / Tabs) */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-2">
                  Klasifikasi Entitas
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PARTNER_TYPE_OPTIONS.map((opt) => {
                    const isSelected = type === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setType(opt.value)}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                          isSelected
                            ? "bg-purple-50 dark:bg-purple-950/20 border-purple-500 text-purple-900 dark:text-purple-200 shadow-xs ring-1 ring-purple-500/30"
                            : "bg-zinc-50/60 dark:bg-[#202024] border-zinc-200 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold">{opt.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                        </div>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sektor Industri & Suggestion Chips */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Sektor Industri / Domain Bisnis
                </label>
                <Input
                  placeholder="Contoh: Lifestyle & Studio Grooming, Industrial Logistics"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  leftIcon={<Compass className="w-4 h-4 text-zinc-400" />}
                />
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] text-zinc-400 font-medium">Saran Cepat:</span>
                  {INDUSTRY_SUGGESTIONS.map((sug) => (
                    <Chip
                      key={sug}
                      label={sug}
                      size="xs"
                      variant="zinc"
                      selected={industry.toLowerCase() === sug.toLowerCase()}
                      onClick={() => setIndustry(sug)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Logo Brand & Identitas Visual */}
          <ExpandableCard
            title="2. Logo Brand & Identitas Visual"
            description="Unggah logo resmi entitas. Dilengkapi crop interaktif, rotasi, zoom, filter, dan pratinjau kontras multi-tema."
            icon={<Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
            defaultExpanded={true}
            badge={
              <Badge variant={previewUrl ? "emerald" : "zinc"} size="sm">
                {previewUrl ? "Logo Terpasang" : "Opsional"}
              </Badge>
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-1">
              {/* Left Column: Dropzone (7 cols) */}
              <div className="md:col-span-7 space-y-3">
                <Dropzone
                  variant="dropzone"
                  uploadFolder="clients"
                  accept="image/png,image/svg+xml,image/webp,image/jpeg"
                  maxSizeMB={5}
                  value={previewUrl}
                  onChange={(url) => {
                    setLogoUrl(url);
                    setPreviewUrl(url);
                    setLogoFile(null);
                  }}
                  onFileSelect={handleFileSelect}
                  enableCropper={true}
                  cropShape="rect"
                  cropperTitle="Sesuaikan & Crop Logo Klien"
                  aspectRatioPreview="auto"
                  label="Unggah atau Tarik Berkas Logo"
                  helperText="Format: SVG (vektor), PNG transparan, WebP, JPG (Maks. 5 MB). Mendukung crop & rotasi otomatis."
                />
              </div>

              {/* Right Column: Visual Contrast Inspector & Fallback (5 cols) */}
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    Inspeksi Kontras Latar
                  </span>
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-700">
                    <button
                      type="button"
                      title="Pratinjau Latar Putih (Light Theme)"
                      onClick={() => setPreviewBg("light")}
                      className={`p-1 rounded-md text-xs transition-colors ${
                        previewBg === "light"
                          ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-600 dark:text-white"
                          : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Pratinjau Latar Gelap (Dark Theme)"
                      onClick={() => setPreviewBg("dark")}
                      className={`p-1 rounded-md text-xs transition-colors ${
                        previewBg === "dark"
                          ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-600 dark:text-white"
                          : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Pratinjau Transparan (Checkered Grid)"
                      onClick={() => setPreviewBg("checkered")}
                      className={`p-1 rounded-md text-xs transition-colors ${
                        previewBg === "checkered"
                          ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-600 dark:text-white"
                          : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Preview Box */}
                <div
                  className={`w-full h-44 rounded-xl border border-zinc-200 dark:border-[#27272a] flex items-center justify-center relative overflow-hidden transition-all shadow-xs ${
                    previewBg === "light"
                      ? "bg-white text-zinc-900"
                      : previewBg === "dark"
                      ? "bg-[#0c0d10] text-white"
                      : "bg-[linear-gradient(45deg,#f4f4f5_25%,transparent_25%),linear-gradient(-45deg,#f4f4f5_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f4f4f5_75%),linear-gradient(-45deg,transparent_75%,#f4f4f5_75%)] bg-[size:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] dark:bg-[linear-gradient(45deg,#18191c_25%,transparent_25%),linear-gradient(-45deg,#18191c_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#18191c_75%),linear-gradient(-45deg,transparent_75%,#18191c_75%)]"
                  }`}
                >
                  {previewUrl ? (
                    <div className="flex flex-col items-center justify-center p-3 w-full h-full">
                      <img
                        src={previewUrl}
                        alt={name || "Logo Klien"}
                        className="max-h-28 max-w-[85%] object-contain filter drop-shadow-sm select-none transition-transform hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-400 p-4 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-center mb-2 font-bold text-base text-[#8f663c] dark:text-[#e9bf93] shadow-xs">
                        {name ? name.slice(0, 2).toUpperCase() : "LG"}
                      </div>
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                        Belum Ada Logo
                      </span>
                      <span className="text-[10px] text-zinc-400 mt-0.5">
                        Unggah berkas untuk melihat pratinjau kontras
                      </span>
                    </div>
                  )}

                  {previewUrl && (
                    <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/50 backdrop-blur-xs p-1 rounded-lg">
                      {isSvg ? (
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-purple-500/80 text-white">
                          SVG
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleOpenCropper}
                          title="Sesuaikan & Crop Ulang Logo"
                          className="p-1 rounded-md bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                        >
                          <Crop className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        title="Hapus Logo"
                        className="p-1 rounded-md bg-rose-500/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Buttons underneath preview */}
                {previewUrl && (
                  <div className="flex items-center gap-2">
                    {!isSvg && (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        leftIcon={<Crop className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                        onClick={handleOpenCropper}
                        className="flex-1"
                      >
                        Crop & Sesuaikan Logo
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="danger"
                      size="xs"
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      onClick={handleRemoveLogo}
                      className={isSvg ? "w-full" : "shrink-0"}
                    >
                      Hapus
                    </Button>
                  </div>
                )}

                {/* Manual URL input fallback */}
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Atau Masukkan URL / Path Logo Manual:
                  </label>
                  <Input
                    placeholder="/uploads/clients/logo.svg atau https://..."
                    value={logoUrl}
                    onChange={(e) => {
                      setLogoUrl(e.target.value);
                      if (!logoFile) setPreviewUrl(e.target.value || null);
                    }}
                    className="text-xs"
                    helperText="Mendukung path lokal atau tautan CDN eksternal."
                  />
                </div>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 3: Ruang Lingkup Proyek & Deskripsi */}
          <ExpandableCard
            title="3. Cakupan Rekayasa & Uraian Solusi"
            description="Jelaskan ruang lingkup solusi perangkat lunak atau perancangan sistem yang Anda eksekusi."
            icon={<Layers className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            <div className="space-y-4 pt-1">
              {/* Project Scope */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Ruang Lingkup Proyek (Project Scope)
                </label>
                <Input
                  placeholder="Contoh: Full-Stack Web App, Booking Engine & Digital Identity"
                  value={projectScope}
                  onChange={(e) => setProjectScope(e.target.value)}
                  leftIcon={<Layers className="w-4 h-4 text-zinc-400" />}
                />
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] text-zinc-400 font-medium">Contoh Scope:</span>
                  {SCOPE_SUGGESTIONS.map((scope) => (
                    <Chip
                      key={scope}
                      label={scope}
                      size="xs"
                      variant="zinc"
                      selected={projectScope.toLowerCase() === scope.toLowerCase()}
                      onClick={() => setProjectScope(scope)}
                    />
                  ))}
                </div>
              </div>

              {/* Deskripsi Kolaborasi */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Uraian Kolaborasi & Dampak Solusi
                </label>
                <Textarea
                  rows={4}
                  placeholder="Deskripsikan latar belakang kerjasama, arsitektur yang dibangun, tantangan bisnis yang diselesaikan, atau hasil nyata yang diraih bersama klien ini..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </ExpandableCard>

          {/* Card 4: Linimasa & Durasi Kerjasama */}
          <ExpandableCard
            title="4. Linimasa & Durasi Kerjasama"
            description="Dokumentasikan waktu pelaksanaan proyek atau status kontrak yang masih berlangsung."
            icon={<Calendar className="w-4 h-4 text-sky-500" />}
            defaultExpanded={true}
          >
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DatePicker
                  label="Tanggal Mulai Kerjasama"
                  name="startDate"
                  value={startDate}
                  onChange={setStartDate}
                  placeholder="YYYY-MM atau DD/MM/YYYY"
                  helperText="Tanggal kick-off atau rilis pertama kerjasama."
                />

                <DatePicker
                  label="Tanggal Selesai Kerjasama"
                  name="endDate"
                  value={isOngoing ? "" : endDate}
                  onChange={setEndDate}
                  disabled={isOngoing}
                  placeholder="YYYY-MM atau DD/MM/YYYY"
                  helperText={isOngoing ? "Kerjasama masih aktif berjalan." : "Tanggal serah terima proyek atau kontrak rampung."}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    Kerjasama Masih Aktif / Berjalan (Ongoing)
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Centang jika Anda masih aktif mengelola sistem, maintenance, atau retainership untuk entitas ini.
                  </p>
                </div>
                <Switch
                  checked={isOngoing}
                  onChange={(val: boolean) => {
                    setIsOngoing(val);
                    if (val) setEndDate("");
                  }}
                />
              </div>
            </div>
          </ExpandableCard>
        </div>

        {/* Right Column (4 cols): Publication Settings, Live Portfolio Card Preview, Quality Checklist */}
        <div className="lg:col-span-4 space-y-6">
          {/* Sidebar Card 1: Pengaturan Publikasi & Website */}
          <ExpandableCard
            title="Pengaturan Publikasi & Web"
            description="Konfigurasi visibilitas dan tautan situs resmi."
            icon={<Globe className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <div className="space-y-4 pt-1">
              {/* Featured Switch */}
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    Tampilkan di Portofolio
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Logo & nama klien akan muncul di running strip / showcase About.
                  </p>
                </div>
                <Switch checked={isFeatured} onChange={setIsFeatured} />
              </div>

              {/* Urutan Sort Order */}
              <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]">
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Urutan Tampilan (Sort Order)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                  placeholder="1"
                />
              </div>

              {/* Website URL */}
              <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]">
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Tautan Situs Klien
                </label>
                <Input
                  id="partner-form-website-url"
                  type="url"
                  placeholder="https://client-company.com"
                  value={websiteUrl}
                  onChange={(e) => {
                    setWebsiteUrl(e.target.value);
                    clearError("websiteUrl");
                  }}
                  error={errors.websiteUrl}
                  leftIcon={<Globe className="w-4 h-4 text-zinc-400" />}
                />
                {websiteUrl && (
                  <div className="mt-1.5 flex items-center justify-end">
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      <span>Uji Buka Website</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 2: Pratinjau Kartu Portofolio */}
          <ExpandableCard
            title="Pratinjau Kartu Portofolio"
            description="Tampilan visual entitas di halaman publik."
            icon={<Eye className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
            defaultExpanded={true}
          >
            <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#16171b] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Mode Portofolio
                </span>
                <Badge variant={PARTNER_TYPE_BADGE_VARIANTS[type]} size="sm">
                  {PARTNER_TYPE_LABELS[type]}
                </Badge>
              </div>

              {/* Mini Card Representation */}
              <div className="p-3 rounded-lg bg-white dark:bg-[#1f2024] border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/50 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={name || "Logo"}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="font-bold text-xs text-[#8f663c] dark:text-[#e9bf93]">
                      {name ? name.slice(0, 2).toUpperCase() : "LG"}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    {name || "Nama Klien / Partner"}
                  </h4>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {industry || "Sektor Industri Belum Diisi"}
                  </p>
                  {projectScope && (
                    <p className="text-[10px] text-purple-600 dark:text-purple-400 font-medium truncate mt-0.5">
                      {projectScope}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
                <span>Status Showcase:</span>
                <span className={isFeatured ? "text-amber-500 font-semibold flex items-center gap-1" : "text-zinc-400"}>
                  {isFeatured ? (
                    <>
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      Unggulan Aktif
                    </>
                  ) : (
                    "Standar (Arsip)"
                  )}
                </span>
              </div>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 3: Quality Checklist Portofolio */}
          <ExpandableCard
            title="Kelengkapan Profil Portofolio"
            description={`${completedChecklistCount} dari ${checklist.length} parameter terisi`}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
            badge={
              <Badge variant={completedChecklistCount >= 5 ? "emerald" : "zinc"} size="sm">
                {Math.round((completedChecklistCount / checklist.length) * 100)}%
              </Badge>
            }
          >
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-2 pt-1">
              {checklist.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={item.isDone ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                      {item.isDone ? "✓" : "○"}
                    </span>
                    <span className={item.isDone ? "text-zinc-800 dark:text-zinc-200 font-medium" : ""}>
                      {item.label}
                    </span>
                  </div>
                  {item.required && !item.isDone && (
                    <span className="text-[9px] font-mono text-rose-500 uppercase">Wajib</span>
                  )}
                </li>
              ))}
            </ul>
          </ExpandableCard>
        </div>
      </div>

      {/* Standalone Image Cropper Modal for on-demand cropping */}
      <ImageCropperModal
        isOpen={isCropperOpen}
        imageSrc={cropperRawSrc}
        onClose={() => setIsCropperOpen(false)}
        onCropComplete={handleCropComplete}
        cropShape="rect"
        title="Sesuaikan & Crop Logo Klien"
      />

      {/* Floating Action Bar with Ctrl+S shortcut (when on standalone page) */}
      {!isModal && (
        <AdminFloatingBar
          form="partner-form"
          isLoading={isPending}
          message={
            mode === "create"
              ? "Lengkapi profil klien untuk showcase portofolio"
              : `Perbarui entitas "${name || "Klien"}"`
          }
          description="Tekan Ctrl+S untuk menyimpan perubahan langsung dari mana saja."
          saveLabel={mode === "create" ? "Simpan Klien Baru" : "Simpan Perubahan"}
          onCancel={() => router.push("/admin/clients")}
        />
      )}
    </form>
  );
}
