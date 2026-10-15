"use client";

import React from "react";
import { FileText, Mail, Phone, MapPin, Globe } from "lucide-react";
import { Input, Dropzone } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileContactCVProps {
  cvUrl: string;
  setCvUrl: (val: string) => void;
  showManualCvUrl: boolean;
  setShowManualCvUrl: (val: boolean) => void;
  email?: string;
  onEmailChange?: (val: string) => void;
  phone?: string;
  onPhoneChange?: (val: string) => void;
  location?: string;
  onLocationChange?: (val: string) => void;
  defaultEmail?: string | null;
  defaultPhone?: string | null;
  defaultLocation?: string | null;
}

export function ProfileContactCV({
  cvUrl,
  setCvUrl,
  showManualCvUrl,
  setShowManualCvUrl,
  email,
  onEmailChange,
  phone,
  onPhoneChange,
  location,
  onLocationChange,
  defaultEmail,
  defaultPhone,
  defaultLocation,
}: ProfileContactCVProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Berkas CV (PDF) Upload Section */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-4">
        <input type="hidden" name="cvUrl" value={cvUrl} />
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <span className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-xs font-geist">
              {pDict.cvSectionTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowManualCvUrl(!showManualCvUrl)}
            className="text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-semibold cursor-pointer"
          >
            {showManualCvUrl ? pDict.cvToggleUpload : pDict.cvToggleManual}
          </button>
        </div>

        {showManualCvUrl ? (
          <Input
            placeholder="https://example.com/cv.pdf"
            value={cvUrl}
            onChange={(e) => setCvUrl(e.target.value)}
            leftIcon={<FileText className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            helperText={pDict.cvHelperManual}
          />
        ) : (
          <Dropzone
            uploadFolder="documents"
            accept="application/pdf"
            maxSizeMB={15}
            value={cvUrl}
            onChange={setCvUrl}
            helperText={pDict.cvDropzoneHelper}
          />
        )}
      </div>

      {/* 2. Primary Contact Channels */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
          <Globe className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
          <span className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-xs font-geist">
            {pDict.contactCommTitle}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input
            type="email"
            label={pDict.labelEmailOfficial}
            name="email"
            leftIcon={<Mail className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            value={email !== undefined ? email : defaultEmail || ""}
            onChange={(e) => onEmailChange?.(e.target.value)}
            placeholder="developer@example.com"
            helperText={pDict.helperEmailOfficial}
          />

          <Input
            type="tel"
            label={pDict.labelPhoneWa}
            name="phone"
            leftIcon={<Phone className="w-4 h-4 text-emerald-500" />}
            value={phone !== undefined ? phone : defaultPhone || ""}
            onChange={(e) => onPhoneChange?.(e.target.value)}
            placeholder="+62 812-3456-7890"
            helperText={pDict.helperPhoneWa}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input
            type="text"
            label={pDict.labelLocationTimezone}
            name="location"
            leftIcon={<MapPin className="w-4 h-4 text-rose-500" />}
            value={location !== undefined ? location : defaultLocation || ""}
            onChange={(e) => onLocationChange?.(e.target.value)}
            placeholder="Jakarta, Indonesia (GMT+7)"
            helperText={pDict.helperLocationTimezone}
          />

          <div className="rounded-xl bg-zinc-100/80 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] p-4 flex flex-col justify-center text-xs text-zinc-500 dark:text-zinc-400 space-y-1">
            <span className="font-bold text-zinc-800 dark:text-zinc-200 font-geist">
              {pDict.contactSyncHintTitle}
            </span>
            <p className="text-[11px] leading-relaxed">
              {pDict.contactSyncHintDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
