"use client";

import React from "react";
import { ShieldCheck, ExternalLink, Copy, Check } from "lucide-react";
import { Input, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface CertVerificationCardProps {
  credentialId: string;
  setCredentialId: (val: string) => void;
  credentialUrl: string;
  setCredentialUrl: (val: string) => void;
  copiedId: boolean;
  onCopyId: () => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function CertVerificationCard({
  credentialId,
  setCredentialId,
  credentialUrl,
  setCredentialUrl,
  copiedId,
  onCopyId,
  errors,
  clearError,
}: CertVerificationCardProps) {
  const { t } = useLanguage();
  const cT = t.admin.certifications;

  return (
    <ExpandableCard
      title={cT.tabVerification}
      description={cT.tabVerificationDesc}
      icon={<ShieldCheck className="w-4 h-4 text-emerald-500" />}
      defaultExpanded={true}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {cT.fieldCredentialId}
            </label>
            {credentialId && (
              <button
                type="button"
                onClick={onCopyId}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {copiedId ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{cT.copyId}</span>
              </button>
            )}
          </div>
          <Input
            placeholder={cT.fieldCredentialIdPlaceholder}
            value={credentialId}
            onChange={(e) => setCredentialId(e.target.value)}
            leftIcon={<ShieldCheck className="w-4 h-4 text-emerald-500" />}
            helperText={cT.fieldCredentialIdHelper}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {cT.fieldCredentialUrl}
            </label>
            {credentialUrl && (
              <a
                href={credentialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline"
              >
                <span>{cT.testLink}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>
          <Input
            id="cert-form-credential-url"
            placeholder={cT.fieldCredentialUrlPlaceholder}
            value={credentialUrl}
            onChange={(e) => {
              setCredentialUrl(e.target.value);
              clearError("credentialUrl");
            }}
            error={errors.credentialUrl}
            leftIcon={<ExternalLink className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            helperText={cT.fieldCredentialUrlHelper}
          />
        </div>
      </div>
    </ExpandableCard>
  );
}

