"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart2,
  Hash,
  Sparkles,
  Eye,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
} from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { MetricItem } from "./MetricsStatsCards";

interface MetricFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMetric: MetricItem | null;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
}

const METRIC_PRESETS = [
  {
    label: "Years Experience",
    value: 3,
    decimals: 0,
    prefix: "",
    suffix: "+",
  },
  {
    label: "Production Apps",
    value: 15,
    decimals: 0,
    prefix: "",
    suffix: "+",
  },
  {
    label: "Observed Uptime SLA",
    value: 99.98,
    decimals: 2,
    prefix: "",
    suffix: "%",
  },
  {
    label: "Sub-50ms Latency P99",
    value: 48,
    decimals: 0,
    prefix: "< ",
    suffix: "ms",
  },
  {
    label: "Daily Handled Volume",
    value: 420,
    decimals: 0,
    prefix: "$",
    suffix: "M+",
  },
  {
    label: "Happy Clients & Orgs",
    value: 20,
    decimals: 0,
    prefix: "",
    suffix: "+",
  },
];

interface MetricModalValidationForm {
  label: string;
  value: string;
}

const metricModalValidationSchema: FormValidationSchema<MetricModalValidationForm> = {
  label: {
    required: "Label metrik wajib diisi",
    label: "Label Metrik",
    elementId: "metric-modal-label",
  },
  value: {
    required: "Nilai target metrik wajib diisi",
    type: "number",
    label: "Nilai Target",
    elementId: "metric-modal-value",
  },
};

export function MetricFormModal({
  isOpen,
  onClose,
  editingMetric,
  isPending,
  onSubmit,
}: MetricFormModalProps) {
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("1");
  const [decimals, setDecimals] = useState("0");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("+");
  const [order, setOrder] = useState(1);

  const { errors, validate, clearError, clearAllErrors } =
    useAdminFormValidation(metricModalValidationSchema, {
      showToastOnInvalid: true,
    });

  // Sync state when editingMetric or modal open state changes
  useEffect(() => {
    clearAllErrors();
    if (editingMetric) {
      setLabel(editingMetric.label || "");
      setValue(editingMetric.value?.toString() || "1");
      setDecimals(editingMetric.decimals?.toString() || "0");
      setPrefix(editingMetric.prefix || "");
      setSuffix(editingMetric.suffix || "");
      setOrder(editingMetric.order ?? 1);
    } else {
      setLabel("");
      setValue("1");
      setDecimals("0");
      setPrefix("");
      setSuffix("+");
      setOrder(1);
    }
  }, [editingMetric, isOpen, clearAllErrors]);

  const handleApplyPreset = (p: typeof METRIC_PRESETS[0]) => {
    setLabel(p.label);
    setValue(p.value.toString());
    setDecimals(p.decimals.toString());
    setPrefix(p.prefix);
    setSuffix(p.suffix);
    clearAllErrors();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({ label, value });
    if (!isValid) return;

    const formData = new FormData();
    if (editingMetric) {
      formData.set("id", editingMetric.id.toString());
    }
    formData.set("label", label);
    formData.set("value", value);
    formData.set("decimals", decimals);
    formData.set("prefix", prefix);
    formData.set("suffix", suffix);
    formData.set("order", order.toString());

    onSubmit(formData);
  };

  // Calculate live preview number
  const parsedValue = parseFloat(value) || 0;
  const parsedDecimals = parseInt(decimals, 10) || 0;
  const formattedPreview =
    parsedDecimals > 0 ? parsedValue.toFixed(parsedDecimals) : parsedValue.toString();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingMetric ? "Edit Statistik / Metrik" : "Tambah Metrik Baru"}
      description="Metrik ini akan tampil di strip counter animasi halaman Home dan About."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 text-xs font-sans">
        <AdminFormAlert errors={errors} />

        {/* Preset Suggestions (Only in Create Mode) */}
        {!editingMetric && (
          <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-2">
            <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-semibold font-geist text-[11px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gunakan Templat Metrik Populer:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {METRIC_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 text-[11px] font-geist font-medium transition-colors cursor-pointer"
                >
                  {p.prefix}{p.value}{p.suffix} &bull; {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Label Metrik */}
        <div>
          <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            Label Metrik <span className="text-rose-500">*</span>
          </label>
          <Input
            id="metric-modal-label"
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              clearError("label");
            }}
            error={errors.label}
            required
            leftIcon={<BarChart2 className="w-4 h-4 text-purple-500" />}
            placeholder="Contoh: Years Experience / Production Apps / Observed SLA"
          />
        </div>

        {/* Value & Decimals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Nilai Target (Angka) <span className="text-rose-500">*</span>
            </label>
            <Input
              id="metric-modal-value"
              type="number"
              step="any"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                clearError("value");
              }}
              error={errors.value}
              required
              leftIcon={<Hash className="w-4 h-4 text-emerald-500" />}
              placeholder="3"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Jumlah Angka Desimal
            </label>
            <Input
              type="number"
              value={decimals}
              onChange={(e) => setDecimals(e.target.value)}
              leftIcon={<Hash className="w-4 h-4 text-sky-500" />}
              placeholder="0 (untuk bulat) atau 2 (untuk 99.98)"
            />
          </div>
        </div>

        {/* Prefix & Suffix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Prefix (Awalan, misal &apos;$&apos; atau &apos;&lt;&apos;)
            </label>
            <Input
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
              placeholder="$"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Suffix (Akhiran, misal &apos;+&apos;, &apos;%&apos;, &apos;M+&apos;)
            </label>
            <Input
              value={suffix}
              onChange={(e) => setSuffix(e.target.value)}
              leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
              placeholder="+"
            />
          </div>
        </div>

        {/* Order */}
        <div>
          <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            Urutan Posisi Tampil (Order)
          </label>
          <Input
            type="number"
            value={order.toString()}
            onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
            leftIcon={<Hash className="w-4 h-4 text-zinc-400" />}
            placeholder="1"
          />
          <span className="text-[10px] text-zinc-400 mt-1 block">
            4 metrik dengan urutan terkecil (1, 2, 3, 4) akan diprioritaskan tampil pada strip beranda.
          </span>
        </div>

        {/* Live Counter Preview Card */}
        <div className="mt-1 pt-4 border-t border-zinc-100 dark:border-[#27272a] space-y-2">
          <div className="flex items-center gap-1.5 text-zinc-400 font-geist font-medium text-[10px] uppercase tracking-wider">
            <Eye className="w-3.5 h-3.5 text-purple-500" />
            <span>Pratinjau Counter Animasi:</span>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] flex flex-col items-center justify-center text-center">
            <div className="font-geist text-4xl sm:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-baseline">
              {prefix && (
                <span className="text-zinc-400 dark:text-zinc-500 mr-1 text-2xl font-normal">
                  {prefix}
                </span>
              )}
              <span className="tabular-nums font-geist">{formattedPreview}</span>
              {suffix && (
                <span className="text-purple-600 dark:text-purple-400 ml-1 text-3xl">
                  {suffix}
                </span>
              )}
            </div>
            <span className="text-[11px] font-sans font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mt-2">
              {label || "NAMA LABEL METRIK"}
            </span>
            <span className="mt-1 text-[10px] font-sans text-zinc-400">
              Posisi Slot #{order}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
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
            {editingMetric ? "Simpan Perubahan" : "Terbitkan Metrik"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
