"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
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
import { useLanguage } from "@/context/LanguageContext";
import { saveActivityAction } from "../actions";
import { ActivityItem, ACTIVITY_TYPE_OPTIONS, getActivityTypeOptions } from "../types";
import { calculateActivityDuration } from "../utils";
import { formatFormDateValue } from "@/lib/date-utils";
import {
  ActivityBasicCard,
  ORG_SUGGESTIONS,
  ROLE_SUGGESTIONS,
} from "./ActivityBasicCard";
import { ActivityPeriodCard } from "./ActivityPeriodCard";
import {
  ActivityNarrativeCard,
  ACTIVITY_SKILL_SUGGESTIONS,
} from "./ActivityNarrativeCard";
import { ActivityPublishingSidebar } from "./ActivityPublishingSidebar";

export { ORG_SUGGESTIONS, ROLE_SUGGESTIONS, ACTIVITY_SKILL_SUGGESTIONS };

export const TYPE_SELECT_OPTIONS: SelectOption[] = ACTIVITY_TYPE_OPTIONS.filter(
  (o: SelectOption) => o.value !== "ALL"
);

interface ActivityPageValidationForm {
  title: string;
  type: string;
  organization: string;
  startDate: string;
  linkUrl?: string;
}

const activityPageValidationSchema: FormValidationSchema<ActivityPageValidationForm> = {
  title: {
    required: "Nama posisi / peran / acara wajib diisi",
    label: "Nama Posisi / Peran / Acara",
    elementId: "activity-page-title",
  },
  type: {
    required: "Kategori kegiatan wajib dipilih",
    label: "Kategori Kegiatan",
    elementId: "activity-page-type",
  },
  organization: {
    required: "Organisasi / penyelenggara wajib diisi",
    label: "Organisasi / Kampus Penyelenggara",
    elementId: "activity-page-organization",
  },
  startDate: {
    required: "Tanggal mulai wajib diisi",
    label: "Tanggal Mulai",
    elementId: "activity-page-start-date",
  },
  linkUrl: {
    type: "url",
    label: "Tautan Dokumentasi",
    elementId: "activity-page-link-url",
  },
};

export interface ActivityFormData {
  id?: number;
  title: string;
  type: string;
  organization: string;
  role?: string | null;
  location?: string | null;
  startDate: Date | string;
  endDate?: Date | string | null;
  isCurrent: boolean;
  description?: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  skills?: string | null;
  linkUrl?: string | null;
  isFeatured: boolean;
  order?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface ActivityFormProps {
  initialActivity?: ActivityFormData | null;
  mode: "create" | "edit";
  defaultType?: string;
}

export function ActivityForm({
  initialActivity,
  mode,
  defaultType,
}: ActivityFormProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [isPending, startTransition] = useTransition();

  const typeOptions = useMemo(() => getActivityTypeOptions(t), [t]);

  // Form states
  const [title, setTitle] = useState(initialActivity?.title || "");
  const [type, setType] = useState(
    initialActivity?.type || defaultType || "ORGANIZATION"
  );
  const [organization, setOrganization] = useState(
    initialActivity?.organization || ""
  );
  const [role, setRole] = useState(initialActivity?.role || "");
  const [location, setLocation] = useState(initialActivity?.location || "");
  const [startDate, setStartDate] = useState(
    formatFormDateValue(initialActivity?.startDate)
  );
  const [endDate, setEndDate] = useState(
    formatFormDateValue(initialActivity?.endDate)
  );
  const [isCurrent, setIsCurrent] = useState(
    initialActivity?.isCurrent || false
  );
  const [description, setDescription] = useState(
    initialActivity?.description || ""
  );
  const [attachmentUrl, setAttachmentUrl] = useState(
    initialActivity?.attachmentUrl || ""
  );
  const [attachmentName, setAttachmentName] = useState(
    initialActivity?.attachmentName || ""
  );
  const [skills, setSkills] = useState(initialActivity?.skills || "");
  const [linkUrl, setLinkUrl] = useState(initialActivity?.linkUrl || "");
  const [isFeatured, setIsFeatured] = useState(
    initialActivity?.isFeatured ?? false
  );

  // Modular Form Validation
  const { validate, errors, errorList, clearError, clearAllErrors } =
    useAdminFormValidation(activityPageValidationSchema, {
      showToastOnInvalid: true,
    });

  // Calculate live duration
  const calculatedDuration = calculateActivityDuration(
    startDate,
    endDate,
    isCurrent,
    language
  );

  // Parse skills as chips
  const parsedSkills = useMemo(() => {
    if (!skills) return [];
    return skills
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [skills]);

  const handleAddSkill = (skillToAdd: string) => {
    if (parsedSkills.includes(skillToAdd)) {
      const updated = parsedSkills.filter((s) => s !== skillToAdd);
      setSkills(updated.join(", "));
    } else {
      const updated = [...parsedSkills, skillToAdd];
      setSkills(updated.join(", "));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({
      title,
      type,
      organization,
      startDate,
      linkUrl: linkUrl || undefined,
    });
    if (!isValid) return;

    startTransition(async () => {
      const formData = new FormData();
      if (initialActivity?.id) {
        formData.append("id", initialActivity.id.toString());
      }
      formData.append("title", title.trim());
      formData.append("type", type.trim());
      formData.append("organization", organization.trim());
      formData.append("role", role.trim());
      formData.append("location", location.trim());
      formData.append("startDate", startDate);
      if (!isCurrent && endDate) {
        formData.append("endDate", endDate);
      }
      formData.append("isCurrent", isCurrent ? "true" : "false");
      formData.append("description", description);
      formData.append("attachmentUrl", attachmentUrl.trim());
      formData.append("attachmentName", attachmentName.trim());
      formData.append("skills", skills.trim());
      formData.append("linkUrl", linkUrl.trim());
      formData.append("isFeatured", isFeatured ? "true" : "false");

      const res = await saveActivityAction(formData);
      if (res.success) {
        toast.success(
          mode === "create"
            ? t.admin.activities.toastCreated.replace("{title}", title)
            : t.admin.activities.toastUpdated.replace("{title}", title)
        );
        const targetId = res.id ?? initialActivity?.id;
        if (targetId) {
          router.push(`/admin/activities/${targetId}`);
        } else {
          router.push("/admin/activities");
        }
        router.refresh();
      } else {
        toast.error(
          res.error ||
            (language === "en"
              ? "Failed to save activity record."
              : "Gagal menyimpan data kegiatan.")
        );
      }
    });
  };

  return (
    <form
      id="activity-form"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 max-w-7xl mx-auto pb-16"
    >
      {/* Modular Alert Banner for Incomplete Activity Form */}
      <AdminFormAlert
        errors={errorList}
        onDismiss={clearAllErrors}
        title={
          language === "en"
            ? "Incomplete Activity Details"
            : "Data Kegiatan Belum Lengkap"
        }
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
            href="/admin/activities"
            label={t.admin.activities.breadcrumbList}
            current={
              mode === "create"
                ? t.admin.activities.breadcrumbNew
                : t.admin.activities.breadcrumbEdit
            }
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? t.admin.activities.createTitle
              : `${t.admin.activities.editTitle}: ${initialActivity?.title || title}`}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? t.admin.activities.createSubtitle
              : `${t.admin.activities.editSubtitle} ${initialActivity?.organization || organization}.`}
          </p>
        </div>

        {/* Quick Top Actions */}
        {mode === "edit" && initialActivity?.id && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
            <Link href={`/admin/activities/${initialActivity.id}`}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Eye className="w-3.5 h-3.5" />}
              >
                {t.admin.activities.viewDetailTooltip}
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Primary Form Data (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ActivityBasicCard
            type={type}
            setType={setType}
            title={title}
            setTitle={setTitle}
            organization={organization}
            setOrganization={setOrganization}
            role={role}
            setRole={setRole}
            errors={errors}
            clearError={clearError}
            typeOptions={typeOptions}
          />

          <ActivityPeriodCard
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            isCurrent={isCurrent}
            setIsCurrent={setIsCurrent}
            location={location}
            setLocation={setLocation}
            calculatedDuration={calculatedDuration}
            errors={errors}
            clearError={clearError}
          />

          <ActivityNarrativeCard
            description={description}
            setDescription={setDescription}
            skills={skills}
            setSkills={setSkills}
            parsedSkills={parsedSkills}
            handleAddSkill={handleAddSkill}
            linkUrl={linkUrl}
            setLinkUrl={setLinkUrl}
            errors={errors}
            clearError={clearError}
          />
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <ActivityPublishingSidebar
          isFeatured={isFeatured}
          setIsFeatured={setIsFeatured}
          attachmentUrl={attachmentUrl}
          setAttachmentUrl={setAttachmentUrl}
          title={title}
          organization={organization}
          startDate={startDate}
          description={description}
          skills={skills}
          mode={mode}
          initialActivity={initialActivity}
        />
      </div>

      {/* 3. Floating Action Save Bar (with Ctrl+S shortcut) */}
      <AdminFloatingBar
        form="activity-form"
        isLoading={isPending}
        message={
          mode === "create"
            ? t.admin.activities.floatingCreateMessage
            : t.admin.activities.floatingEditMessage.replace("{title}", title || "")
        }
        description={t.admin.activities.floatingShortcutHint}
        saveLabel={
          mode === "create" ? t.admin.activities.floatingCreateButton : t.admin.activities.floatingEditButton
        }
        onCancel={() => router.push("/admin/activities")}
      />
    </form>
  );
}

export default ActivityForm;
