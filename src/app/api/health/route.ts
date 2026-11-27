import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const parts: string[] = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(" ");
}

export async function GET() {
  const uptimeSeconds = Math.floor(process.uptime());
  const mem = process.memoryUsage();

  const memoryInfo = {
    heapUsedMB: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
    heapTotalMB: Math.round((mem.heapTotal / 1024 / 1024) * 100) / 100,
    rssMB: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
  };

  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache",
  };

  try {
    const startTime = performance.now();

    // Ping database dengan batas waktu 3500ms
    const pingPromise = prisma.$queryRaw`SELECT 1`;
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Database connection ping timed out (3500ms)")), 3500)
    );

    await Promise.race([pingPromise, timeoutPromise]);
    const latencyMs = Math.round(performance.now() - startTime);

    return NextResponse.json(
      {
        status: "healthy",
        timestamp: new Date().toISOString(),
        service: "Project Horizon Arc",
        environment: process.env.NODE_ENV || "development",
        uptime: {
          seconds: uptimeSeconds,
          formatted: formatUptime(uptimeSeconds),
        },
        database: {
          status: "connected",
          engine: "PostgreSQL (Prisma)",
          latencyMs,
        },
        memory: memoryInfo,
      },
      {
        status: 200,
        headers,
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        service: "Project Horizon Arc",
        environment: process.env.NODE_ENV || "development",
        uptime: {
          seconds: uptimeSeconds,
          formatted: formatUptime(uptimeSeconds),
        },
        database: {
          status: "disconnected",
          engine: "PostgreSQL (Prisma)",
          error: error?.message || "Database connection unavailable",
        },
        memory: memoryInfo,
      },
      {
        status: 503,
        headers,
      }
    );
  }
}
