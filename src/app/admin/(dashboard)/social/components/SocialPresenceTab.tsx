"use client";

import React, { useState } from "react";
import {
  Radio,
  Flame,
  Key,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
  Code2,
  Music,
} from "lucide-react";
import { Button, Input, Badge, Alert, GithubIcon, toast } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface SocialPresenceTabProps {
  githubUsername: string;
  setGithubUsername: (val: string) => void;
  discordUserId: string;
  setDiscordUserId: (val: string) => void;
  wakatimeUser: string;
  setWakatimeUser: (val: string) => void;
  matrixHandle: string;
  setMatrixHandle: (val: string) => void;
  pgpKey: string;
  setPgpKey: (val: string) => void;
}

export function SocialPresenceTab({
  githubUsername,
  setGithubUsername,
  discordUserId,
  setDiscordUserId,
  wakatimeUser,
  setWakatimeUser,
  matrixHandle,
  setMatrixHandle,
  pgpKey,
  setPgpKey,
}: SocialPresenceTabProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  // GitHub Test State
  const [testingGithub, setTestingGithub] = useState(false);
  const [githubResult, setGithubResult] = useState<{
    success: boolean;
    message: string;
    profile?: any;
    stats?: any;
  } | null>(null);

  // Discord Test State
  const [testingDiscord, setTestingDiscord] = useState(false);
  const [discordResult, setDiscordResult] = useState<{
    success: boolean;
    connected: boolean;
    message?: string;
    user?: any;
    status?: string;
    isCoding?: boolean;
    codingActivity?: any;
    isListeningSpotify?: boolean;
    spotify?: any;
  } | null>(null);

  // Test GitHub Connection
  const handleTestGithub = async () => {
    const handle = githubUsername.trim();
    if (!handle) {
      toast.warning(sDict.placeholderGithubUsername);
      return;
    }

    setTestingGithub(true);
    setGithubResult(null);

    try {
      const res = await fetch(`/api/stats/github?username=${encodeURIComponent(handle)}`);
      const data = await res.json();

      if (data.success) {
        toast.success(
          sDict.githubSuccess
            .replace("{username}", data.username)
            .replace("{name}", data.profile?.name || data.username)
        );
        setGithubResult({
          success: true,
          message: sDict.githubSuccess
            .replace("{username}", data.username)
            .replace("{name}", data.profile?.name || data.username),
          profile: data.profile,
          stats: data.stats,
        });
      } else {
        toast.error(data.error || sDict.githubFailed);
        setGithubResult({
          success: false,
          message: data.error || sDict.githubFailed,
        });
      }
    } catch (err: any) {
      toast.error(err.message || sDict.githubFailed);
      setGithubResult({
        success: false,
        message: err.message || sDict.githubFailed,
      });
    } finally {
      setTestingGithub(false);
    }
  };

  // Test Discord Lanyard Status
  const handleTestDiscord = async () => {
    const userId = discordUserId.trim();
    if (!userId) {
      toast.warning(sDict.placeholderDiscordId);
      return;
    }

    setTestingDiscord(true);
    setDiscordResult(null);

    try {
      const res = await fetch(`/api/stats/discord?userId=${encodeURIComponent(userId)}`);
      const data = await res.json();

      if (data.success && data.connected) {
        toast.success(sDict.discordSuccess.replace("{username}", data.user?.username || "Discord User"));
        setDiscordResult(data);
      } else {
        toast.error(data.message || sDict.discordFailed);
        setDiscordResult({
          success: false,
          connected: false,
          message: data.message || sDict.discordFailed,
        });
      }
    } catch (err: any) {
      toast.error(err.message || sDict.discordFailed);
      setDiscordResult({
        success: false,
        connected: false,
        message: err.message || sDict.discordFailed,
      });
    } finally {
      setTestingDiscord(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Header Overview Card */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            {sDict.presenceTitle}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
            {sDict.presenceDesc}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="emerald" pulseDot size="sm">
            Real-time Telemetry
          </Badge>
        </div>
      </div>

      {/* 2. Grid: GitHub & Discord Integrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT: GitHub Integration */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-5">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center font-bold">
                <GithubIcon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                  {sDict.githubCardTitle}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  {sDict.githubCardDesc}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Input
              type="text"
              label={sDict.labelGithubUsername}
              placeholder={sDict.placeholderGithubUsername}
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              helperText={sDict.helperGithubUsername}
              leftIcon={<GithubIcon className="w-4 h-4 text-zinc-400" />}
            />

            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleTestGithub}
                disabled={testingGithub || !githubUsername}
                leftIcon={
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${testingGithub ? "animate-spin text-[#800020] dark:text-[#ffb2b6]" : ""}`}
                  />
                }
              >
                {testingGithub ? sDict.githubTesting : sDict.btnTestGithub}
              </Button>

              {githubUsername && (
                <a
                  href={`https://github.com/${githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1 font-medium transition-colors"
                >
                  <span>github.com/{githubUsername}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* GitHub Live Diagnostic with local Alert component */}
          {githubResult && (
            <Alert
              type={githubResult.success ? "success" : "error"}
              title={githubResult.message}
            >
              {githubResult.success && githubResult.stats && (
                <div className="grid grid-cols-3 gap-2 pt-2.5 mt-2 border-t border-emerald-500/20 text-center">
                  <div className="p-2 rounded-lg bg-white/60 dark:bg-black/20">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">
                      {sDict.githubStatContributions}
                    </span>
                    <span className="text-base font-bold font-geist text-zinc-900 dark:text-white">
                      {githubResult.stats.totalContributions || 0}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-white/60 dark:bg-black/20">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">
                      {sDict.githubStatRepos}
                    </span>
                    <span className="text-base font-bold font-geist text-zinc-900 dark:text-white">
                      {githubResult.stats.publicRepos || 0}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-white/60 dark:bg-black/20">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">
                      {sDict.githubStatFollowers}
                    </span>
                    <span className="text-base font-bold font-geist text-zinc-900 dark:text-white">
                      {githubResult.profile?.followers || 0}
                    </span>
                  </div>
                </div>
              )}
            </Alert>
          )}
        </div>

        {/* RIGHT: Discord Lanyard Integration */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-5">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#5865f2] text-white flex items-center justify-center font-bold">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                  {sDict.discordCardTitle}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  {sDict.discordCardDesc}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Input
              type="text"
              label={sDict.labelDiscordId}
              placeholder={sDict.placeholderDiscordId}
              value={discordUserId}
              onChange={(e) => setDiscordUserId(e.target.value)}
              helperText={sDict.helperDiscordId}
              leftIcon={<Radio className="w-4 h-4 text-[#5865f2]" />}
            />

            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleTestDiscord}
                disabled={testingDiscord || !discordUserId}
                leftIcon={
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${testingDiscord ? "animate-spin text-[#5865f2]" : ""}`}
                  />
                }
              >
                {testingDiscord ? sDict.discordTesting : sDict.btnTestDiscord}
              </Button>

              <a
                href="https://discord.gg/lanyard"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#5865f2] hover:underline flex items-center gap-1 font-semibold"
              >
                <span>discord.gg/lanyard</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Discord Live Test Diagnostic Box with Alert and Badge */}
          {discordResult && (
            <Alert
              type={discordResult.success && discordResult.connected ? "success" : "warning"}
              title={
                discordResult.success && discordResult.connected
                  ? `Lanyard Terhubung (@${discordResult.user?.username || "Discord"})`
                  : discordResult.message || sDict.discordFailed
              }
            >
              {discordResult.success && discordResult.connected && (
                <div className="flex flex-col gap-3 mt-2 pt-2 border-t border-emerald-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {discordResult.user?.avatar ? (
                        <img
                          src={discordResult.user.avatar}
                          alt="Discord Avatar"
                          className="w-8 h-8 rounded-full border border-indigo-300 dark:border-indigo-600"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xs">
                          D
                        </div>
                      )}
                      <div>
                        <span className="text-xs font-bold text-zinc-900 dark:text-white block font-geist">
                          {discordResult.user?.username || "Discord"}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          ID: {discordResult.user?.id || discordUserId}
                        </span>
                      </div>
                    </div>

                    {/* Standardized Badge with pulse dot */}
                    <Badge
                      variant={
                        discordResult.status === "online"
                          ? "emerald"
                          : discordResult.status === "idle"
                          ? "amber"
                          : discordResult.status === "dnd"
                          ? "rose"
                          : "zinc"
                      }
                      pulseDot={discordResult.status === "online"}
                      size="sm"
                    >
                      {discordResult.status || "offline"}
                    </Badge>
                  </div>

                  {/* Coding Activity */}
                  {discordResult.codingActivity && (
                    <div className="p-2.5 rounded-lg bg-white/70 dark:bg-black/30 border border-indigo-500/20 flex items-center gap-2.5 text-xs">
                      <Code2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-zinc-900 dark:text-white block truncate">
                          {discordResult.codingActivity.name}
                        </span>
                        {discordResult.codingActivity.details && (
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate">
                            {discordResult.codingActivity.details}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Spotify Activity */}
                  {discordResult.spotify && (
                    <div className="p-2.5 rounded-lg bg-white/70 dark:bg-black/30 border border-emerald-500/20 flex items-center gap-2.5 text-xs">
                      <Music className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-zinc-900 dark:text-white block truncate">
                          {discordResult.spotify.song}
                        </span>
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate">
                          {discordResult.spotify.artist}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Alert>
          )}

          {/* Discord Setup Guide with local Alert component */}
          <Alert type="info" title={sDict.discordGuideTitle}>
            <div className="space-y-1 mt-1 text-[11px] opacity-90">
              <p>{sDict.discordGuideStep1}</p>
              <p>{sDict.discordGuideStep2}</p>
              <p>{sDict.discordGuideStep3}</p>
            </div>
          </Alert>
        </div>
      </div>

      {/* 3. WakaTime & Security Enclave Integration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* WakaTime */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-3 pb-3 border-b border-zinc-100 dark:border-[#27272a]/70">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center font-bold">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                {sDict.wakatimeTitle}
              </h4>
              <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                {sDict.wakatimeDesc}
              </p>
            </div>
          </div>

          <Input
            type="text"
            label={sDict.labelWakatime}
            placeholder={sDict.placeholderWakatime}
            value={wakatimeUser}
            onChange={(e) => setWakatimeUser(e.target.value)}
            helperText="Username WakaTime Anda untuk menyinkronkan jam koding mingguan."
            leftIcon={<Flame className="w-4 h-4 text-cyan-500" />}
          />
        </div>

        {/* Decentralized & Security Enclave (Matrix & PGP) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-3 pb-3 border-b border-zinc-100 dark:border-[#27272a]/70">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                {sDict.enclaveTitle}
              </h4>
              <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                {sDict.enclaveDesc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="text"
              label={sDict.labelMatrix}
              placeholder={sDict.placeholderMatrix}
              value={matrixHandle}
              onChange={(e) => setMatrixHandle(e.target.value)}
              helperText="Protokol Matrix terenkripsi E2EE."
              leftIcon={<Radio className="w-4 h-4 text-emerald-500" />}
            />

            <Input
              type="text"
              label={sDict.labelPgpKey}
              placeholder={sDict.placeholderPgpKey}
              value={pgpKey}
              onChange={(e) => setPgpKey(e.target.value)}
              helperText="Fingerprint kunci PGP publik Anda."
              leftIcon={<Key className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
