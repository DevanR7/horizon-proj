"use client";

import React, { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Button,
  toast,
} from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import { savePillarAction } from "../actions";
import {
  PillarIdentityCard,
  PILLAR_PRESETS,
} from "./PillarIdentityCard";
import { PillarNarrativeCard } from "./PillarNarrativeCard";
import { PillarPublishingSidebar } from "./PillarPublishingSidebar";

export { PILLAR_PRESETS };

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
          <PillarIdentityCard
            title={title}
            setTitle={setTitle}
            iconName={iconName}
            setIconName={setIconName}
            order={order}
            setOrder={setOrder}
            errors={errors}
            clearError={clearError}
            handleApplyPreset={handleApplyPreset}
          />

          <PillarNarrativeCard
            description={description}
            setDescription={setDescription}
            specs={specs}
            setSpecs={setSpecs}
            errors={errors}
            clearError={clearError}
          />
        </div>

        {/* Right Column: Live Preview & Completion Checklist */}
        <PillarPublishingSidebar
          order={order}
          iconName={iconName}
          title={title}
          description={description}
          specList={specList}
          checklist={checklist}
          completedCount={completedCount}
          progressPercent={progressPercent}
        />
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
