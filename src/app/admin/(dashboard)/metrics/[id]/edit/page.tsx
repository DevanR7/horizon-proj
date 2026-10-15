import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { MetricForm, MetricFormData } from "../../components/MetricForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Edit Metrik | Horizon Admin" };

  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT "label" FROM "Metric" WHERE id = $1`,
      numId
    );
    const metric = rows[0];
    return {
      title: metric
        ? `Edit: ${metric.label} | Horizon Admin`
        : "Edit Metrik | Horizon Admin",
      description: "Perbarui informasi dan konfigurasi metrik produksi.",
    };
  } catch {
    return { title: "Edit Metrik | Horizon Admin" };
  }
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

  let metric: MetricFormData | null = null;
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
        prefix: r.prefix ?? "",
        suffix: r.suffix ?? "",
        decimals: r.decimals ?? 0,
        order: r.order ?? 0,
        description: r.description ?? "",
        isFeatured: r.isFeatured ?? true,
      };
    }
  } catch (err) {
    console.error("Error fetching metric for edit:", err);
  }

  if (!metric) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <MetricForm initialMetric={metric} mode="edit" />
    </div>
  );
}
