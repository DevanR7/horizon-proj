"use client";

import React, { useMemo, useState, useEffect } from "react";
import { Clock, Globe2, Zap, CheckCircle2 } from "lucide-react";
import type { ContactProfileCardProps } from "../types";
import { ProfessionalChannels } from "./ProfessionalChannels";
import { CommunityChannels } from "./CommunityChannels";

export function ContactProfileCard({
  email = "devtjen@gmail.com",
  phone = "+62 822 8945 9292",
  githubUrl,
  githubUsername = "DevanR7",
  linkedinUrl,
  discordUserId,
  matrixHandle,
  appEnvironment,
  appNode,
  activeSocialLinks,
  isId,
  availability,
  appSla,
  location,
}: ContactProfileCardProps) {
  // Live timezone clock (Asia/Jakarta - WIB / UTC+7)
  const [timeStr, setTimeStr] = useState<string>("");
  const [isWorkHours, setIsWorkHours] = useState<boolean>(true);

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        setTimeStr(formatter.format(now));

        const hourFormatter = new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "numeric",
          hour12: false,
        });
        const currentHour = parseInt(hourFormatter.format(now), 10);
        setIsWorkHours(currentHour >= 8 && currentHour < 18);
      } catch {
        setTimeStr("");
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Filter secondary community & social links (exclude primary professional channels)
  const communityLinks = useMemo(
    () =>
      activeSocialLinks.filter((item) => {
        const p = item.platform?.toLowerCase() || "";
        return (
          item.url &&
          p !== "email" &&
          p !== "linkedin" &&
          p !== "github" &&
          p !== "whatsapp"
        );
      }),
    [activeSocialLinks]
  );

  const effectiveSla = appSla || (isId ? "< 24 Jam Kerja" : "< 24 Business Hours");
  const effectiveLocation = location || "Indonesia (WIB • UTC+7)";
  const effectiveAvailability =
    availability || (isId ? "Terbuka untuk diskusi proyek & peluang karier" : "Open for engineering & leadership discussions");

  return (
    <div className="lg:col-span-5 flex flex-col gap-6 w-full">
      {/* 1. Operational SLA & Timezone Card */}
      <div className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-6 rounded-xl flex flex-col gap-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-mono-border-subtle/80">
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-mono-accent" />
            <span className="font-sans text-xs font-semibold uppercase tracking-wider text-mono-text-muted">
              {isId ? "Waktu Lokal & Status SLA" : "Local Timezone & SLA Commitment"}
            </span>
          </div>

          {/* Business Hours Indicator Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-sans text-[11px] font-medium border ${
              isWorkHours
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                : "bg-mono-surface text-mono-text-muted border-mono-border-subtle"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isWorkHours ? "bg-emerald-500 animate-pulse" : "bg-mono-text-muted"
              }`}
            />
            <span>
              {isWorkHours
                ? isId
                  ? "Jam Kerja Aktif"
                  : "Active Hours"
                : isId
                ? "Di Luar Jam Kerja"
                : "Outside Hours"}
            </span>
          </span>
        </div>

        {/* Timezone & Response Details Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs font-sans">
          <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle flex flex-col gap-1">
            <span className="text-[10px] text-mono-text-muted uppercase font-semibold tracking-wider flex items-center gap-1">
              <Clock className="w-3 h-3 text-mono-accent" />
              <span>{isId ? "Waktu Lokal (WIB)" : "Local Time (UTC+7)"}</span>
            </span>
            <span className="text-sm font-bold text-mono-text-primary tracking-tight font-sans">
              {timeStr ? `${timeStr} WIB` : "Asia/Jakarta"}
            </span>
            <span className="text-[11px] text-mono-text-secondary truncate">
              {effectiveLocation}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle flex flex-col gap-1">
            <span className="text-[10px] text-mono-text-muted uppercase font-semibold tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-mono-accent" />
              <span>{isId ? "SLA Respons" : "Response SLA"}</span>
            </span>
            <span className="text-sm font-bold text-mono-text-primary tracking-tight font-sans">
              {effectiveSla}
            </span>
            <span className="text-[11px] text-mono-text-secondary truncate">
              {isId ? "Via email & WhatsApp" : "Via email & WhatsApp"}
            </span>
          </div>

          {/* Infrastructure & Node Badge */}
          {(appEnvironment || appNode) && (
            <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-between col-span-2">
              <span className="text-[10px] text-mono-text-muted uppercase font-mono font-semibold tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{appEnvironment || "Production Enclave"}</span>
              </span>
              <span className="text-[10px] font-mono text-mono-text-secondary bg-mono-surface-muted px-2 py-0.5 rounded border border-mono-border-subtle">
                {appNode || "postgres-pooled-01"}
              </span>
            </div>
          )}
        </div>

        {/* Availability Banner */}
        <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle/80 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-mono-accent shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-mono-text-muted">
              {isId ? "Ketersediaan Kolaborasi" : "Current Availability"}
            </span>
            <p className="text-xs font-medium text-mono-text-primary leading-relaxed font-sans">
              {effectiveAvailability}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Professional Channels */}
      <ProfessionalChannels
        email={email}
        phone={phone}
        githubUrl={githubUrl}
        githubUsername={githubUsername}
        linkedinUrl={linkedinUrl}
        activeSocialLinks={activeSocialLinks}
        isId={isId}
      />

      {/* 3. Community Channels */}
      <CommunityChannels
        discordUserId={discordUserId}
        matrixHandle={matrixHandle}
        communityLinks={communityLinks}
        isId={isId}
      />
    </div>
  );
}

export default ContactProfileCard;
