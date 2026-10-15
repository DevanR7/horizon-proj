import { Metadata } from "next";
import { ExperienceForm } from "../components/ExperienceForm";

export const metadata: Metadata = {
  title: "Tambah Riwayat Pengalaman | Horizon Admin",
  description: "Tambahkan riwayat pengalaman kerja, pendidikan, atau organisasi baru.",
};

export default function CreateExperiencePage() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <ExperienceForm mode="create" />
    </div>
  );
}
