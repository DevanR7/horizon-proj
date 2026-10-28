"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users2,
  Calendar,
  Building2,
  MapPin,
  FileText,
  Tag,
  Link as LinkIcon,
  Sparkles,
  ArrowLeft,
  Eye,
  CheckCircle2,
  Clock,
  Layers,
  Star,
  ExternalLink,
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
  CustomSelect,
  SelectOption,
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
import { saveActivityAction } from "../actions";
import { ActivityItem, ACTIVITY_TYPE_OPTIONS, getActivityTypeOptions } from "../types";
import { calculateActivityDuration } from "../utils";
import { formatFormDateValue } from "@/lib/date-utils";

export const TYPE_SELECT_OPTIONS: SelectOption[] = ACTIVITY_TYPE_OPTIONS.filter(
  (o: SelectOption) => o.value !== "ALL"
);

export const ORG_SUGGESTIONS = [
  "Badan Eksekutif Mahasiswa (BEM)",
  "Himpunan Mahasiswa Jurusan (HIMA)",
  "Senat Mahasiswa (SM)",
  "Unit Kegiatan Mahasiswa (UKM)",
  "Komite Seminar & Workshop",
  "Laboratorium Komputer & Riset",
  "Kepanitiaan Masa Bimbingan Mahasiswa (Mabim)",
];

export const ROLE_SUGGESTIONS = [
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

export const ACTIVITY_SKILL_SUGGESTIONS = [
  "Kepemimpinan (Leadership)",
  "Manajemen Tim & Proyek",
  "Public Speaking",
  "Komunikasi Strategis",
  "Negosiasi & Diplomasi",
  "Problem Solving",
  "Event Organizing",
  "Administrasi & Kesekretariatan",
  "Manajemen Waktu",
  "Riset & Analisis",
];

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
  defaultType = "ORGANIZATION",
}: ActivityFormProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [isPending, startTransition] = useTransition();

  const typeOptions = useMemo(() => {
    return getActivityTypeOptions(t).filter((o) => o.value !== "ALL");
  }, [t]);

  // Controlled form state
  const [title, setTitle] = useState(initialActivity?.title || "");
  const [type, setType] = useState(
    initialActivity?.type ||
      (defaultType && defaultType !== "ALL" ? defaultType : "ORGANIZATION")
  );
  const [organization, setOrganization] = useState(
    initialActivity?.organization || ""
  );
  const [role, setRole] = useState(initialActivity?.role || "");
  const [location, setLocation] = useState(initialActivity?.location || "");
  const [startDate, setStartDate] = useState(
    initialActivity?.startDate
      ? formatFormDateValue(initialActivity.startDate)
      : formatFormDateValue(new Date())
  );
  const [endDate, setEndDate] = useState(
    initialActivity?.endDate
      ? formatFormDateValue(initialActivity.endDate)
      : ""
  );
  const [isCurrent, setIsCurrent] = useState(
    initialActivity ? initialActivity.isCurrent : false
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
    initialActivity?.isFeatured || false
  );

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

  const calculatedDuration = calculateActivityDuration(
    startDate,
    endDate,
    isCurrent,
    language
  );

  const { errors, validate, clearError } = useAdminFormValidation(
    activityPageValidationSchema,
    { showToastOnInvalid: true }
  );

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
        const targetId = res.activity?.id ?? (res as any).id ?? initialActivity?.id;
        if (targetId) {
          router.push(`/admin/activities/${targetId}`);
        } else {
          router.push("/admin/activities");
        }
        router.refresh();
      } else {
        toast.error(res.error || t.admin.activities.toastSaveFailed);
      }
    });
  };

  return (
    <form
      id="activity-form"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans"
    >
      {/* 1. Header & Navigation Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb */}
          <AdminBackButton
            href="/admin/activities"
            label={t.admin.activities.breadcrumbList}
            current={mode === "create" ? t.admin.activities.breadcrumbNew : t.admin.activities.breadcrumbEdit}
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {mode === "create"
              ? t.admin.activities.createTitle
              : t.admin.activities.editTitle.replace("{title}", initialActivity?.title || title)}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === "create"
              ? t.admin.activities.createSubtitle
              : t.admin.activities.editSubtitle.replace("{organization}", organization || "organization")}
          </p>
        </div>

        {/* Quick Top Actions: Clean, only show Lihat Detail if in edit mode */}
        {mode === "edit" && initialActivity?.id && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
            <Link href={`/admin/activities/${initialActivity.id}`}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Eye className="w-3.5 h-3.5" />}
              >
                {t.admin.activities.viewDetailBtn}
              </Button>
            </Link>
          </div>
        )}
      </div>

      <AdminFormAlert errors={errors} />

      {/* 2. Main Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* === LEFT COLUMN: Form Fields (8 Cols) === */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Kategori & Identitas Kegiatan (Expandable) */}
          <ExpandableCard
            title={t.admin.activities.tabIdentity}
            description={t.admin.activities.tabIdentityDesc}
            icon={<Users2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            badge={
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
                {t.admin.activities.requiredBadge}
              </span>
            }
            defaultExpanded={true}
          >
            {/* Kategori Kegiatan */}
            <div id="activity-page-type" className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t.admin.activities.fieldCategory} <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                value={type}
                onChange={(val) => {
                  setType(val);
                  clearError("type");
                }}
                options={typeOptions}
              />
              {errors.type && (
                <p className="text-[11px] text-rose-500 mt-1">{errors.type}</p>
              )}
            </div>

            {/* Nama Posisi / Acara */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>
                  {t.admin.activities.fieldTitle} <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {t.admin.activities.charCount.replace("{count}", String(title.length))}
                </span>
              </label>
              <Input
                id="activity-page-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError("title");
                }}
                placeholder={t.admin.activities.fieldTitlePlaceholder}
                error={errors.title}
                required
              />
            </div>

            {/* Organisasi / Kampus Penyelenggara */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>
                  {t.admin.activities.fieldOrg} <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {t.admin.activities.fieldOrgSub}
                </span>
              </label>
              <Input
                id="activity-page-organization"
                value={organization}
                onChange={(e) => {
                  setOrganization(e.target.value);
                  clearError("organization");
                }}
                placeholder={t.admin.activities.fieldOrgPlaceholder}
                leftIcon={<Building2 className="w-4 h-4 text-zinc-400" />}
                error={errors.organization}
                required
              />

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
                  {t.admin.activities.quickOrgSuggestions}
                </span>
                {ORG_SUGGESTIONS.map((sug) => (
                  <Chip
                    key={sug}
                    size="sm"
                    variant="primary"
                    selected={organization.toLowerCase() === sug.toLowerCase()}
                    onClick={() => setOrganization(sug)}
                    label={sug.split(" ")[0]}
                  />
                ))}
              </div>
            </div>

            {/* Peran Spesifik / Jabatan */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t.admin.activities.fieldRole}
              </label>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={t.admin.activities.fieldRolePlaceholder}
              />

              {/* Quick role suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
                  {t.admin.activities.quickRoleSuggestions}
                </span>
                {ROLE_SUGGESTIONS.slice(0, 5).map((sug) => (
                  <Chip
                    key={sug}
                    size="sm"
                    variant="primary"
                    selected={role.toLowerCase() === sug.toLowerCase()}
                    onClick={() => setRole(sug)}
                    label={sug}
                  />
                ))}
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Periode Masa Bakti & Lokasi (Expandable) */}
          <ExpandableCard
            title={t.admin.activities.tabPeriod}
            description={t.admin.activities.tabPeriodDesc}
            icon={<Calendar className="w-4 h-4 text-sky-500" />}
            badge={
              calculatedDuration ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-mono">
                  {calculatedDuration}
                </span>
              ) : undefined
            }
            defaultExpanded={true}
          >
            {/* Toggle Masih Aktif */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>{t.admin.activities.switchCurrentLabel}</span>
                  {isCurrent && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.admin.activities.switchCurrentDesc}
                </span>
              </div>
              <Switch
                checked={isCurrent}
                onChange={(checked) => {
                  setIsCurrent(checked);
                  if (checked) setEndDate("");
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Tanggal Mulai */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.admin.activities.fieldStartDate} <span className="text-rose-500">*</span>
                </label>
                <DatePicker
                  id="activity-page-start-date"
                  value={startDate}
                  onChange={(val) => {
                    setStartDate(val);
                    clearError("startDate");
                  }}
                  error={errors.startDate}
                  placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
                  helperText={
                    language === "en"
                      ? "Manual type (DD/MM/YYYY or MM/YYYY) or pick from calendar."
                      : "Bisa ketik manual (DD/MM/YYYY atau MM/YYYY) atau pilih kalender."
                  }
                  leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
                  required
                />
              </div>

              {/* Tanggal Selesai */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.admin.activities.fieldEndDate}
                </label>
                {isCurrent ? (
                  <div className="h-10 px-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-dashed border-emerald-300 dark:border-emerald-800/40 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{t.admin.activities.activeCurrentNotice}</span>
                  </div>
                ) : (
                  <DatePicker
                    value={endDate}
                    onChange={setEndDate}
                    placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
                    helperText={
                      language === "en"
                        ? "Optional. Leave blank if still ongoing."
                        : "Opsional. Kosongkan jika masih berlangsung."
                    }
                    leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
                  />
                )}
              </div>
            </div>

            {/* Lokasi / Kampus */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t.admin.activities.fieldLocation}
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t.admin.activities.fieldLocationPlaceholder}
                leftIcon={<MapPin className="w-4 h-4 text-zinc-400" />}
              />
            </div>
          </ExpandableCard>

          {/* Card 3: Tanggung Jawab, Uraian Kontribusi & Kompetensi (Expandable + RichTextEditor) */}
          <ExpandableCard
            title={t.admin.activities.tabDesc}
            description={t.admin.activities.tabDescDesc}
            icon={<FileText className="w-4 h-4 text-purple-500" />}
            defaultExpanded={true}
          >
            {/* RichTextEditor for Description */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                  <span>{t.admin.activities.fieldDescription}</span>
                  <span className="text-[11px] font-normal text-zinc-400">
                    {t.admin.activities.fieldDescriptionSub}
                  </span>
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
                placeholder={t.admin.activities.fieldDescriptionPlaceholder}
                minHeight={200}
                maxHeight={750}
                allowDragResize={true}
                headerAction={
                  <InlineAITranslateAssist
                    value={description}
                    onApply={setDescription}
                    fieldType="description"
                  />
                }
                helperText={t.admin.activities.fieldDescriptionHelper}
              />
            </div>

            {/* Skills & Kompetensi */}
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100 dark:border-white/5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>{t.admin.activities.fieldSkills}</span>
                <span className="text-[11px] font-normal text-zinc-400">
                  {t.admin.activities.fieldSkillsSub}
                </span>
              </label>
              <Input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder={t.admin.activities.fieldSkillsPlaceholder}
                leftIcon={<Tag className="w-4 h-4 text-purple-500" />}
              />

              {/* Recommended Skill Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
                  {t.admin.activities.quickSkillSuggestions}
                </span>
                {ACTIVITY_SKILL_SUGGESTIONS.map((sk) => {
                  const isActive = parsedSkills.some(
                    (s) => s.toLowerCase() === sk.toLowerCase()
                  );
                  return (
                    <Chip
                      key={sk}
                      size="sm"
                      variant="purple"
                      selected={isActive}
                      onClick={() => handleAddSkill(sk)}
                      label={sk}
                    />
                  );
                })}
              </div>

              {parsedSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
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

            {/* Tautan Dokumentasi Eksternal */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-100 dark:border-white/5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t.admin.activities.fieldLinkUrl}
              </label>
              <Input
                id="activity-page-link-url"
                type="url"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  clearError("linkUrl");
                }}
                error={errors.linkUrl}
                placeholder={t.admin.activities.fieldLinkUrlPlaceholder}
                leftIcon={<LinkIcon className="w-4 h-4 text-sky-500" />}
              />
            </div>
          </ExpandableCard>
        </div>

        {/* === RIGHT COLUMN: Sidebar (4 Cols) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          {/* Sidebar Card 1: Status & Visibilitas */}
          <ExpandableCard
            title={t.admin.activities.sidebarStatusTitle}
            description={t.admin.activities.sidebarStatusDesc}
            icon={<Sparkles className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            {/* Toggle isFeatured */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{t.admin.activities.switchFeaturedLabel}</span>
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.admin.activities.switchFeaturedDesc}
                </span>
              </div>
              <Switch checked={isFeatured} onChange={setIsFeatured} />
            </div>

            {/* Audit Info (in edit mode) */}
            {mode === "edit" && initialActivity && (
              <div className="pt-2 border-t border-zinc-100 dark:border-white/5 flex flex-col gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <div className="flex items-center justify-between">
                  <span>{t.admin.activities.auditId}</span>
                  <span className="font-mono text-zinc-800 dark:text-zinc-200">
                    #{initialActivity.id}
                  </span>
                </div>
                {initialActivity.createdAt && (
                  <div className="flex items-center justify-between">
                    <span>{t.admin.activities.auditCreated}</span>
                    <span className="font-mono text-zinc-800 dark:text-zinc-200">
                      {new Date(initialActivity.createdAt).toLocaleDateString(
                        language === "en" ? "en-US" : "id-ID",
                        { day: "numeric", month: "short", year: "numeric" }
                      )}
                    </span>
                  </div>
                )}
                {initialActivity.updatedAt && (
                  <div className="flex items-center justify-between">
                    <span>{t.admin.activities.auditUpdated}</span>
                    <span className="font-mono text-zinc-800 dark:text-zinc-200">
                      {new Date(initialActivity.updatedAt).toLocaleDateString(
                        language === "en" ? "en-US" : "id-ID",
                        { day: "numeric", month: "short", year: "numeric" }
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
          </ExpandableCard>

          {/* Sidebar Card 2: Berkas Bukti Dokumen / SK */}
          <ExpandableCard
            title={t.admin.activities.sidebarDocumentTitle}
            description={t.admin.activities.sidebarDocumentDesc}
            icon={<FileText className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            <Dropzone
              label={t.admin.activities.dropzoneLabel}
              helperText={t.admin.activities.dropzoneHelper}
              value={attachmentUrl}
              onChange={(url) => setAttachmentUrl(url || "")}
              uploadFolder="activities"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              maxSizeMB={25}
              variant="dropzone"
            />
          </ExpandableCard>

          {/* Sidebar Card 3: Quality Checklist */}
          <ExpandableCard
            title={t.admin.activities.sidebarChecklistTitle}
            description={t.admin.activities.sidebarChecklistDesc}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
              <li className="flex items-center gap-1.5">
                <span className={title ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                  {title ? "✓" : "○"}
                </span>
                <span>{t.admin.activities.checkTitleFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={
                    organization ? "text-emerald-500 font-bold" : "text-zinc-400"
                  }
                >
                  {organization ? "✓" : "○"}
                </span>
                <span>{t.admin.activities.checkOrgFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={startDate ? "text-emerald-500 font-bold" : "text-zinc-400"}
                >
                  {startDate ? "✓" : "○"}
                </span>
                <span>{t.admin.activities.checkStartDateFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={
                    description ? "text-emerald-500 font-bold" : "text-zinc-400"
                  }
                >
                  {description ? "✓" : "○"}
                </span>
                <span>{t.admin.activities.checkDescFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={skills ? "text-emerald-500 font-bold" : "text-zinc-400"}
                >
                  {skills ? "✓" : "○"}
                </span>
                <span>{t.admin.activities.checkSkillsFilled}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className={
                    attachmentUrl ? "text-emerald-500 font-bold" : "text-zinc-400"
                  }
                >
                  {attachmentUrl ? "✓" : "○"}
                </span>
                <span>{t.admin.activities.checkDocFilled}</span>
              </li>
            </ul>
          </ExpandableCard>
        </div>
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

