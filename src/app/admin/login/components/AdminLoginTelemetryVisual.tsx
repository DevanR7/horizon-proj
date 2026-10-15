"use client";

import { Radio } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function AdminLoginTelemetryVisual() {
  const { t } = useLanguage();

  return (
    <div className="lg:col-span-5 relative hidden lg:flex flex-col justify-between p-12 bg-transparent overflow-hidden select-none border-l border-zinc-200 dark:border-[#27272A]/50">
      {/* Atmospheric Ambient Glowing Gradients */}
      <div className="absolute -top-24 -right-24 w-[32rem] h-[32rem] bg-[#6b081e]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-0 w-96 h-96 bg-[#800020]/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Cluster Telemetry Status */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-200 dark:border-[#27272A] pb-4 font-geist text-xs">
        <div className="flex items-center gap-2 font-semibold tracking-widest uppercase text-zinc-900 dark:text-white">
          <Radio className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
          <span>
            <Trans>{t.admin.login.clusterTelemetry}</Trans>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[#800020] dark:text-[#ffb2b6] font-medium tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#800020] dark:bg-[#ffb2b6] animate-pulse" />
          <span>
            <Trans>{t.admin.login.allSystemsNominal}</Trans>
          </span>
        </div>
      </div>

      {/* Center Interactive Architecture Canvas Graphic */}
      <div className="relative z-10 my-auto py-10 flex flex-col gap-6">
        {/* Large Architectural Monogram Watermark */}
        <div className="text-left">
          <div className="text-7xl font-extrabold tracking-tighter text-zinc-300 dark:text-[#1f1f22] select-none leading-none font-geist">
            HRZ 01
          </div>
          <p className="font-geist text-xs text-zinc-500 dark:text-[#A1A1AA]/80 tracking-widest uppercase mt-3">
            <Trans>{t.admin.login.distributedKernel}</Trans>
          </p>
        </div>

        {/* Live Telemetry Diagnostic Cards */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-zinc-200 dark:border-[#27272A]/60">
          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-[#131316]/80 border border-zinc-200 dark:border-[#27272A]/80 backdrop-blur-md flex flex-col gap-1 shadow-sm">
            <span className="font-geist text-[10px] text-zinc-500 dark:text-[#A1A1AA] tracking-wider uppercase font-semibold">
              PRIMARY CLUSTER
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-white font-geist">
              AP-SOUTHEAST-3
            </span>
            <span className="font-geist text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium mt-0.5">
              0.42ms Latency
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-[#131316]/80 border border-zinc-200 dark:border-[#27272A]/80 backdrop-blur-md flex flex-col gap-1 shadow-sm">
            <span className="font-geist text-[10px] text-zinc-500 dark:text-[#A1A1AA] tracking-wider uppercase font-semibold">
              AUTH PROTOCOL
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-white font-geist">
              Ed25519 + WebAuthn
            </span>
            <span className="font-geist text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium mt-0.5">
              Enclave Synced
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-[#131316]/80 border border-zinc-200 dark:border-[#27272A]/80 backdrop-blur-md flex flex-col gap-1 shadow-sm">
            <span className="font-geist text-[10px] text-zinc-500 dark:text-[#A1A1AA] tracking-wider uppercase font-semibold">
              ACTIVE NODES
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-white font-geist">
              Prisma Postgres
            </span>
            <span className="font-geist text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium mt-0.5">
              Zero Drift
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-[#131316]/80 border border-zinc-200 dark:border-[#27272A]/80 backdrop-blur-md flex flex-col gap-1 shadow-sm">
            <span className="font-geist text-[10px] text-zinc-500 dark:text-[#A1A1AA] tracking-wider uppercase font-semibold">
              ENCRYPTION CIPHER
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-white font-geist">
              AES-256-GCM
            </span>
            <span className="font-geist text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium mt-0.5">
              Hardware KMS
            </span>
          </div>
        </div>
      </div>

      {/* Right Bottom Telemetry Footer Feed */}
      <div className="relative z-10 pt-4 border-t border-zinc-200 dark:border-[#27272A] flex items-center justify-between text-zinc-500 dark:text-[#A1A1AA] font-geist text-xs tracking-widest uppercase">
        <span>
          <Trans>{t.admin.login.sessionHandshake}</Trans>
        </span>
        <span className="text-zinc-400 dark:text-[#A1A1AA]/60">PORT 443 · TLS 1.3</span>
      </div>
    </div>
  );
}
