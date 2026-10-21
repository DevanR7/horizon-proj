import React from "react";
import type { Metadata } from "next";
import { AdminErrorState } from "@/components/admin/AdminErrorState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "403 - Akses Ditolak",
  description: "Akses ke halaman ini dibatasi oleh hak otorisasi administrator.",
};

export default function AdminForbiddenPage() {
  return (
    <AdminErrorState
      type="403"
      statusCode="403"
      title="Akses Dibatasi"
      description="Sesi administrator Anda tidak memiliki izin atau otorisasi yang memadai untuk membuka halaman atau tindakan ini."
      showSecurityNotice={true}
    />
  );
}
