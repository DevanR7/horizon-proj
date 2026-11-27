import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { MetricDetailClient } from "./MetricDetailClient";
import { MetricItem } from "../components/MetricsStatsCards";

const getMetricById = cache(async (id: number) => {
  return prisma.metric.findUnique({
    where: { id },
  });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Detail Metrik | Horizon Admin" };

  const metric = await getMetricById(numId).catch(() => null);
  return {
    title: metric
      ? `${metric.prefix || ""}${metric.value}${metric.suffix || ""} ${metric.label} | Horizon Admin`
      : "Detail Metrik | Horizon Admin",
    description: "Detail konfigurasi metrik pencapaian produksi portofolio.",
  };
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

  const r = await getMetricById(numId);
  if (!r) {
    notFound();
  }

  const metric: MetricItem = {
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

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <MetricDetailClient metric={metric} />
    </div>
  );
}
