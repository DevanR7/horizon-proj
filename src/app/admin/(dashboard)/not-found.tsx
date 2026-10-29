import React from "react";
import type { Metadata } from "next";
import { AdminErrorState } from "@/components/admin/AdminErrorState";

export const metadata: Metadata = {
  title: "404 - Halaman Tidak Ditemukan",
  description: "Rute admin atau direktori yang Anda tuju tidak ditemukan di Horizon Admin Panel.",
};

export default function AdminNotFound() {
  return (
    <AdminErrorState
      type="404"
      statusCode="404"
      title="Halaman Tidak Ditemukan"
      description="Rute atau halaman admin yang Anda tuju tidak terdaftar atau telah dipindahkan."
    />
  );
}
