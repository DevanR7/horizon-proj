"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Building,
  MapPin,
  Calendar,
  Clock,
  ArrowLeft,
  Eye,
  Sparkles,
  Info,
  CheckCircle2,
  FileText,
} from "lucide-react";
import {
  Button,
  Input,
  DatePicker,
  CustomSelect,
  SelectOption,
  Badge,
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
import { calculateDuration } from "../utils";
import { saveExperienceAction } from "../actions";
import { useLanguage } from "@/context/LanguageContext";
import { formatFormDateValue } from "@/lib/date-utils";

export interface ExperienceFormData {
  id?: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location?: string | null;
  startDate: Date | string;
  endDate?: Date | string | null;
  isCurrent: boolean;
  description?: string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface ExperienceFormProps {
  initialExperience?: ExperienceFormData;
  mode: "create" | "edit";
}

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
    elementId: "exp-form-position",
  },
  institution: {
    required: true,
    label: "Institusi / Perusahaan / Kampus",
    minLength: 2,
    elementId: "exp-form-institution",
  },
  startDate: {
    required: true,
    label: "Tanggal Mulai",
    elementId: "exp-form-start-date",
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
    elementId: "exp-form-end-date",
  },
};

export function ExperienceForm({ initialExperience, mode }: ExperienceFormProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [isPending, startTransition] = useTransition();

  const typeOptions: SelectOption[] = React.useMemo(
    () => [
      {
        value: "WORK",
        label: t.admin.experience.typeWork,
        icon: <BriefcaseBusiness className="w-4 h-4 text-rose-500" />,
      },
      {
        value: "EDUCATION",
        label: t.admin.experience.typeEducation,
        icon: <GraduationCap className="w-4 h-4 text-sky-500" />,
      },
      {
        value: "ORGANIZATION",
        label: t.admin.experience.typeOrganization,
        icon: <Users className="w-4 h-4 text-amber-500" />,
      },
    ],
    [t]
  );

  const employmentTypeOptions: SelectOption[] = React.useMemo(
    () => [
      {
        value: "FULL_TIME",
        label: t.admin.experience.empFullTime,
        icon: <BriefcaseBusiness className="w-4 h-4 text-emerald-500" />,
      },
      {
        value: "INTERNSHIP",
        label: t.admin.experience.empInternship,
        icon: <Sparkles className="w-4 h-4 text-amber-500" />,
      },
      {
        value: "CONTRACT",
        label: t.admin.experience.empContract,
        icon: <Clock className="w-4 h-4 text-purple-500" />,
      },
      {
        value: "FREELANCE",
        label: t.admin.experience.empFreelance,
        icon: <FileText className="w-4 h-4 text-sky-500" />,
      },
      {
        value: "PART_TIME",
        label: t.admin.experience.empPartTime,
        icon: <Calendar className="w-4 h-4 text-blue-500" />,
      },
    ],
    [t]
  );

  // Form State
  const [selectedType, setSelectedType] = useState<string>(
    initialExperience?.type || "WORK"
  );
  const [selectedEmploymentType, setSelectedEmploymentType] = useState<string>(
    initialExperience?.employmentType || "FULL_TIME"
  );
  const [position, setPosition] = useState(initialExperience?.position || "");
  const [institution, setInstitution] = useState(
    initialExperience?.institution || ""
  );
  const [location, setLocation] = useState(initialExperience?.location || "");
  const [startDate, setStartDate] = useState(
    initialExperience?.startDate
      ? formatFormDateValue(initialExperience.startDate)
      : ""
  );
  const [endDate, setEndDate] = useState(
    initialExperience?.endDate
      ? formatFormDateValue(initialExperience.endDate)
      : ""
  );
  const [isCurrent, setIsCurrent] = useState(
    initialExperience?.isCurrent || false
  );
  const [description, setDescription] = useState(
    initialExperience?.description || ""
  );

  // Modular Form Validation
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(experienceValidationSchema, {
      showToastOnInvalid: true,
    });

  // Live calculated duration
  const liveDuration = calculateDuration(startDate, endDate, isCurrent, language);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      position,
      institution,
      startDate,
      endDate,
      isCurrent,
    });
    if (!isValid) return;

    startTransition(async () => {
      const formData = new FormData();
      if (mode === "edit" && initialExperience?.id) {
        formData.set("id", String(initialExperience.id));
      }
      formData.set("type", selectedType);
      if (selectedType === "WORK") {
        formData.set("employmentType", selectedEmploymentType);
      }
      formData.set("position", position.trim());
      formData.set("institution", institution.trim());
      formData.set("location", location.trim());
      formData.set("startDate", startDate);
      formData.set("endDate", isCurrent ? "" : endDate);
      if (isCurrent) {
        formData.set("isCurrent", "on");
      }
      formData.set("description", description);

      const res = await saveExperienceAction(formData);
      if (res.success) {
        toast.success(
          mode === "create"
            ? language === "en"
              ? `Record "${position}" added to timeline!`
              : `Riwayat "${position}" berhasil ditambahkan ke timeline!`
            : language === "en"
            ? `Changes to "${position}" saved!`
            : `Perubahan "${position}" berhasil disimpan!`
        );
        const targetId = res.id ?? initialExperience?.id;
        if (targetId) {
          router.push(`/admin/experience/${targetId}`);
        } else {
          router.push("/admin/experience");
        }
        router.refresh();
      } else {
        toast.error(
          res.error ||
            (language === "en"
              ? "Failed to save experience record."
              : "Gagal menyimpan riwayat pengalaman.")
        );
      }
    });
  };

  const getTypeTheme = () => {
    switch (selectedType) {
      case "EDUCATION":
        return {
          color: "sky",
          label: t.admin.experience.typeEducation,
          icon: <GraduationCap className="w-5 h-5 text-sky-500" />,
        };
      case "ORGANIZATION":
        return {
          color: "amber",
          label: t.admin.experience.typeOrganization,
          icon: <Users className="w-5 h-5 text-amber-500" />,
        };
      default:
        return {
          color: "rose",
          label: t.admin.experience.typeWork,
          icon: <BriefcaseBusiness className="w-5 h-5 text-rose-500" />,
        };
    }
  };

  const theme = getTypeTheme();

  return (
    <form onSubmit={handleSubmit} noValidate id="experience-form" className="flex flex-col gap-6 max-w-7xl mx-auto pb-16">
      {/* Modular Alert Banner for Incomplete Experience Form */}
      <AdminFormAlert
        errors={errorList}
        onDismiss={clearAllErrors}
        title={language === "en" ? "Incomplete Experience Details" : "Data Pengalaman Belum Lengkap"}
        description={
          language === "en"
            ? "Please review and complete the following fields before saving:"
            : "Silakan periksa dan lengkapi kolom berikut sebelum menyimpan:"
        }
      />

      {/* 1. Header & Navigation Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/experience"
            label={t.admin.experience.breadcrumbList}
            current={mode === "create" ? t.admin.experience.breadcrumbNew : t.admin.experience.breadcrumbEdit}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? t.admin.experience.createTitle
              : `${t.admin.experience.editTitle}: ${initialExperience?.position || position}`}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? t.admin.experience.createSubtitle
              : `${t.admin.experience.editSubtitle} ${initialExperience?.institution || institution}.`}
          </p>
        </div>

        {/* Quick Top Actions */}
        {mode === "edit" && initialExperience?.id && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
            <Link href={`/admin/experience/${initialExperience.id}`}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Eye className="w-3.5 h-3.5" />}
              >
                {t.admin.experience.viewDetailTooltip}
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Primary Form Data (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Identitas & Institusi Pengalaman (Expandable) */}
          <ExpandableCard
            title={t.admin.experience.tabIdentity}
            description={t.admin.experience.tabIdentityDesc}
            icon={<Building className="w-4 h-4 text-purple-500" />}
            badge={
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
                {t.admin.experience.requiredBadge}
              </span>
            }
            defaultExpanded={true}
          >
            {/* Tipe Pengalaman */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>
                  {t.admin.experience.fieldType} <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] text-zinc-400 font-normal">
                  {selectedType}
                </span>
              </label>
              <CustomSelect
                value={selectedType}
                onChange={setSelectedType}
                options={typeOptions}
                placeholder={t.admin.experience.fieldTypePlaceholder}
              />
            </div>

            {/* Employment Type (Only for WORK) */}
            {selectedType === "WORK" && (
              <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-rose-500/5 dark:bg-rose-500/[0.03] border border-rose-500/20">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                    <span>{t.admin.experience.fieldEmploymentType}</span>
                    <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {selectedEmploymentType}
                  </span>
                </label>
                <CustomSelect
                  value={selectedEmploymentType}
                  onChange={setSelectedEmploymentType}
                  options={employmentTypeOptions}
                  placeholder={t.admin.experience.fieldEmploymentType}
                />
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.admin.experience.fieldEmploymentTypeHelper}
                </p>
              </div>
            )}

            {/* Posisi & Institusi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                  <span>
                    {t.admin.experience.fieldPosition} <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] text-zinc-400 font-normal">
                    {position.length}/80
                  </span>
                </label>
                <Input
                  id="exp-form-position"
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
                      ? t.admin.experience.fieldPositionPlaceholderEdu
                      : selectedType === "ORGANIZATION"
                      ? t.admin.experience.fieldPositionPlaceholderOrg
                      : t.admin.experience.fieldPositionPlaceholderWork
                  }
                  helperText={t.admin.experience.fieldPositionHelper}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                  <span>
                    {t.admin.experience.fieldInstitution} <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] text-zinc-400 font-normal">
                    {institution.length}/80
                  </span>
                </label>
                <Input
                  id="exp-form-institution"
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
                      ? t.admin.experience.fieldInstitutionPlaceholderEdu
                      : selectedType === "ORGANIZATION"
                      ? t.admin.experience.fieldInstitutionPlaceholderOrg
                      : t.admin.experience.fieldInstitutionPlaceholderWork
                  }
                  helperText={t.admin.experience.fieldInstitutionHelper}
                />
              </div>
            </div>

            {/* Lokasi */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t.admin.experience.fieldLocation}
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                leftIcon={<MapPin className="w-4 h-4 text-emerald-500" />}
                placeholder={t.admin.experience.fieldLocationPlaceholder}
                helperText={t.admin.experience.fieldLocationHelper}
              />

              {/* Suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-zinc-400">{t.admin.experience.quickSuggestions}</span>
                {LOCATION_SUGGESTIONS.map((sug) => (
                  <Chip
                    key={sug}
                    label={sug}
                    size="xs"
                    prefix="+"
                    variant="zinc"
                    selected={location === sug}
                    onClick={() => setLocation(sug)}
                  />
                ))}
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Periode Waktu & Durasi Karir (Expandable) */}
          <ExpandableCard
            title={t.admin.experience.tabPeriod}
            description={t.admin.experience.tabPeriodDesc}
            icon={<Calendar className="w-4 h-4 text-amber-500" />}
            badge={
              liveDuration ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-300">
                  {liveDuration}
                </span>
              ) : undefined
            }
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DatePicker
                id="exp-form-start-date"
                label={t.admin.experience.startDate}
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
                helperText={
                  language === "en"
                    ? "Type MM/YYYY or select Month & Year from calendar."
                    : "Ketik MM/YYYY atau pilih Bulan & Tahun dari kalender."
                }
              />

              <DatePicker
                id="exp-form-end-date"
                label={t.admin.experience.endDate}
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
                    ? t.admin.experience.endDateDisabledHelper
                    : language === "en"
                    ? "Leave blank if currently ongoing."
                    : "Kosongkan jika masih berlangsung."
                }
              />
            </div>

            {/* Currently Active Switch & Estimated Duration Box */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <Switch
                checked={isCurrent}
                onChange={(val) => {
                  setIsCurrent(val);
                  if (val) clearError("endDate");
                }}
                label={t.admin.experience.currentlyActiveLabel}
                description={t.admin.experience.currentlyActiveDesc}
                color="purple"
              />

              {liveDuration && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 font-medium shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t.admin.experience.estimatedDuration} {liveDuration}</span>
                </span>
              )}
            </div>
          </ExpandableCard>

          {/* Card 3: Narasi Tanggung Jawab & Capaian (Expandable) */}
          <ExpandableCard
            title={t.admin.experience.tabDesc}
            description={t.admin.experience.tabDescDesc}
            icon={<FileText className="w-4 h-4 text-indigo-500" />}
            defaultExpanded={true}
          >
            <div className="flex flex-col gap-2">
              <RichTextEditor
                label={t.admin.experience.fieldDescription}
                name="description"
                value={description}
                onChange={setDescription}
                placeholder={t.admin.experience.fieldDescriptionPlaceholder}
                minHeight={160}
                allowDragResize={true}
                allowExpand={true}
                expandTitle={`${t.admin.experience.fieldDescription}: ${position || ""}`}
                headerAction={
                  <InlineAITranslateAssist
                    value={description}
                    onApply={setDescription}
                    fieldType="description"
                  />
                }
                helperText={t.admin.experience.fieldDescriptionHelper}
              />

              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/15 flex items-start gap-2 text-zinc-600 dark:text-zinc-400 text-xs">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>
                  <strong>{t.admin.experience.tipTitle}</strong> {t.admin.experience.tipContent}
                </span>
              </div>
            </div>
          </ExpandableCard>
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Sidebar Card 1: Penerbitan & Status */}
          <ExpandableCard
            title={t.admin.experience.sidebarStatusTitle}
            description={t.admin.experience.sidebarStatusDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            {/* Active Status Badge Indicator */}
            <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-500" />
                <div>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white block">
                    {t.admin.experience.activityStatusLabel}
                  </span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    {isCurrent ? t.admin.experience.activeDesc : t.admin.experience.completedDesc}
                  </span>
                </div>
              </div>

              {isCurrent ? (
                <Badge variant="emerald" size="sm">
                  {t.admin.experience.activeStatus}
                </Badge>
              ) : (
                <Badge variant="zinc" size="sm">
                  {t.admin.experience.completedStatus}
                </Badge>
              )}
            </div>

            {/* Audit info if edit */}
            {mode === "edit" && initialExperience?.createdAt && (
              <div className="pt-2 border-t border-zinc-100 dark:border-white/5 text-[10px] text-zinc-400 flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>{language === "en" ? "Created:" : "Dibuat:"}</span>
                  <span className="font-mono text-zinc-600 dark:text-zinc-300">
                    {new Date(initialExperience.createdAt).toLocaleDateString(
                      language === "en" ? "en-US" : "id-ID",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>
                {initialExperience.updatedAt && (
                  <div className="flex justify-between">
                    <span>{language === "en" ? "Last updated:" : "Terakhir diperbarui:"}</span>
                    <span className="font-mono text-zinc-600 dark:text-zinc-300">
                      {new Date(initialExperience.updatedAt).toLocaleDateString(
                        language === "en" ? "en-US" : "id-ID",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
          </ExpandableCard>

          {/* Sidebar Card 2: Live Timeline Node Preview */}
          <ExpandableCard
            title={t.admin.experience.sidebarPreviewTitle}
            description={t.admin.experience.sidebarPreviewDesc}
            icon={<Sparkles className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-white/10 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                    {theme.icon}
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 block font-mono">
                      {selectedType}
                      {selectedType === "WORK" && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] bg-rose-500/10 text-rose-600 dark:text-rose-400 font-sans font-medium">
                          {selectedEmploymentType === "INTERNSHIP"
                            ? t.expPage.badgeInternship
                            : selectedEmploymentType === "CONTRACT"
                            ? t.expPage.badgeContract
                            : selectedEmploymentType === "FREELANCE"
                            ? t.expPage.badgeFreelance
                            : selectedEmploymentType === "PART_TIME"
                            ? t.expPage.badgePartTime
                            : t.expPage.badgeFullTime}
                        </span>
                      )}
                    </span>
                    <h4 className="font-bold text-xs text-zinc-900 dark:text-white line-clamp-1">
                      {position || (language === "en" ? "Your Position / Degree" : "Posisi / Gelar Anda")}
                    </h4>
                  </div>
                </div>

                {isCurrent && (
                  <Badge variant="emerald" size="sm">
                    {t.admin.experience.activeStatus}
                  </Badge>
                )}
              </div>

              <div className="text-xs font-medium text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>{institution || (language === "en" ? "Company / Institution Name" : "Nama Perusahaan / Institusi")}</span>
              </div>

              {location && (
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-zinc-400" />
                  <span>{location}</span>
                </div>
              )}

              <div className="pt-2 border-t border-zinc-200/80 dark:border-white/5 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                <span>
                  {startDate
                    ? new Date(startDate).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                        month: "short",
                        year: "numeric",
                      })
                    : language === "en"
                    ? "Start"
                    : "Mulai"}
                  {" - "}
                  {isCurrent
                    ? t.admin.experience.present
                    : endDate
                    ? new Date(endDate).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                        month: "short",
                        year: "numeric",
                      })
                    : language === "en"
                    ? "End"
                    : "Selesai"}
                </span>
                {liveDuration && <span className="font-semibold text-purple-600 dark:text-purple-400">{liveDuration}</span>}
              </div>
            </div>
          </ExpandableCard>

          {/* Sidebar Card 3: Quality Checklist */}
          <ExpandableCard
            title={t.admin.experience.sidebarChecklistTitle}
            description={t.admin.experience.sidebarChecklistDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
              <li className="flex items-center gap-1.5">
                <span className={position ? "text-emerald-500" : "text-zinc-400"}>
                  {position ? "✓" : "○"}
                </span>
                <span>{t.admin.experience.checkPositionFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={institution ? "text-emerald-500" : "text-zinc-400"}>
                  {institution ? "✓" : "○"}
                </span>
                <span>{t.admin.experience.checkInstitutionFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={startDate ? "text-emerald-500" : "text-zinc-400"}>
                  {startDate ? "✓" : "○"}
                </span>
                <span>{t.admin.experience.checkStartDateFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={isCurrent || endDate ? "text-emerald-500" : "text-zinc-400"}>
                  {isCurrent || endDate ? "✓" : "○"}
                </span>
                <span>{t.admin.experience.checkEndDateDefined}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className={description ? "text-emerald-500" : "text-zinc-400"}>
                  {description ? "✓" : "○"}
                </span>
                <span>{t.admin.experience.checkDescriptionFilled}</span>
              </li>
            </ul>
          </ExpandableCard>
        </div>
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="experience-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? t.admin.experience.floatingCreateMessage
            : `${t.admin.experience.floatingEditMessage} ${position || ""}`
        }
        description={t.admin.experience.floatingShortcutHint}
        saveLabel={mode === "create" ? t.admin.experience.floatingCreateButton : t.admin.experience.floatingEditButton}
        onCancel={() => router.push("/admin/experience")}
      />
    </form>
  );
}

export default ExperienceForm;
