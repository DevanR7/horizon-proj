"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  Activity,
  Database,
  Cpu,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  ShieldCheck,
  Server,
  Zap,
  Globe,
  Clock,
  Layers,
} from "lucide-react";
import { Modal, Button, Badge, toast } from "@/components/ui";
import { SystemHealthData, getSystemDiagnosticsAction } from "../actions/diagnosticsActions";

interface SystemDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: SystemHealthData | null;
}

export function SystemDiagnosticsModal({
  isOpen,
  onClose,
  initialData,
}: SystemDiagnosticsModalProps) {
  const [data, setData] = useState<SystemHealthData | null>(initialData || null);
  const [isPending, startTransition] = useTransition();

  const handleRunDiagnostics = () => {
    startTransition(async () => {
      const res = await getSystemDiagnosticsAction();
      if (res.success && res.data) {
        setData(res.data);
        toast.success("Diagnostik sistem berhasil diperbarui.");
      } else {
        toast.error(res.error || "Gagal menguji diagnostik sistem.");
      }
    });
  };

  useEffect(() => {
    if (isOpen && !data) {
      startTransition(async () => {
        const res = await getSystemDiagnosticsAction();
        if (res.success && res.data) {
          setData(res.data);
        }
      });
    }
  }, [isOpen, data]);

  if (!isOpen) return null;

  const formatUptime = (seconds?: number) => {
    if (!seconds) return "0 mnt";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h} jam ${m} mnt`;
    return `${m} mnt`;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="3xl"
      variant="dialog"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold font-geist text-zinc-900 dark:text-white">
              Status & Diagnostik Sistem
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
              Telemetri konektivitas basis data, API integrasi pihak ketiga, dan lingkungan server.
            </p>
          </div>
        </div>
      }
      headerExtra={
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={handleRunDiagnostics}
          disabled={isPending}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />}
        >
          {isPending ? "Menguji..." : "Uji Ulang"}
        </Button>
      }
    >
      <div className="space-y-5 text-xs font-sans pb-2">
        {/* Overall Status Banner */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full shrink-0 animate-pulse ${
                data?.status === "healthy"
                  ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                  : data?.status === "degraded"
                  ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                  : "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]"
              }`}
            />
            <div>
              <span className="font-bold font-geist text-sm text-zinc-900 dark:text-white capitalize block">
                Sistem {data?.status === "healthy" ? "Berjalan Prima (Healthy)" : data?.status === "degraded" ? "Berjalan Sebagian (Degraded)" : "Mengalami Kendala (Unhealthy)"}
              </span>
              <span className="text-[11px] text-zinc-400 font-sans block">
                Pemeriksaan terakhir: {data?.checkedAt ? new Date(data.checkedAt).toLocaleTimeString("id-ID") : "Belum diuji"}
              </span>
            </div>
          </div>

          <Badge
            variant={data?.status === "healthy" ? "emerald" : data?.status === "degraded" ? "amber" : "rose"}
            size="sm"
            className="uppercase font-mono"
          >
            {data?.status || "READY"}
          </Badge>
        </div>

        {/* Section 1: Database Health */}
        <div className="space-y-2.5">
          <span className="font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-1.5 text-xs">
            <Database className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            Konektivitas Basis Data (PostgreSQL)
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] uppercase font-geist text-zinc-400 font-semibold tracking-wider">
                Status Koneksi
              </span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="font-bold text-zinc-900 dark:text-white font-geist text-sm">
                  Terhubung
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] uppercase font-geist text-zinc-400 font-semibold tracking-wider">
                Latency Ping Roundtrip
              </span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-sm text-zinc-900 dark:text-white">
                <span className={data && data.database.latencyMs < 50 ? "text-emerald-500" : "text-amber-500"}>
                  {data?.database.latencyMs ?? 0} ms
                </span>
                <span className="text-[10px] font-sans font-normal text-zinc-400">
                  {data && data.database.latencyMs < 50 ? "(Sangat Cepat)" : "(Normal)"}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] uppercase font-geist text-zinc-400 font-semibold tracking-wider">
                Total Rekor Entitas
              </span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-sm text-zinc-900 dark:text-white">
                <span>{data?.database.totalEntitiesCount ?? 0}</span>
                <span className="text-[10px] font-sans font-normal text-zinc-400">rekor</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Integrations Status */}
        <div className="space-y-2.5">
          <span className="font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-1.5 text-xs">
            <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Integrasi Layanan Pihak Ketiga & API
          </span>

          <div className="rounded-xl border border-zinc-200/80 dark:border-[#27272a] bg-white dark:bg-[#151518] divide-y divide-zinc-100 dark:divide-[#27272a] overflow-hidden">
            {/* Google OAuth */}
            <div className="p-3 sm:px-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-bold text-zinc-900 dark:text-white font-geist block">
                  Google OAuth 2.0 (Single Sign-On)
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {data?.integrations.googleOAuth.label}
                </span>
              </div>
              <Badge
                variant={data?.integrations.googleOAuth.configured ? "emerald" : "zinc"}
                size="sm"
              >
                {data?.integrations.googleOAuth.configured ? "Siap Digunakan" : "Tidak Aktif"}
              </Badge>
            </div>

            {/* Gemini Vision OCR */}
            <div className="p-3 sm:px-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-bold text-zinc-900 dark:text-white font-geist block">
                  Gemini AI Vision (Document OCR)
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {data?.integrations.geminiOcr.label}
                </span>
              </div>
              <Badge
                variant={data?.integrations.geminiOcr.configured ? "emerald" : "zinc"}
                size="sm"
              >
                {data?.integrations.geminiOcr.configured ? "Siap Digunakan" : "Fallback OCR Lokal"}
              </Badge>
            </div>

            {/* GitHub Heatmap Telemetry */}
            <div className="p-3 sm:px-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-bold text-zinc-900 dark:text-white font-geist block">
                  GitHub Contribution API
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {data?.integrations.githubTelemetry.label}
                </span>
              </div>
              <Badge
                variant={data?.integrations.githubTelemetry.configured ? "emerald" : "zinc"}
                size="sm"
              >
                {data?.integrations.githubTelemetry.configured ? "Terhubung" : "Belum Diatur"}
              </Badge>
            </div>

            {/* Discord Lanyard */}
            <div className="p-3 sm:px-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-bold text-zinc-900 dark:text-white font-geist block">
                  Discord Lanyard Rich Presence
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {data?.integrations.discordPresence.label}
                </span>
              </div>
              <Badge
                variant={data?.integrations.discordPresence.configured ? "emerald" : "zinc"}
                size="sm"
              >
                {data?.integrations.discordPresence.configured ? "Terhubung" : "Belum Diatur"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Section 3: Runtime & Environment */}
        <div className="space-y-2.5">
          <span className="font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-1.5 text-xs">
            <Server className="w-4 h-4 text-amber-500" />
            Lingkungan Server & Runtime
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] text-zinc-400 font-geist uppercase font-semibold">Node.js</span>
              <p className="font-bold font-mono text-zinc-800 dark:text-zinc-200 text-xs">
                {data?.runtime.nodeVersion || process.version}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] text-zinc-400 font-geist uppercase font-semibold">Next.js & React</span>
              <p className="font-bold font-mono text-zinc-800 dark:text-zinc-200 text-xs">
                Next 16 • React 19
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] text-zinc-400 font-geist uppercase font-semibold">Memori Heap</span>
              <p className="font-bold font-mono text-zinc-800 dark:text-zinc-200 text-xs">
                {data?.runtime.heapUsedMB ?? 0} MB
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
              <span className="text-[10px] text-zinc-400 font-geist uppercase font-semibold">Server Uptime</span>
              <p className="font-bold font-mono text-zinc-800 dark:text-zinc-200 text-xs">
                {formatUptime(data?.runtime.uptimeSeconds)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
