import type { Metadata } from "next";
import { ProjectForm } from "../components/ProjectForm";

export const metadata: Metadata = {
  title: "Tambah Proyek Baru",
  description: "Buat studi kasus proyek portofolio baru di Horizon CMS.",
};

export default function CreateProjectPage() {
  return <ProjectForm mode="create" />;
}
