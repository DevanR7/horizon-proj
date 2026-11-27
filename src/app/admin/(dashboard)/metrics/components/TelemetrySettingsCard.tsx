"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Radio,
  RefreshCw,
  CheckCircle2,
  MessageSquare,
  Info,
  ExternalLink,
  Flame,
  Share2,
} from "lucide-react";
import { Button, Input, toast, GithubIcon } from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

export interface TelemetryConfig {
  githubUsername: string;
  discordUserId: string;
  wakatimeUser?: string;
}

interface TelemetrySettingsCardProps {
  telemetry: TelemetryConfig;
  onSave: (formData: FormData) => void;
  isPending: boolean;
}

interface TelemetryValidationForm {
  githubUsername: string;
}

const telemetryValidationSchema: FormValidationSchema<TelemetryValidationForm> = {
  githubUsername: {
    required: "GitHub Username wajib diisi",
    label: "GitHub Username",
    elementId: "telemetry-github-username",
  },
};

export function TelemetrySettingsCard({
  telemetry: initialTelemetry,
  onSave,
  isPending,
}: TelemetrySettingsCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.metrics;
  const [config, setConfig] = useState<TelemetryConfig>(initialTelemetry);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    details?: any;
  } | null>(null);

  const { errors, validate, clearError } = useAdminFormValidation(
    telemetryValidationSchema,
    { showToastOnInvalid: true }
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({ githubUsername: config.githubUsername });
    if (!isValid) return;

    const formData = new FormData();
    formData.set("githubUsername", config.githubUsername);
    formData.set("discordUserId", config.discordUserId);
    if (config.wakatimeUser) {
      formData.set("wakatimeUser", config.wakatimeUser);
    }
    onSave(formData);
  };

  const handleTestConnection = async () => {
    if (!config.githubUsername) {
      toast.error(sDict.valLabelRequired);
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`/api/stats/github?username=${encodeURIComponent(config.githubUsername)}`);
      const data = await res.json();
      if (data.success) {
        toast.success(
          sDict.testResultSuccess
            .replace("{username}", data.username)
            .replace("{name}", data.profile?.name || data.username)
        );
        setTestResult({
          success: true,
          message: sDict.testResultSuccess
            .replace("{username}", data.username)
            .replace("{name}", data.profile?.name || data.username),
          details: {
            contributions: data.stats?.totalContributions || 0,
            repos: data.stats?.publicRepos || 0,
            followers: data.profile?.followers || 0,
          },
        });
      } else {
        toast.error(sDict.testResultFailed);
        setTestResult({
          success: false,
          message: data.error || sDict.testResultFailed,
        });
      }
    } catch (err: any) {
      toast.error(err.message || sDict.testResultFailed);
      setTestResult({
        success: false,
        message: err.message || sDict.testResultFailed,
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm p-5 sm:p-6 space-y-6">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6 text-xs font-sans">
        <AdminFormAlert errors={errors} />

        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-[#27272a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white uppercase tracking-wider font-geist">
                  {sDict.telemetryTitle}
                </h3>
                <span className="text-[10px] font-geist px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                  {sDict.telemetryConnectedBadge}
                </span>
              </div>
              <p className="text-xs text-zinc-500 font-normal mt-0.5">
                {sDict.telemetrySubtitle}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleTestConnection}
              isLoading={isTesting}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              {sDict.btnTestConnection}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isPending}
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
            >
              {sDict.btnSaveConfig}
            </Button>
          </div>
        </div>

        {/* Dedicated Social & Presence Module Banner */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-[#800020]/10 via-[#800020]/5 to-transparent border border-[#800020]/25 dark:border-[#ffb2b6]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#800020]/15 dark:bg-[#ffb2b6]/15 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-zinc-900 dark:text-white block font-geist">
                Modul Khusus: Sosial & Telemetri Pengembang
              </span>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Integrasi GitHub, Discord Lanyard Presence, dan kanal sosial kini memiliki dashboard tersendiri dengan fitur uji status live.
              </p>
            </div>
          </div>
          <Link
            href="/admin/social"
            className="shrink-0 px-3 py-1.5 rounded-lg bg-[#800020] dark:bg-[#6b081e] text-white text-xs font-semibold hover:opacity-95 transition-opacity text-center flex items-center gap-1.5 justify-center shadow-xs"
          >
            <span>Buka Modul Sosial</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* GitHub Username */}
          <div className="space-y-1.5">
            <label className="block text-zinc-700 dark:text-zinc-300 font-semibold text-xs">
              {sDict.fieldGithub} <span className="text-rose-500">*</span>
            </label>
            <Input
              id="telemetry-github-username"
              name="githubUsername"
              value={config.githubUsername}
              onChange={(e) => {
                setConfig((prev) => ({ ...prev, githubUsername: e.target.value }));
                clearError("githubUsername");
              }}
              error={errors.githubUsername}
              leftIcon={<GithubIcon className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
              placeholder="DevanR7"
              required
            />
            <span className="text-[11px] text-zinc-500 block leading-relaxed">
              {sDict.fieldGithubSub}
            </span>
          </div>

          {/* Discord User ID */}
          <div className="space-y-1.5">
            <label className="block text-zinc-700 dark:text-zinc-300 font-semibold text-xs">
              {sDict.fieldDiscord} <span className="text-zinc-400 font-normal">{sDict.fieldDiscordOptional}</span>
            </label>
            <Input
              name="discordUserId"
              value={config.discordUserId}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, discordUserId: e.target.value }))
              }
              leftIcon={<MessageSquare className="w-4 h-4 text-indigo-500" />}
              placeholder="Contoh: 388961975494770689"
            />
            <span className="text-[11px] text-zinc-500 block leading-relaxed">
              {sDict.fieldDiscordSub}
            </span>
          </div>
        </div>

        {/* Test Result Banner */}
        {testResult && (
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans ${
              testResult.success
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  testResult.success ? "text-emerald-500" : "text-rose-500"
                }`}
              />
              <span className="font-semibold">{testResult.message}</span>
            </div>

            {testResult.details && (
              <div className="flex items-center gap-4 text-[11px]">
                <span>
                  <strong>{testResult.details.contributions}</strong> {sDict.contributionsUnit}
                </span>
                <span>
                  <strong>{testResult.details.repos}</strong> {sDict.reposUnit}
                </span>
                <span>
                  <strong>{testResult.details.followers}</strong> {sDict.followersUnit}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Informational Guidance Box */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] space-y-2">
          <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-semibold font-geist text-[11px]">
            <Info className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <span>{sDict.howTelemetryWorks}</span>
          </div>
          <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1 list-disc list-inside leading-relaxed font-sans">
            <li>{sDict.howGithubWorks}</li>
            <li>{sDict.howDiscordWorks}</li>
          </ul>
        </div>
      </form>
    </div>
  );
}
