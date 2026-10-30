import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { MetricsClient } from "./MetricsClient";
import { MetricItem } from "./components/MetricsStatsCards";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Key Metrics & Stats | Horizon Admin",
  description: "Kelola statistik pencapaian, angka metrik animasi, dan integrasi telemetri.",
};

export default async function MetricsPage() {
  let metrics: MetricItem[] = [];
  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM "Metric" ORDER BY "order" ASC`
    );
    metrics = (rows || []).map((r) => ({
      id: r.id,
      label: r.label,
      value: Number(r.value),
      prefix: r.prefix ?? null,
      suffix: r.suffix ?? null,
      decimals: r.decimals ?? 0,
      order: r.order ?? 0,
      description: r.description ?? null,
      isFeatured: r.isFeatured ?? true,
    }));
  } catch (err) {
    console.error("Error fetching metrics:", err);
  }

  const profile = await getProfile();

  return (
    <MetricsClient
      initialMetrics={metrics}
      initialTelemetry={{
        githubUsername: (profile as any)?.githubUsername || "DevanR7",
        discordUserId: (profile as any)?.discordUserId || "",
        wakatimeUser: (profile as any)?.wakatimeUser || "",
      }}
    />
  );
}
