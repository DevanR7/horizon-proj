import type { Metadata } from "next";
import { MetricForm } from "../components/MetricForm";

export const metadata: Metadata = {
  title: "Tambah Metrik Baru | Horizon Admin",
  description: "Tambahkan angka pencapaian produksi dan metrik kuantitatif baru di Horizon CMS.",
};

export default function CreateMetricPage() {
  return <MetricForm mode="create" />;
}
