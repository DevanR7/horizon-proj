"use client";

import React, { useEffect } from "react";
import { AdminErrorState } from "@/components/admin";

export default function AdminPillarsProcessError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminPillarsProcessError]:", error);
  }, [error]);

  return (
    <AdminErrorState
      error={error}
      reset={reset}
      title="Terjadi Kendala pada Modul Pilar & Metodologi"
      type="500"
    />
  );
}
