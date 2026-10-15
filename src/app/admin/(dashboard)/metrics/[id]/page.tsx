import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { MetricDetailClient } from "./MetricDetailClient";
import { MetricItem } from "../components/MetricsStatsCards";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Detail Metrik | Horizon Admin" };

  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT "label", "value", "prefix", "suffix" FROM "Metric" WHERE id = $1`,
      numId
    );
    const metric = rows[0];
    return {
      title: metric
        ? `${metric.prefix || ""}${metric.value}${metric.suffix || ""} ${metric.label} | Horizon Admin`
        : "Detail Metrik | Horizon Admin",
      description: "Detail konfigurasi metrik pencapaian produksi portofolio.",
    };
  } catch {
    return { title: "Detail Metrik | Horizon Admin" };
  }
}

export default async function MetricDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    notFound();
  }

  let metric: MetricItem | null = null;
  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM "Metric" WHERE id = $1`,
      numId
    );
    if (rows && rows[0]) {
      const r = rows[0];
      metric = {
        id: r.id,
        label: r.label,
        value: Number(r.value),
        prefix: r.prefix ?? null,
        suffix: r.suffix ?? null,
        decimals: r.decimals ?? 0,
        order: r.order ?? 0,
        description: r.description ?? null,
        isFeatured: r.isFeatured ?? true,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      };
    }
  } catch (err) {
    console.error("Error fetching metric:", err);
  }

  if (!metric) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <MetricDetailClient metric={metric} />
    </div>
  );
}
