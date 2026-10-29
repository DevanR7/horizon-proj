import { sanitizeHtml } from "@/lib/sanitize";
"use client";

import React, { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Cpu,
  Layers,
  FileText,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Eye,
  Hash,
  AlertCircle,
  HelpCircle,
  Info,
} from "lucide-react";
import {
  Button,
  Input,
  CustomSelect,
  toast,
  ExpandableCard,
  RichTextEditor,
} from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
  AdminBackButton,
  InlineAITranslateAssist,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import { pillarIconOptions, renderPillarOrStepIcon } from "./iconMap";
import { savePillarAction } from "../actions";

const PILLAR_PRESETS = [
  {
    title: "Systems & Business Workflow Analysis",
    description: "<p>Dekomposisi proses bisnis kompleks menjadi alur kerja terstruktur (BPMN), perancangan relasi data efisien, dan eliminasi bottleneck operasional.</p>",
    specs: "Workflow Modeling, ERD & Data Architecture, Process Optimization",
    iconName: "Cpu",
  },
  {
    title: "Modern Web & Application Engineering",
    description: "<p>Pembangunan platform web responsif dan skalabel dengan arsitektur bersih, performa cepat, dan standar keamanan produksi teruji.</p>",
    specs: "Full-Stack Next.js & Laravel, Type-Safe Contracts, Sub-Second Speed",
    iconName: "Code",
  },
  {
    title: "Data-Driven Marketing & Growth Strategy",
    description: "<p>Perancangan funnel konversi, eksekusi iklan digital berbayar (Meta/Google), dan optimasi performa kampanye berbasis analitik nyata.</p>",
    specs: "Funnel Architecture, ROAS Optimization, Conversion Tracking",
    iconName: "Zap",
  },
  {
    title: "Creative Direction & Content Systems",
    description: "<p>Membangun identitas merek yang kohesif, desain antarmuka pengguna UI/UX interaktif, serta produksi materi kreatif berdaya pikat tinggi.</p>",
    specs: "UI/UX Design Systems, Visual Storytelling, Multimedia Production",
    iconName: "Layers",
  },
];

interface PillarFormProps {
  initialData?: PillarItem;
  isEdit?: boolean;
}

interface PillarPageValidationForm {
  title: string;
  description: string;
}

const pillarPageValidationSchema: FormValidationSchema<PillarPageValidationForm> = {
  title: {
    required: "Judul pilar kapabilitas wajib diisi",
    label: "Judul Pilar",
    elementId: "pillar-page-title",
  },
  description: {
    required: "Deskripsi naratif wajib diisi",
    label: "Deskripsi Naratif",
    elementId: "pillar-page-desc",
  },
};

export function PillarForm({ initialData, isEdit = false }: PillarFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [specs, setSpecs] = useState(initialData?.specs || "");
  const [iconName, setIconName] = useState(initialData?.iconName || "Cpu");
  const [order, setOrder] = useState(initialData?.order ?? 1);

  const [hasChanges, setHasChanges] = useState(false);

  const { errors, validate, clearError } = useAdminFormValidation(
    pillarPageValidationSchema,
    { showToastOnInvalid: true }
  );

  useEffect(() => {
    if (initialData) {
      const changed =
        title !== (initialData.title || "") ||
        description !== (initialData.description || "") ||
        specs !== (initialData.specs || "") ||
        iconName !== (initialData.iconName || "Cpu") ||
        order !== (initialData.order ?? 1);
      setHasChanges(changed);
    } else {
      const changed =
        Boolean(title) ||
        Boolean(description) ||
        Boolean(specs) ||
        iconName !== "Cpu" ||
        order !== 1;
      setHasChanges(changed);
    }
  }, [title, description, specs, iconName, order, initialData]);

  // Apply preset
  const handleApplyPreset = (preset: (typeof PILLAR_PRESETS)[0]) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setSpecs(preset.specs);
    setIconName(preset.iconName);
    toast.success(sDict.toastPresetApplied.replace("{title}", preset.title));
  };

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [title, description, specs, iconName, order]);

  const handleSave = () => {
    const isValid = validate({
      title,
      description: description === "<p></p>" ? "" : description,
    });
    if (!isValid) return;

    startTransition(async () => {
      const formData = new FormData();
      if (initialData?.id) {
        formData.set("id", initialData.id.toString());
      }
      formData.set("title", title.trim());
      formData.set("description", description.trim());
      formData.set("specs", specs.trim());
      formData.set("iconName", iconName);
      formData.set("order", order.toString());

      const res = await savePillarAction(formData);
      if (res.success) {
        toast.success(
          isEdit ? sDict.toastPillarUpdated : sDict.toastPillarCreated
        );
        const targetId = res.id ?? initialData?.id;
        if (targetId) {
          router.push(`/admin/pillars-process/pillars/${targetId}`);
        } else {
          router.push("/admin/pillars-process");
        }
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastPillarSaveFailed);
      }
    });
  };

  // Completion checklist items
  const checklist = [
    { label: sDict.checkTitleFilled, done: title.trim().length > 3 },
    {
      label: sDict.checkDescComplete,
      done: description.trim().length > 20 && description !== "<p></p>",
    },
    { label: sDict.checkSpecsFilled, done: specs.trim().length > 5 },
    { label: sDict.checkIconChosen, done: Boolean(iconName) },
  ];
  const completedCount = checklist.filter((c) => c.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  // Parse specs into list for preview
  const specList = specs
    ? specs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="flex flex-col gap-6 font-sans pb-32">
      {/* 1. Header with Breadcrumb */}
      <div className="flex flex-col gap-2">
        <AdminBackButton
          href="/admin/pillars-process"
          label={sDict.breadcrumbBack}
        />

        <AdminPageHeader
          category={sDict.category}
          badgeText={isEdit ? sDict.editPillarBadge : sDict.newPillarBadge}
          title={
            isEdit
              ? sDict.editPillarTitle.replace("{title}", initialData?.title || "")
              : sDict.newPillarTitle
          }
          subtitle={sDict.pillarFormSubtitle}
          actions={
            <div className="flex items-center gap-2.5">
              <Link href="/about" target="_blank">
                <Button variant="secondary" size="sm">
                  {sDict.viewAbout}
                </Button>
              </Link>
            </div>
          }
        />
      </div>

      <AdminFormAlert errors={errors} />

      {/* 2. Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Cards */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Main Info & Presets */}
          <ExpandableCard
            title={sDict.cardPillarInfoTitle}
            description={sDict.cardPillarInfoDesc}
            defaultExpanded={true}
          >
            <div className="flex flex-col gap-5">
              {/* Preset Selector Chips */}
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                  {sDict.presetFastStandard}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PILLAR_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPreset(p)}
                      className="text-left p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 hover:bg-purple-500/5 hover:border-purple-500/30 transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="p-1 rounded-lg bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700">
                          {renderPillarOrStepIcon(p.iconName, "w-3.5 h-3.5 text-purple-600 dark:text-purple-400")}
                        </span>
                        <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-purple-400">
                          {p.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 line-clamp-1 pl-7">
                        {p.specs}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  {sDict.labelPillarTitle} <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="pillar-page-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    clearError("title");
                  }}
                  placeholder={sDict.placeholderPillarTitle}
                  error={errors.title}
                />
              </div>

              {/* Icon Selector */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  {sDict.labelVisualIcon}
                </label>
                <CustomSelect
                  options={pillarIconOptions}
                  value={iconName}
                  onChange={setIconName}
                  placeholder={sDict.placeholderIcon}
                />
              </div>
            </div>
          </ExpandableCard>

          {/* Card 2: Narrative & Specs */}
          <ExpandableCard
            title={sDict.cardPillarDescTitle}
            description={sDict.cardPillarDescDesc}
            defaultExpanded={true}
          >
            <div className="flex flex-col gap-5">
              {/* Rich Text Editor for Description */}
              <div id="pillar-page-desc">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    {sDict.labelNarrativeDesc} <span className="text-rose-500">*</span>
                  </label>
                  <InlineAITranslateAssist
                    value={description}
                    onApply={(val) => {
                      setDescription(val);
                      clearError("description");
                    }}
                    fieldType="description"
                  />
                </div>
                <RichTextEditor
                  value={description}
                  onChange={(val) => {
                    setDescription(val);
                    clearError("description");
                  }}
                  placeholder={sDict.placeholderNarrativeDesc}
                  minHeight={170}
                  headerAction={
                    <InlineAITranslateAssist
                      value={description}
                      onApply={(val) => {
                        setDescription(val);
                        clearError("description");
                      }}
                      fieldType="description"
                    />
                  }
                />
                {errors.description && (
                  <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Specs / Tags */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  {sDict.labelMainSpecs}
                </label>
                <Input
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  placeholder={sDict.placeholderMainSpecs}
                />
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                  {sDict.specsFormatHelper}
                </p>
              </div>
            </div>
          </ExpandableCard>

          {/* Card 3: Position & Order */}
          <ExpandableCard
            title={sDict.cardPillarGridTitle}
            description={sDict.cardPillarGridDesc}
            defaultExpanded={false}
          >
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {sDict.labelOrder}
              </label>
              <Input
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                placeholder="1"
              />
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                {sDict.orderHelper}
              </p>
            </div>
          </ExpandableCard>
        </div>

        {/* Right Column: Live Preview & Completion Checklist */}
        <div className="lg:col-span-4 flex flex-col gap-6 sticky top-6">
          {/* Live Preview Card */}
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <Eye className="w-3.5 h-3.5 text-purple-500" />
                {sDict.livePreviewPillarTitle}
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono font-medium">
                Order #{order}
              </span>
            </div>

            {/* Rendered Pillar Card mimicking public /about */}
            <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-xs">
                  {renderPillarOrStepIcon(iconName, "w-5 h-5")}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {title || sDict.livePreviewPillarDefaultTitle}
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    icon: {iconName || "Cpu"}
                  </span>
                </div>
              </div>

              {/* Description preview */}
              <div
                className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(
                    description && description !== "<p></p>"
                      ? description
                      : `<p className='italic text-zinc-400'>${sDict.livePreviewPillarPlaceholder}</p>`
                  ),
                }}
              />

              {/* Specs Badges Preview */}
              {specList.length > 0 && (
                <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-wrap gap-1.5">
                  {specList.map((spec, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Checklist Kelengkapan */}
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {sDict.dataCompletenessTitle}
              </div>
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {progressPercent}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mb-4">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Checklist items */}
            <div className="space-y-2">
              {checklist.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                      item.done
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    {item.done ? "✓" : "○"}
                  </span>
                  <span
                    className={
                      item.done
                        ? "text-zinc-700 dark:text-zinc-200"
                        : "text-zinc-400 dark:text-zinc-500"
                    }
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Guidelines info card */}
          <div className="rounded-2xl bg-purple-500/5 dark:bg-purple-900/10 border border-purple-500/20 p-4 flex gap-3 text-xs text-purple-900 dark:text-purple-200">
            <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>{sDict.tipPillarTitle}</strong> {sDict.tipPillarDesc}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Pinned Admin Floating Bar */}
      <AdminFloatingBar
        isLoading={isPending}
        status={hasChanges ? "changed" : "idle"}
        message={isEdit ? sDict.floatingPillarEdit.replace("{title}", title || "") : sDict.floatingPillarNew}
        description={sDict.floatingSaveHint}
        onSave={handleSave}
        onCancel={() => router.push("/admin/pillars-process")}
        saveLabel={isEdit ? sDict.btnUpdatePillar : sDict.btnSavePillar}
        cancelLabel={sDict.btnCancel}
      />
    </div>
  );
}

export default PillarForm;
