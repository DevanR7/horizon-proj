"use client";

import React from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Edit3,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileContactCardProps {
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  copiedKey: string | null;
  onCopy: (text: string, label: string, keyId: string) => void;
}

export function ProfileContactCard({
  email,
  phone,
  location,
  copiedKey,
  onCopy,
}: ProfileContactCardProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden shadow-xs font-sans">
      <div className="p-4 sm:p-4.5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {pDict.cardContactTitle}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] truncate">
              {pDict.cardContactDesc}
            </p>
          </div>
        </div>

        <Link href="/admin/profile/edit?tab=CONTACT_CV" className="shrink-0">
          <Button
            variant="outline"
            size="xs"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            title={pDict.btnEditContact}
          >
            {pDict.btnEditContact}
          </Button>
        </Link>
      </div>

      <div className="p-5 flex flex-col gap-3">
        {/* Email */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono text-zinc-400 block">{pDict.labelEmail}</span>
              <a
                href={email ? `mailto:${email}` : "#"}
                className="text-xs font-semibold text-zinc-900 dark:text-white hover:text-[#800020] dark:hover:text-[#ffb2b6] truncate block"
              >
                {email || pDict.notFilled}
              </a>
            </div>
          </div>
          {email && (
            <button
              type="button"
              onClick={() => onCopy(email, "Email", "email")}
              className="p-1.5 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors shrink-0 cursor-pointer"
              title={pDict.copyEmail}
            >
              {copiedKey === "email" ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Phone */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono text-zinc-400 block">{pDict.labelPhone}</span>
              <a
                href={phone ? `https://wa.me/${phone.replace(/[^0-9]/g, "")}` : "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-zinc-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 truncate block"
              >
                {phone || pDict.notFilled}
              </a>
            </div>
          </div>
          {phone && (
            <button
              type="button"
              onClick={() => onCopy(phone, "Telepon", "phone")}
              className="p-1.5 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors shrink-0 cursor-pointer"
              title={pDict.copyPhone}
            >
              {copiedKey === "phone" ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Location */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center gap-3">
          <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-mono text-zinc-400 block">{pDict.labelLocation}</span>
            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
              {location || "Indonesia"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
