"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Building2,
  Calendar,
  ShieldCheck,
  ExternalLink,
  Tag,
  FileText,
  Sparkles,
  ArrowLeft,
  Eye,
  CheckCircle2,
  Clock,
  Layers,
  Star,
  Copy,
  Check,
  RefreshCw,
  BookOpen,
  Terminal,
  GraduationCap,
} from "lucide-react";
import {
  Button,
  Input,
  DatePicker,
  Dropzone,
  RichTextEditor,
  ExpandableCard,
  Switch,
  Chip,
  toast,
} from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  InlineAITranslateAssist,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { formatFormDateValue } from "@/lib/date-utils";
import { saveCertificationAction } from "../actions";
import { CertificationItem, CredentialType } from "../types";
import { SmartCertificateReaderBanner } from "./SmartCertificateReaderBanner";
import { useCertificateReader } from "@/lib/certificate-reader/useCertificateReader";
import { ExtractedCertificateData } from "@/lib/certificate-reader/types";

export const CERT_CATEGORY_SUGGESTIONS = [
  "Web Development",
  "Cloud & DevOps",
  "Software Architecture",
  "Cybersecurity",
  "Data Science & AI",
  "Mobile Development",
  "Database Engineering",
  "Professional Accreditation",
  "Language Proficiency",
  "Academic & Honors",
  "UI/UX Design",
];

export const CERT_ISSUER_SUGGESTIONS = [
  "Amazon Web Services (AWS)",
  "Google Cloud Platform (GCP)",
  "Microsoft Azure",
  "Dicoding Indonesia",
  "Educational Testing Service (ETS)",
  "Badan Nasional Sertifikasi Profesi (BNSP)",
  "Coursera / Meta",
  "freeCodeCamp",
  "Linux Foundation",
  "Oracle Corporation",
  "Universitas / Institusi Pendidikan",
];

export interface CertificationFormData {
  id?: number;
  type?: CredentialType;
  name: string;
  issuer: string;
  issueDate: Date | string;
  expiryDate?: Date | string | null;
  doesNotExpire: boolean;
  credentialId?: string | null;
  credentialUrl?: string | null;
  fileUrl?: string | null;
  category?: string | null;
  skills?: string | null;
  description?: string | null;
  isFeatured: boolean;
  order?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface CertificationFormProps {
  initialCertification?: CertificationFormData | null;
  mode: "create" | "edit";
}

const certValidationSchema: FormValidationSchema = {
  name: {
    required: true,
    label: "Nama Sertifikasi",
    minLength: 2,
    elementId: "cert-form-name",
  },
  issuer: {
    required: true,
    label: "Lembaga Penerbit",
    minLength: 2,
    elementId: "cert-form-issuer",
  },
  issueDate: {
    required: true,
    label: "Tanggal Terbit",
    elementId: "cert-issue-date",
  },
  expiryDate: {
    required: false,
    label: "Masa Berlaku",
    dependsOn: (values: any) => !values?.doesNotExpire,
    custom: (val, allValues) => {
      if (!allValues?.doesNotExpire && (!val || !String(val).trim())) {
        return "Tanggal kedaluwarsa wajib diisi jika sertifikasi tidak berlaku selamanya";
      }
      return null;
    },
  },
  credentialUrl: {
    type: "url",
    label: "URL Verifikasi Online",
    elementId: "cert-form-credential-url",
  },
};

export function CertificationForm({
  initialCertification,
  mode,
}: CertificationFormProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;

  const [isPending, startTransition] = useTransition();

  // Controlled form state
  const [type, setType] = useState<CredentialType>(
    initialCertification?.type || "CERTIFICATION"
  );
  const [name, setName] = useState(initialCertification?.name || "");
  const [issuer, setIssuer] = useState(initialCertification?.issuer || "");
  const [category, setCategory] = useState(
    initialCertification?.category || "Web Development"
  );
  const [issueDate, setIssueDate] = useState(
    initialCertification?.issueDate
      ? formatFormDateValue(initialCertification.issueDate)
      : formatFormDateValue(new Date())
  );
  const [expiryDate, setExpiryDate] = useState(
    initialCertification?.expiryDate
      ? formatFormDateValue(initialCertification.expiryDate)
      : ""
  );
  const [doesNotExpire, setDoesNotExpire] = useState(
    initialCertification ? initialCertification.doesNotExpire : true
  );
  const [credentialId, setCredentialId] = useState(
    initialCertification?.credentialId || ""
  );
  const [credentialUrl, setCredentialUrl] = useState(
    initialCertification?.credentialUrl || ""
  );
  const [fileUrl, setFileUrl] = useState(initialCertification?.fileUrl || "");
  const [skills, setSkills] = useState(initialCertification?.skills || "");
  const [description, setDescription] = useState(
    initialCertification?.description || ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialCertification?.isFeatured || false
  );
  const [copiedId, setCopiedId] = useState(false);

  // Modular Form Validation
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(certValidationSchema, {
      showToastOnInvalid: true,
    });

  // Auto-Fill Smart Certificate Reader state
  const [autoReadOnUpload, setAutoReadOnUpload] = useState(true);
  const [highlightedFields, setHighlightedFields] = useState<string[]>([]);
  const {
    readDocument,
    isReading: isSidebarReading,
    progress: sidebarProgress,
  } = useCertificateReader();

  const handleApplyExtractedData = (
    data: ExtractedCertificateData,
    uploadedUrl?: string
  ) => {
    if (data.type) setType(data.type);
    if (data.name) setName(data.name);
    if (data.issuer) setIssuer(data.issuer);
    if (data.category) setCategory(data.category);
    if (data.issueDate) setIssueDate(data.issueDate);
    if (data.expiryDate) {
      setExpiryDate(data.expiryDate);
      setDoesNotExpire(false);
    } else if (data.doesNotExpire) {
      setExpiryDate("");
      setDoesNotExpire(true);
    }
    if (data.credentialId) setCredentialId(data.credentialId);
    if (data.credentialUrl) setCredentialUrl(data.credentialUrl);
    if (data.skills) setSkills(data.skills);
    if (data.description) setDescription(data.description);
    if (uploadedUrl || data.fileUrl) {
      setFileUrl(uploadedUrl || data.fileUrl || "");
    }

    setHighlightedFields(data.detectedFields || []);
    setTimeout(() => {
      setHighlightedFields([]);
    }, 6000);
  };

  const handleSidebarFileSelect = async (file: File | null) => {
    if (!file || !autoReadOnUpload) return;
    const extracted = await readDocument(file);
    if (extracted) {
      handleApplyExtractedData(extracted);
      toast.success(
        "✨ Berkas sertifikat berhasil dibaca! Formulir telah terisi otomatis (belum tersimpan).",
        { duration: 5000 }
      );
    }
  };

  // Skill tags parsing
  const parsedSkills = skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (parsedSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills(
        parsedSkills
          .filter((s) => s.toLowerCase() !== trimmed.toLowerCase())
          .join(", ")
      );
    } else {
      setSkills([...parsedSkills, trimmed].join(", "));
    }
  };

  const handleCopyId = () => {
    if (!credentialId) return;
    navigator.clipboard.writeText(credentialId);
    setCopiedId(true);
    toast.success(cT.copyIdSuccessToast.replace("{id}", credentialId));
    setTimeout(() => setCopiedId(false), 2000);
  };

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

    startTransition(async () => {
      const formData = new FormData();
      if (initialCertification?.id) {
        formData.append("id", initialCertification.id.toString());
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
      formData.append("fileUrl", fileUrl.trim());
      formData.append("skills", skills.trim());
      formData.append("description", description);
      formData.append("isFeatured", isFeatured ? "true" : "false");

      const res = await saveCertificationAction(formData);
      if (res.success) {
        toast.success(
          mode === "create"
            ? cT.toastCreated
            : cT.toastUpdated
        );
        const targetId = res.certification?.id ?? (res as any).id ?? initialCertification?.id;
        if (targetId) {
          router.push(`/admin/certifications/${targetId}`);
        } else {
          router.push("/admin/certifications");
        }
        router.refresh();
      } else {
        toast.error(res.error || cT.toastSaveFailed);
      }
    });
  };

  return (
    <form
      id="cert-form"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans"
    >
      {/* 1. Header & Navigation Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/certifications"
            label={cT.breadcrumbList}
            current={
              mode === "create"
                ? cT.breadcrumbNew
                : cT.breadcrumbEdit
            }
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? cT.createTitle
              : cT.editTitle.replace("{name}", initialCertification?.name || name)}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? cT.createSubtitle
              : cT.editSubtitle.replace("{issuer}", issuer || (language === "en" ? "institution" : "institusi"))}
          </p>
        </div>

        {/* Quick Top Actions: Clean, only show View Details if in edit mode */}
        {mode === "edit" && initialCertification?.id && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
            <Link href={`/admin/certifications/${initialCertification.id}`}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Eye className="w-3.5 h-3.5" />}
              >
                {cT.viewDetailBtn}
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Modular Alert Banner for Incomplete Form */}
      <AdminFormAlert
        errors={errorList}
        onDismiss={clearAllErrors}
        title="Formulir Sertifikasi Belum Lengkap"
        description="Periksa dan lengkapi kolom-kolom berikut sebelum menyimpan data:"
      />

      {/* Smart Certificate Reader Hero Banner */}
      <SmartCertificateReaderBanner
        onDataExtracted={handleApplyExtractedData}
        currentFileUrl={fileUrl}
      />

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Form Fields (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Informasi Pokok Sertifikasi (Expandable) */}
          <ExpandableCard
            title={cT.tabBasic}
            description={cT.tabBasicDesc}
            icon={<Award className="w-4 h-4 text-purple-500" />}
            badge={
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
                {cT.requiredBadge}
              </span>
            }
            defaultExpanded={true}
          >
            {/* Tipe Kredensial & Pembelajaran */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>
                  {cT.fieldType} <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {cT.fieldTypeDesc}
                </span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    id: "CERTIFICATION" as const,
                    label: cT.typeCertification,
                    icon: Award,
                    color: "text-purple-600 dark:text-purple-400",
                    borderActive: "border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300",
                  },
                  {
                    id: "COURSE" as const,
                    label: cT.typeCourse,
                    icon: BookOpen,
                    color: "text-sky-600 dark:text-sky-400",
                    borderActive: "border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300",
                  },
                  {
                    id: "BOOTCAMP" as const,
                    label: cT.typeBootcamp,
                    icon: Terminal,
                    color: "text-emerald-600 dark:text-emerald-400",
                    borderActive: "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                  },
                  {
                    id: "WORKSHOP" as const,
                    label: cT.typeWorkshop,
                    icon: GraduationCap,
                    color: "text-amber-600 dark:text-amber-400",
                    borderActive: "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                  },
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
                        }
                      }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        isSelected
                          ? `${item.borderActive} shadow-xs font-semibold`
                          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      <Icon className={`w-5 h-5 mb-1.5 ${item.color}`} />
                      <span className="text-[11px] font-medium">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nama Sertifikasi */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>
                  {cT.fieldName} <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {cT.charCount.replace("{current}", String(name.length))}
                </span>
              </label>
              <Input
                id="cert-form-name"
                placeholder={cT.fieldNamePlaceholder}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                error={errors.name}
                required
                leftIcon={<Award className="w-4 h-4 text-purple-500" />}
              />
            </div>

            {/* Lembaga Penerbit & Saran */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {cT.fieldIssuer} <span className="text-rose-500">*</span>
              </label>
              <Input
                id="cert-form-issuer"
                placeholder={cT.fieldIssuerPlaceholder}
                value={issuer}
                onChange={(e) => {
                  setIssuer(e.target.value);
                  clearError("issuer");
                }}
                error={errors.issuer}
                required
                leftIcon={<Building2 className="w-4 h-4 text-sky-500" />}
              />

              {/* Suggestions chips */}
              <div className="flex flex-col gap-1 mt-1">
                <span className="text-[10px] text-zinc-400 font-medium">
                  {cT.issuerSuggestions}
                </span>
                <div className="flex flex-wrap gap-1">
                  {CERT_ISSUER_SUGGESTIONS.slice(0, 5).map((item) => (
                    <Chip
                      key={item}
                      label={item.split(" ")[0]}
                      size="xs"
                      variant="primary"
                      selected={issuer.toLowerCase() === item.toLowerCase()}
                      onClick={() => {
                        setIssuer(item);
                        clearError("issuer");
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Kategori Spesialisasi & Saran */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {cT.fieldCategory}
              </label>
              <Input
                placeholder={cT.fieldCategoryPlaceholder}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                leftIcon={<Layers className="w-4 h-4 text-amber-500" />}
              />

              {/* Category chips */}
              <div className="flex flex-col gap-1 mt-1">
                <span className="text-[10px] text-zinc-400 font-medium">
                  {cT.categorySuggestions}
                </span>
                <div className="flex flex-wrap gap-1">
                  {CERT_CATEGORY_SUGGESTIONS.slice(0, 6).map((cat) => (
                    <Chip
                      key={cat}
                      label={cat}
                      size="xs"
                      variant="purple"
                      selected={category.toLowerCase() === cat.toLowerCase()}
                      onClick={() => setCategory(cat)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Periode Terbit & Masa Berlaku (Expandable) */}
          <ExpandableCard
            title={cT.tabPeriod}
            description={cT.tabPeriodDesc}
            icon={<Calendar className="w-4 h-4 text-sky-500" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DatePicker
                id="cert-issue-date"
                label={cT.fieldIssueDate}
                name="issueDate"
                value={issueDate}
                onChange={(val) => {
                  setIssueDate(val);
                  clearError("issueDate");
                }}
                error={errors.issueDate}
                required
                leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
                placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
                helperText={cT.fieldIssueDateHelper}
              />

              <DatePicker
                label={cT.fieldExpiryDate}
                name="expiryDate"
                value={doesNotExpire ? "" : expiryDate}
                onChange={(val) => {
                  setExpiryDate(val);
                  clearError("expiryDate");
                }}
                error={errors.expiryDate}
                disabled={doesNotExpire}
                leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
                placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
                helperText={
                  doesNotExpire
                    ? cT.fieldExpiryDateHelperLifetime
                    : cT.fieldExpiryDateHelperActive
                }
              />
            </div>

            {/* Switch: Berlaku Selamanya */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3">
              <Switch
                checked={doesNotExpire}
                onChange={(val) => {
                  setDoesNotExpire(val);
                  if (val) clearError("expiryDate");
                }}
                label={cT.switchLifetimeLabel}
                description={cT.switchLifetimeDesc}
                color="emerald"
                icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              />
            </div>
          </ExpandableCard>

          {/* Card 3: Bukti Kredensial & Tautan Verifikasi (Expandable) */}
          <ExpandableCard
            title={cT.tabVerification}
            description={cT.tabVerificationDesc}
            icon={<ShieldCheck className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {cT.fieldCredentialId}
                  </label>
                  {credentialId && (
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {copiedId ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{cT.copyId}</span>
                    </button>
                  )}
                </div>
                <Input
                  placeholder={cT.fieldCredentialIdPlaceholder}
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  leftIcon={<ShieldCheck className="w-4 h-4 text-emerald-500" />}
                  helperText={cT.fieldCredentialIdHelper}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {cT.fieldCredentialUrl}
                  </label>
                  {credentialUrl && (
                    <a
                      href={credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      <span>{cT.testLink}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
                <Input
                  id="cert-form-credential-url"
                  placeholder={cT.fieldCredentialUrlPlaceholder}
                  value={credentialUrl}
                  onChange={(e) => {
                    setCredentialUrl(e.target.value);
                    clearError("credentialUrl");
                  }}
                  error={errors.credentialUrl}
                  leftIcon={<ExternalLink className="w-4 h-4 text-purple-500" />}
                  helperText={cT.fieldCredentialUrlHelper}
                />
              </div>
            </div>
          </ExpandableCard>

          {/* Card 4: Tag Skill & Ringkasan Kompetensi (Expandable + RichTextEditor) */}
          <ExpandableCard
            title={cT.tabSkills}
            description={cT.tabSkillsDesc}
            icon={<Tag className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            {/* Tag Skill Inputs */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {cT.fieldSkills}
              </label>
              <Input
                placeholder={cT.fieldSkillsPlaceholder}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                leftIcon={<Tag className="w-4 h-4 text-indigo-500" />}
                helperText={cT.fieldSkillsHelper}
              />

              {/* Active Badges Preview */}
              {parsedSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedSkills.map((sk, idx) => (
                    <Chip
                      key={idx}
                      label={sk}
                      size="sm"
                      variant="purple"
                      selected={true}
                      onRemove={() => handleAddSkill(sk)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* RichTextEditor for Description / Syllabus */}
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {cT.fieldDescription}
                </label>
                <InlineAITranslateAssist
                  value={description}
                  onApply={setDescription}
                  fieldType="description"
                />
              </div>
              <RichTextEditor
                value={description}
                onChange={setDescription}
                placeholder={cT.fieldDescriptionPlaceholder}
                minHeight={180}
                maxHeight={400}
                allowDragResize={true}
                headerAction={
                  <InlineAITranslateAssist
                    value={description}
                    onApply={setDescription}
                    fieldType="description"
                  />
                }
                helperText={cT.fieldDescriptionHelper}
              />
            </div>
          </ExpandableCard>
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Sidebar Card 1: Status & Visibilitas */}
          <ExpandableCard
            title={cT.sidebarStatusTitle}
            description={cT.sidebarStatusDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            {/* Featured Switch */}
            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <Switch
                checked={isFeatured}
                onChange={setIsFeatured}
                label={cT.switchFeaturedLabel}
                description={cT.switchFeaturedDesc}
                color="amber"
                icon={
                  <Star
                    className={`w-4 h-4 ${
                      isFeatured
                        ? "fill-amber-500 text-amber-500"
                        : "text-zinc-400"
                    }`}
                  />
                }
              />
            </div>

            {/* Audit info if edit */}
            {mode === "edit" && initialCertification?.createdAt && (
              <div className="pt-2 border-t border-zinc-100 dark:border-white/5 text-[10px] text-zinc-400 flex flex-col gap-1 font-mono">
                <div className="flex justify-between">
                  <span>{cT.auditCreated}</span>
                  <span className="text-zinc-600 dark:text-zinc-300">
                    {new Date(
                      initialCertification.createdAt
                    ).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {initialCertification.updatedAt && (
                  <div className="flex justify-between">
                    <span>{cT.auditUpdated}</span>
                    <span className="text-zinc-600 dark:text-zinc-300">
                      {new Date(
                        initialCertification.updatedAt
                      ).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
              </div>
            )}
          </ExpandableCard>

          {/* Sidebar Card 2: Berkas Dokumen Sertifikat */}
          <ExpandableCard
            title={cT.sidebarDocumentTitle}
            description={cT.sidebarDocumentDesc}
            icon={<FileText className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            {/* Auto-read toggle */}
            <div className="p-2.5 rounded-xl bg-purple-500/5 border border-purple-500/20 mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {cT.readerAutoReadToggle}
                </span>
              </div>
              <Switch
                checked={autoReadOnUpload}
                onChange={setAutoReadOnUpload}
                color="purple"
                size="sm"
              />
            </div>

            <Dropzone
              label={cT.dropzoneLabel}
              helperText={cT.dropzoneHelper}
              value={fileUrl}
              onChange={(url) => setFileUrl(url || "")}
              onFileSelect={handleSidebarFileSelect}
              uploadFolder="certificates"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              maxSizeMB={25}
              variant="dropzone"
            />

            {isSidebarReading && (
              <div className="mt-2.5 p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs flex items-center gap-2 text-purple-700 dark:text-purple-300 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span className="font-medium">
                  {sidebarProgress.message || "Memindai dokumen & membaca kredensial..."}
                </span>
              </div>
            )}
          </ExpandableCard>

          {/* Sidebar Card 3: Quality Checklist */}
          <ExpandableCard
            title={cT.sidebarChecklistTitle}
            description={cT.sidebarChecklistDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
              <li className="flex items-center gap-1.5">
                <span className={name ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {name ? "✓" : "○"}
                </span>
                <span>{cT.checkNameFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={issuer ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {issuer ? "✓" : "○"}
                </span>
                <span>{cT.checkIssuerFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={issueDate ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {issueDate ? "✓" : "○"}
                </span>
                <span>{cT.checkIssueDateFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={credentialId || credentialUrl ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {credentialId || credentialUrl ? "✓" : "○"}
                </span>
                <span>{cT.checkVerificationFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={fileUrl ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {fileUrl ? "✓" : "○"}
                </span>
                <span>{cT.checkDocumentFilled}</span>
              </li>
            </ul>
          </ExpandableCard>
        </div>
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="cert-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? cT.floatingCreateMessage
            : cT.floatingEditMessage.replace("{name}", name || (language === "en" ? "Certification" : "Sertifikasi"))
        }
        description={cT.floatingShortcutHint}
        saveLabel={
          mode === "create"
            ? cT.floatingCreateButton
            : cT.floatingEditButton
        }
        onCancel={() => router.push("/admin/certifications")}
      />
    </form>
  );
}

export default CertificationForm;
