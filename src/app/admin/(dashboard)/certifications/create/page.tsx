import { Metadata } from "next";
import { CertificationForm } from "../components/CertificationForm";

export const metadata: Metadata = {
  title: "Tambah Sertifikasi | Horizon Admin",
  description: "Tambahkan kredensial sertifikasi dan lisensi profesional baru.",
};

export default function CreateCertificationPage() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <CertificationForm mode="create" />
    </div>
  );
}
