"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  FileText,
  CheckCircle2,
  Hash,
  Sparkles,
  Eye,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  CustomSelect,
} from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { PillarItem } from "../types";
import { pillarIconOptions, renderPillarOrStepIcon } from "./iconMap";

interface PillarFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingPillar: PillarItem | null;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
}

const PILLAR_PRESETS = [
  {
    title: "Systems & Business Workflow Analysis",
    description: "Dekomposisi proses bisnis kompleks menjadi alur kerja terstruktur (BPMN), perancangan relasi data efisien, dan eliminasi bottleneck operasional.",
    specs: "Workflow Modeling, ERD & Data Architecture, Process Optimization",
    iconName: "Cpu",
  },
  {
    title: "Modern Web & Application Engineering",
    description: "Pembangunan platform web responsif dan skalabel dengan arsitektur bersih, performa cepat, dan standar keamanan produksi teruji.",
    specs: "Full-Stack Next.js & Laravel, Type-Safe Contracts, Sub-Second Speed",
    iconName: "Code",
  },
  {
    title: "Data-Driven Marketing & Growth Strategy",
    description: "Perancangan funnel konversi, eksekusi iklan digital berbayar (Meta/Google), dan optimasi performa kampanye berbasis analitik nyata.",
    specs: "Funnel Architecture, ROAS Optimization, Conversion Tracking",
    iconName: "Zap",
  },
  {
    title: "Creative Direction & Content Systems",
    description: "Membangun identitas merek yang kohesif, desain antarmuka pengguna UI/UX interaktif, serta produksi materi kreatif berdaya pikat tinggi.",
    specs: "UI/UX Design Systems, Visual Storytelling, Multimedia Production",
    iconName: "Layers",
  },
];

interface PillarModalValidationForm {
  title: string;
  description: string;
}

const pillarModalValidationSchema: FormValidationSchema<PillarModalValidationForm> = {
  title: {
    required: "Judul pilar kapabilitas wajib diisi",
    label: "Judul Pilar",
    elementId: "pillar-modal-title",
  },
  description: {
    required: "Deskripsi arsitektur wajib diisi",
    label: "Deskripsi Arsitektur",
    elementId: "pillar-modal-desc",
  },
};

export function PillarFormModal({
  isOpen,
  onClose,
  editingPillar,
  isPending,
  onSubmit,
}: PillarFormModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [specs, setSpecs] = useState("");
  const [iconName, setIconName] = useState("Cpu");
  const [order, setOrder] = useState(1);

  const { errors, validate, clearError, clearAllErrors } =
    useAdminFormValidation(pillarModalValidationSchema, {
      showToastOnInvalid: true,
    });

  // Sync form state when modal opens or editingPillar changes
  useEffect(() => {
    clearAllErrors();
    if (editingPillar) {
      setTitle(editingPillar.title || "");
      setDescription(editingPillar.description || "");
      setSpecs(editingPillar.specs || "");
      setIconName(editingPillar.iconName || "Cpu");
      setOrder(editingPillar.order ?? 1);
    } else {
      setTitle("");
      setDescription("");
      setSpecs("");
      setIconName("Cpu");
      setOrder(1);
    }
  }, [editingPillar, isOpen, clearAllErrors]);

  const handleApplyPreset = (preset: typeof PILLAR_PRESETS[0]) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setSpecs(preset.specs);
    setIconName(preset.iconName);
    clearAllErrors();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({ title, description });
    if (!isValid) return;

    const formData = new FormData();
    if (editingPillar) {
      formData.set("id", editingPillar.id.toString());
    }
    formData.set("title", title);
    formData.set("description", description);
    formData.set("specs", specs);
    formData.set("iconName", iconName);
    formData.set("order", order.toString());

    onSubmit(formData);
  };

  const parsedSpecs = specs
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPillar ? "Edit Pilar Kapabilitas" : "Tambah Pilar Kapabilitas Baru"}
      description="Pilar ini akan tampil pada kisi kartu 4 pilar arsitektur di halaman /about."
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 text-xs font-sans">
        <AdminFormAlert errors={errors} />

        {/* Preset Suggestions (Only in Create Mode) */}
        {!editingPillar && (
          <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-2">
            <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-semibold font-geist text-[11px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gunakan Templat Arsitektur Cepat:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PILLAR_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 text-[11px] font-geist transition-colors cursor-pointer"
                >
                  + {p.title.split("&")[0].trim()}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Title Input */}
        <div>
          <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            Judul Pilar Kapabilitas <span className="text-rose-500">*</span>
          </label>
          <Input
            id="pillar-modal-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearError("title");
            }}
            error={errors.title}
            leftIcon={<Layers className="w-4 h-4 text-purple-500" />}
            required
            placeholder="Contoh: Distributed Consensus & State Engines"
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            Deskripsi Arsitektur <span className="text-rose-500">*</span>
          </label>
          <Textarea
            id="pillar-modal-desc"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearError("description");
            }}
            error={errors.description}
            leftIcon={<FileText className="w-4 h-4 text-sky-500" />}
            required
            rows={3}
            placeholder="Penjelasan arsitektural prinsip dan kapabilitas pilar ini..."
          />
        </div>

        {/* Key Specs Input */}
        <div>
          <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            Spesifikasi &amp; Fitur Kunci (Pisahkan dengan koma)
          </label>
          <Input
            value={specs}
            onChange={(e) => setSpecs(e.target.value)}
            leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            placeholder="< 12ms Finality, Zero Split-Brain, Deterministic Replay"
          />
          <span className="text-[10px] text-zinc-400 mt-1 block">
            Setiap item yang dipisahkan koma akan otomatis menjadi chip fitur ber-icon centang.
          </span>
        </div>

        {/* Icon & Order Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Ikon Pilar
            </label>
            <CustomSelect
              options={pillarIconOptions}
              value={iconName}
              onChange={setIconName}
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Urutan Posisi (Order)
            </label>
            <Input
              type="number"
              value={order.toString()}
              onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
              leftIcon={<Hash className="w-4 h-4 text-amber-500" />}
            />
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="mt-1 pt-4 border-t border-zinc-100 dark:border-[#27272a] space-y-2">
          <div className="flex items-center gap-1.5 text-zinc-400 font-geist text-[10px] uppercase tracking-wider">
            <Eye className="w-3.5 h-3.5 text-purple-500" />
            <span>Pratinjau Kartu (/about):</span>
          </div>

          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-3 mb-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                {renderPillarOrStepIcon(iconName, "w-4 h-4")}
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-900 dark:text-white">
                  {title || "Judul Pilar Kapabilitas"}
                </h4>
                <span className="text-[10px] font-sans text-zinc-400">
                  Posisi #{order} &bull; Ikon: {iconName}
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans mb-3 line-clamp-2">
              {description || "Deskripsi pilar akan muncul di sini sesuai dengan teks yang Anda ketikkan pada kolom di atas."}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {parsedSpecs.length > 0 ? (
                parsedSpecs.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-sans bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                  >
                    <CheckCircle2 className="w-2.5 h-2.5 text-purple-500" />
                    <span>{s}</span>
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-zinc-400 italic">
                  Belum ada poin spesifikasi kunci.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Actions Footer */}
        <div className="mt-2 pt-4 border-t border-zinc-200 dark:border-[#27272a] flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isPending}
          >
            {editingPillar ? "Simpan Perubahan" : "Terbitkan Pilar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
