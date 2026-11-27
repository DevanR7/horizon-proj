import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { MetricForm, MetricFormData } from "../../components/MetricForm";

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
  if (isNaN(numId)) return { title: "Edit Metrik | Horizon Admin" };

  const metric = await getMetricById(numId).catch(() => null);
  return {
    title: metric
      ? `Edit: ${metric.label} | Horizon Admin`
      : "Edit Metrik | Horizon Admin",
    description: "Perbarui informasi dan konfigurasi metrik produksi.",
  };
}

export default async function EditMetricPage({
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

  const metric: MetricFormData = {
    id: r.id,
    label: r.label,
    value: Number(r.value),
    prefix: r.prefix ?? "",
    suffix: r.suffix ?? "",
    decimals: r.decimals ?? 0,
    order: r.order ?? 0,
    description: r.description ?? "",
    isFeatured: r.isFeatured ?? true,
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <MetricForm initialMetric={metric} mode="edit" />
    </div>
  );
}
