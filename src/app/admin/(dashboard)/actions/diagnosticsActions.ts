"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export interface SystemHealthData {
  status: "healthy" | "degraded" | "unhealthy";
  checkedAt: string;
  database: {
    status: "connected" | "disconnected" | "error";
    latencyMs: number;
    adapter: string;
    totalEntitiesCount: number;
  };
  integrations: {
    googleOAuth: { configured: boolean; status: "ready" | "unconfigured"; label: string };
    geminiOcr: { configured: boolean; status: "ready" | "unconfigured"; label: string };
    githubTelemetry: { configured: boolean; username: string | null; status: "ready" | "unconfigured"; label: string };
    discordPresence: { configured: boolean; userId: string | null; status: "ready" | "unconfigured"; label: string };
    wakatimeStats: { configured: boolean; username: string | null; status: "ready" | "unconfigured"; label: string };
  };
  runtime: {
    environment: string;
    nodeVersion: string;
    nextVersion: string;
    reactVersion: string;
    prismaVersion: string;
    heapUsedMB: number;
    uptimeSeconds: number;
  };
}

export async function getSystemDiagnosticsAction(): Promise<{
  success: boolean;
  data?: SystemHealthData;
  error?: string;
}> {
  await requireAdmin();

  const start = performance.now();
  let dbStatus: "connected" | "disconnected" | "error" = "connected";
  let latencyMs = 0;
  let totalEntitiesCount = 0;

  try {
    await prisma.$queryRaw`SELECT 1`;
    latencyMs = Math.round(performance.now() - start);

    const [projects, exp, skills, certs, msgs, users] = await Promise.all([
      prisma.project.count(),
      prisma.experience.count(),
      prisma.skill.count(),
      prisma.certification.count(),
      prisma.message.count(),
      prisma.user.count(),
    ]);
    totalEntitiesCount = projects + exp + skills + certs + msgs + users;
  } catch (err) {
    dbStatus = "error";
    latencyMs = -1;
  }

  const profile = await prisma.profile.findFirst().catch(() => null);

  const isGoogleOAuth = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const isGemini = Boolean(
    process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  );

  const googleOAuth = {
    configured: isGoogleOAuth,
    status: (isGoogleOAuth ? "ready" : "unconfigured") as "ready" | "unconfigured",
    label: isGoogleOAuth ? "Klien Google OAuth Terkonfigurasi" : "Belum Dikonfigurasi di .env",
  };

  const geminiOcr = {
    configured: isGemini,
    status: (isGemini ? "ready" : "unconfigured") as "ready" | "unconfigured",
    label: isGemini ? "Gemini AI Vision OCR Siap Digunakan" : "Kunci API Belum Dikonfigurasi",
  };

  const hasGithubToken = Boolean(
    (process.env.GITHUB_TOKEN || process.env.GITHUB_PERSONAL_ACCESS_TOKEN || "").trim()
  );

  const githubTelemetry = {
    configured: Boolean(profile?.githubUsername),
    username: profile?.githubUsername || null,
    status: (Boolean(profile?.githubUsername) ? "ready" : "unconfigured") as "ready" | "unconfigured",
    label: profile?.githubUsername
      ? `@${profile.githubUsername}${hasGithubToken ? " (Token PAT Aktif)" : " (Mode Publik)"}`
      : "Username GitHub Belum Diisi",
  };

  const discordPresence = {
    configured: Boolean(profile?.discordUserId),
    userId: profile?.discordUserId || null,
    status: (Boolean(profile?.discordUserId) ? "ready" : "unconfigured") as "ready" | "unconfigured",
    label: profile?.discordUserId ? `ID: ${profile.discordUserId}` : "Discord ID Belum Terhubung",
  };

  const wakatimeStats = {
    configured: Boolean(profile?.wakatimeUser),
    username: profile?.wakatimeUser || null,
    status: (Boolean(profile?.wakatimeUser) ? "ready" : "unconfigured") as "ready" | "unconfigured",
    label: profile?.wakatimeUser ? `@${profile.wakatimeUser}` : "Username WakaTime Belum Diisi",
  };

  const memUsage = process.memoryUsage();
  const heapUsedMB = Math.round(memUsage.heapUsed / (1024 * 1024));

  const allCoreReady = dbStatus === "connected";
  const status: "healthy" | "degraded" | "unhealthy" =
    dbStatus === "error"
      ? "unhealthy"
      : allCoreReady && isGoogleOAuth
      ? "healthy"
      : "degraded";

  return {
    success: true,
    data: {
      status,
      checkedAt: new Date().toISOString(),
      database: {
        status: dbStatus,
        latencyMs,
        adapter: "Prisma Client + PgBouncer Concurrency Pool",
        totalEntitiesCount,
      },
      integrations: {
        googleOAuth,
        geminiOcr,
        githubTelemetry,
        discordPresence,
        wakatimeStats,
      },
      runtime: {
        environment: process.env.NODE_ENV || "development",
        nodeVersion: process.version,
        nextVersion: "16.4.6",
        reactVersion: "19.3.1",
        prismaVersion: "6.19.3",
        heapUsedMB,
        uptimeSeconds: Math.round(process.uptime()),
      },
    },
  };
}
