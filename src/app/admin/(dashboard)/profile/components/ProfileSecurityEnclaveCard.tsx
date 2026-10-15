"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Edit3,
  Key,
  Radio,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileSecurityEnclaveCardProps {
  pgpKey?: string | null;
  matrixHandle?: string | null;
  copiedKey: string | null;
  onCopy: (text: string, label: string, keyId: string) => void;
}

export function ProfileSecurityEnclaveCard({
  pgpKey,
  matrixHandle,
  copiedKey,
  onCopy,
}: ProfileSecurityEnclaveCardProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden shadow-xs font-sans">
      <div className="p-4 sm:p-4.5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {pDict.cardSecurityTitle}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] truncate">
              {pDict.cardSecurityDesc}
            </p>
          </div>
        </div>

        <Link href="/admin/profile/edit?tab=SOCIAL_SECURITY" className="shrink-0">
          <Button
            variant="outline"
            size="xs"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            title={pDict.btnEditSecurity}
          >
            {pDict.btnEditSecurity}
          </Button>
        </Link>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PGP Fingerprint */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white">
                {pDict.pgpFingerprintTitle}
              </span>
            </div>
            {pgpKey && (
              <button
                type="button"
                onClick={() => onCopy(pgpKey, "PGP Key", "pgp")}
                className="p-1 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                title={pDict.copyPgp}
              >
                {copiedKey === "pgp" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
          <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300 break-all bg-white dark:bg-black/30 p-3 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            {pgpKey || pDict.notConfigured}
          </div>
        </div>

        {/* Matrix Handle */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white">
                {pDict.matrixChatTitle}
              </span>
            </div>
            {matrixHandle && (
              <button
                type="button"
                onClick={() => onCopy(matrixHandle, "Matrix Handle", "matrix")}
                className="p-1 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                title={pDict.copyMatrix}
              >
                {copiedKey === "matrix" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
          <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300 break-all bg-white dark:bg-black/30 p-3 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
            {matrixHandle || pDict.notConfigured}
          </div>
        </div>
      </div>
    </div>
  );
}
