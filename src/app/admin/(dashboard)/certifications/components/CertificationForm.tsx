"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, Eye } from "lucide-react";
import { Button, toast } from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { formatFormDateValue } from "@/lib/date-utils";
import { saveCertificationAction } from "../actions";
import { CredentialType } from "../types";
import { SmartCertificateReaderBanner } from "./SmartCertificateReaderBanner";
import { useCertificateReader } from "@/lib/certificate-reader/useCertificateReader";
import { ExtractedCertificateData } from "@/lib/certificate-reader/types";

// Modular Form Sub-Components
import { CertBasicCard } from "./CertBasicCard";
import { CertPeriodCard } from "./CertPeriodCard";
import { CertVerificationCard } from "./CertVerificationCard";
import { CertSkillsNarrativeCard } from "./CertSkillsNarrativeCard";
import { CertPublishingSidebar } from "./CertPublishingSidebar";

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
        toast.success(mode === "create" ? cT.toastCreated : cT.toastUpdated);
        const targetId =
          res.certification?.id ?? (res as any).id ?? initialCertification?.id;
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
          <AdminBackButton
            href="/admin/certifications"
            label={cT.breadcrumbList}
            current={mode === "create" ? cT.breadcrumbNew : cT.breadcrumbEdit}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? cT.createTitle
              : cT.editTitle.replace("{name}", initialCertification?.name || name)}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? cT.createSubtitle
              : cT.editSubtitle.replace(
                  "{issuer}",
                  issuer || (language === "en" ? "institution" : "institusi")
                )}
          </p>
        </div>

        {/* Quick Top Actions: View Details if in edit mode */}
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
          {/* Card 1: Informasi Pokok Sertifikasi */}
          <CertBasicCard
            type={type}
            setType={setType}
            setDoesNotExpire={setDoesNotExpire}
            setExpiryDate={setExpiryDate}
            name={name}
            setName={setName}
            issuer={issuer}
            setIssuer={setIssuer}
            category={category}
            setCategory={setCategory}
            errors={errors}
            clearError={clearError}
          />

          {/* Card 2: Periode Terbit & Masa Berlaku */}
          <CertPeriodCard
            issueDate={issueDate}
            setIssueDate={setIssueDate}
            expiryDate={expiryDate}
            setExpiryDate={setExpiryDate}
            doesNotExpire={doesNotExpire}
            setDoesNotExpire={setDoesNotExpire}
            errors={errors}
            clearError={clearError}
          />

          {/* Card 3: Bukti Kredensial & Tautan Verifikasi */}
          <CertVerificationCard
            credentialId={credentialId}
            setCredentialId={setCredentialId}
            credentialUrl={credentialUrl}
            setCredentialUrl={setCredentialUrl}
            copiedId={copiedId}
            onCopyId={handleCopyId}
            errors={errors}
            clearError={clearError}
          />

          {/* Card 4: Tag Skill & Ringkasan Kompetensi */}
          <CertSkillsNarrativeCard
            skills={skills}
            setSkills={setSkills}
            parsedSkills={parsedSkills}
            onAddSkill={handleAddSkill}
            description={description}
            setDescription={setDescription}
          />
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <CertPublishingSidebar
          mode={mode}
          initialCertification={initialCertification}
          isFeatured={isFeatured}
          setIsFeatured={setIsFeatured}
          autoReadOnUpload={autoReadOnUpload}
          setAutoReadOnUpload={setAutoReadOnUpload}
          fileUrl={fileUrl}
          setFileUrl={setFileUrl}
          onFileSelect={handleSidebarFileSelect}
          isSidebarReading={isSidebarReading}
          sidebarProgress={sidebarProgress}
          name={name}
          issuer={issuer}
          issueDate={issueDate}
          credentialId={credentialId}
          credentialUrl={credentialUrl}
        />
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="cert-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? cT.floatingCreateMessage
            : cT.floatingEditMessage.replace(
                "{name}",
                name || (language === "en" ? "Certification" : "Sertifikasi")
              )
        }
        description={cT.floatingShortcutHint}
        saveLabel={
          mode === "create" ? cT.floatingCreateButton : cT.floatingEditButton
        }
        onCancel={() => router.push("/admin/certifications")}
      />
    </form>
  );
}

export default CertificationForm;
