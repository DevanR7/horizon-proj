"use client";

import React from "react";
import Link from "next/link";
import { FileText, Mail, Phone, MapPin, Globe, CheckCircle2 } from "lucide-react";
import { Input, Button } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileContactCVProps {
  email?: string;
  onEmailChange?: (val: string) => void;
  phone?: string;
  onPhoneChange?: (val: string) => void;
  location?: string;
  onLocationChange?: (val: string) => void;
  availability?: string;
  onAvailabilityChange?: (val: string) => void;
  defaultEmail?: string | null;
  defaultPhone?: string | null;
  defaultLocation?: string | null;
  defaultAvailability?: string | null;
}

export function ProfileContactCV({
  email,
  onEmailChange,
  phone,
  onPhoneChange,
  location,
  onLocationChange,
  availability,
  onAvailabilityChange,
  defaultEmail,
  defaultPhone,
  defaultLocation,
  defaultAvailability,
}: ProfileContactCVProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Independent CV Module Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 border border-[#800020]/20">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-zinc-900 dark:text-white block font-geist">
              Manajemen Berkas CV (Modul Independen)
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate">
              Kini mendukung multi-versi CV (Maksimal 5 MB, terproteksi signature PDF).
            </span>
          </div>
        </div>

        <Link href="/admin/resumes" className="shrink-0">
          <Button variant="outline" size="sm" className="font-semibold text-xs">
            Buka Modul CV
          </Button>
        </Link>
      </div>

      {/* 2. Availability Status */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-xs font-geist">
            Status Ketersediaan (Availability)
          </span>
        </div>

        <Input
          type="text"
          label={pDict.labelAvailabilityPill}
          name="availability"
          leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          value={availability !== undefined ? availability : defaultAvailability || ""}
          onChange={(e) => onAvailabilityChange?.(e.target.value)}
          placeholder="Available for high-impact advisory & development"
          helperText={pDict.helperAvailabilityPill}
        />
      </div>

      {/* 3. Primary Contact Channels */}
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

export default ProfileContactCV;
