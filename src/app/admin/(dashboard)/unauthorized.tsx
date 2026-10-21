import React from "react";
import type { Metadata } from "next";
import { AdminErrorState } from "@/components/admin/AdminErrorState";

export const metadata: Metadata = {
  title: "401 - Otorisasi Diperlukan | Horizon Admin",
  description: "Otorisasi akun diperlukan untuk mengakses halaman ini.",
};

export default function AdminUnauthorized() {
  return (
    <AdminErrorState
      type="403"
      statusCode="401"
      title="Autentikasi Diperlukan"
      description="Sesi Anda telah kedaluwarsa atau belum terverifikasi. Silakan masuk kembali dengan kredensial administrator Anda untuk melanjutkan."
      showSecurityNotice={true}
    />
  );
}
