import { Metadata } from "next";
import { SkillForm } from "../components/SkillForm";

export const metadata: Metadata = {
  title: "Tambah Keahlian & Tech Stack | Horizon Admin",
  description: "Tambahkan teknologi atau keahlian baru ke running ticker pita beranda dan portofolio.",
};

export default function CreateSkillPage() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <SkillForm mode="create" />
    </div>
  );
}
