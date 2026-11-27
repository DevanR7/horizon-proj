"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Calendar,
  Clock,
  Eye,
  FileText,
} from "lucide-react";
import {
  Button,
  SelectOption,
  toast,
} from "@/components/ui";
import {
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { calculateDuration } from "../utils";
import { saveExperienceAction } from "../actions";
import { useLanguage } from "@/context/LanguageContext";
import { formatFormDateValue } from "@/lib/date-utils";
import { ExperienceBasicCard } from "./ExperienceBasicCard";
import { ExperiencePeriodCard } from "./ExperiencePeriodCard";
import { ExperienceNarrativeCard } from "./ExperienceNarrativeCard";
import { ExperiencePublishingSidebar } from "./ExperiencePublishingSidebar";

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
        icon: <GraduationCap className="w-4 h-4 text-amber-500" />,
      },
      {
        value: "CONTRACT",
        label: t.admin.experience.empContract,
        icon: <Clock className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />,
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
          <ExperienceBasicCard
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedEmploymentType={selectedEmploymentType}
            setSelectedEmploymentType={setSelectedEmploymentType}
            position={position}
            setPosition={setPosition}
            institution={institution}
            setInstitution={setInstitution}
            location={location}
            setLocation={setLocation}
            errors={errors}
            clearError={clearError}
            typeOptions={typeOptions}
            employmentTypeOptions={employmentTypeOptions}
          />

          <ExperiencePeriodCard
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            isCurrent={isCurrent}
            setIsCurrent={setIsCurrent}
            liveDuration={liveDuration}
            errors={errors}
            clearError={clearError}
          />

          <ExperienceNarrativeCard
            description={description}
            setDescription={setDescription}
            position={position}
          />
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <ExperiencePublishingSidebar
          isCurrent={isCurrent}
          selectedType={selectedType}
          selectedEmploymentType={selectedEmploymentType}
          position={position}
          institution={institution}
          location={location}
          startDate={startDate}
          endDate={endDate}
          description={description}
          liveDuration={liveDuration}
          mode={mode}
          initialExperience={initialExperience}
        />
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="experience-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? t.admin.experience.floatingCreateMessage
            : t.admin.experience.floatingEditMessage.replace("{title}", position || "")
        }
        description={t.admin.experience.floatingShortcutHint}
        saveLabel={
          mode === "create" ? t.admin.experience.floatingCreateButton : t.admin.experience.floatingEditButton
        }
        onCancel={() => router.push("/admin/experience")}
      />
    </form>
  );
}

export default ExperienceForm;
