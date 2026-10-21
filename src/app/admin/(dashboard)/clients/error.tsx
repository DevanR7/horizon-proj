"use client";

import React from "react";
import { AdminErrorState } from "@/components/admin";

export default function AdminClientsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AdminErrorState
      error={error}
      reset={reset}
      title="Terjadi Masalah pada Modul Klien & Mitra"
      type="500"
    />
  );
}
