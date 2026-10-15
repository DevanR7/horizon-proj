import { Metadata } from "next";
import { ActivityForm } from "../components/ActivityForm";

export const metadata: Metadata = {
  title: "Tambah Kegiatan & Organisasi | Horizon Admin",
  description: "Tambahkan rekam jejak kepengurusan organisasi mahasiswa, kepanitiaan, atau asisten akademik baru.",
};

export default async function CreateActivityPage({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const defaultType = resolvedParams?.type;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <ActivityForm mode="create" defaultType={defaultType} />
    </div>
  );
}
