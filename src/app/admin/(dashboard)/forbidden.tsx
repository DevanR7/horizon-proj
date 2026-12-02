import React from "react";
import type { Metadata } from "next";
import { AdminErrorState } from "@/components/admin/AdminErrorState";

export const metadata: Metadata = {
  title: "403: Akses Ditolak | Horizon Admin",
  description: "Anda tidak memiliki otorisasi keamanan untuk mengakses direktori ini.",
};

export default function AdminForbidden() {
  return (
    <AdminErrorState
      type="403"
      statusCode="403"
      showSecurityNotice={true}
    />
  );
}
