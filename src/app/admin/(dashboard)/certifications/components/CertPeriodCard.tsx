"use client";

import React from "react";
import { Calendar, CheckCircle2 } from "lucide-react";
import { DatePicker, Switch, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface CertPeriodCardProps {
  issueDate: string;
  setIssueDate: (val: string) => void;
  expiryDate: string;
  setExpiryDate: (val: string) => void;
  doesNotExpire: boolean;
  setDoesNotExpire: (val: boolean) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function CertPeriodCard({
  issueDate,
  setIssueDate,
  expiryDate,
  setExpiryDate,
  doesNotExpire,
  setDoesNotExpire,
  errors,
  clearError,
}: CertPeriodCardProps) {
  const { t } = useLanguage();
  const cT = t.admin.certifications;

  return (
    <ExpandableCard
      title={cT.tabPeriod}
      description={cT.tabPeriodDesc}
      icon={<Calendar className="w-4 h-4 text-sky-500" />}
      defaultExpanded={true}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DatePicker
          id="cert-issue-date"
          label={cT.fieldIssueDate}
          name="issueDate"
          value={issueDate}
          onChange={(val) => {
            setIssueDate(val);
            clearError("issueDate");
          }}
          error={errors.issueDate}
          required
          leftIcon={<Calendar className="w-4 h-4 text-sky-500" />}
          placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
          helperText={cT.fieldIssueDateHelper}
        />

        <DatePicker
          label={cT.fieldExpiryDate}
          name="expiryDate"
          value={doesNotExpire ? "" : expiryDate}
          onChange={(val) => {
            setExpiryDate(val);
            clearError("expiryDate");
          }}
          error={errors.expiryDate}
          disabled={doesNotExpire}
          leftIcon={<Calendar className="w-4 h-4 text-amber-500" />}
          placeholder="DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)"
          helperText={
            doesNotExpire
              ? cT.fieldExpiryDateHelperLifetime
              : cT.fieldExpiryDateHelperActive
          }
        />
      </div>

      {/* Switch: Berlaku Selamanya */}
      <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3">
        <Switch
          checked={doesNotExpire}
          onChange={(val) => {
            setDoesNotExpire(val);
            if (val) clearError("expiryDate");
          }}
          label={cT.switchLifetimeLabel}
          description={cT.switchLifetimeDesc}
          color="emerald"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        />
      </div>
    </ExpandableCard>
  );
}

