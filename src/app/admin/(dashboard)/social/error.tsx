"use client";

import React, { useEffect } from "react";
import { AdminErrorState } from "@/components/admin";

export default function AdminSocialError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminSocialError]:", error);
  }, [error]);

  return (
    <AdminErrorState
      error={error}
      reset={reset}
      title="Terjadi Kendala pada Modul Saluran Sosial & Kehadiran"
      type="500"
    />
  );
}
