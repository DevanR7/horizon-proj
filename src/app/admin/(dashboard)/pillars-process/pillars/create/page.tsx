import { PillarForm } from "../../components/PillarForm";

export const metadata = {
  title: "Tambah Pilar Kapabilitas | Horizon Admin",
  description: "Form pembuatan pilar kapabilitas baru untuk halaman /about.",
};

export default function CreatePillarPage() {
  return <PillarForm isEdit={false} />;
}
