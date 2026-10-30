"use client";

import React, { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  Button,
  Badge,
  toast,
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
  PARTNER_TYPE_BADGE_VARIANTS,
} from "../types";
import { savePartnerAction } from "../actions";
import {
  PartnerBasicCard,
  INDUSTRY_SUGGESTIONS,
} from "./PartnerBasicCard";
import { PartnerMediaCard } from "./PartnerMediaCard";
import {
  PartnerNarrativeCard,
  SCOPE_SUGGESTIONS,
} from "./PartnerNarrativeCard";
import { PartnerPublishingSidebar } from "./PartnerPublishingSidebar";

export { INDUSTRY_SUGGESTIONS, SCOPE_SUGGESTIONS };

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
                {type}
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
          <PartnerBasicCard
            name={name}
            setName={setName}
            type={type}
            setType={setType}
            industry={industry}
            setIndustry={setIndustry}
            errors={errors}
            clearError={clearError}
          />

          <PartnerMediaCard
            name={name}
            logoUrl={logoUrl}
            setLogoUrl={setLogoUrl}
            logoFile={logoFile}
            setLogoFile={setLogoFile}
            previewUrl={previewUrl}
            setPreviewUrl={setPreviewUrl}
          />

          <PartnerNarrativeCard
            projectScope={projectScope}
            setProjectScope={setProjectScope}
            description={description}
            setDescription={setDescription}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            isOngoing={isOngoing}
            setIsOngoing={setIsOngoing}
          />
        </div>

        {/* Right Column (4 cols): Publication Settings, Live Portfolio Card Preview, Quality Checklist */}
        <PartnerPublishingSidebar
          isFeatured={isFeatured}
          setIsFeatured={setIsFeatured}
          order={order}
          setOrder={setOrder}
          websiteUrl={websiteUrl}
          setWebsiteUrl={setWebsiteUrl}
          errors={errors}
          clearError={clearError}
          type={type}
          previewUrl={previewUrl}
          name={name}
          industry={industry}
          projectScope={projectScope}
          checklist={checklist}
          completedChecklistCount={completedChecklistCount}
        />
      </div>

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

export default PartnerForm;
