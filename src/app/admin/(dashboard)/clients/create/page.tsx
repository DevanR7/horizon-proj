import { Metadata } from "next";
import { PartnerForm } from "../components/PartnerForm";

export const metadata: Metadata = {
  title: "Tambah Klien & Partner | Horizon Admin",
  description: "Tambahkan entitas klien komersial, mitra kolaborasi, atau instansi baru ke portofolio.",
};

export default function CreateClientPage() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <PartnerForm mode="create" />
    </div>
  );
}
