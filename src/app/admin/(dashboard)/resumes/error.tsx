"use client";

import React, { useEffect } from "react";
import { AdminErrorState } from "@/components/admin";

export default function AdminResumesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminResumesError]:", error);
  }, [error]);

  return (
    <AdminErrorState
      error={error}
      reset={reset}
      title="Terjadi Kendala pada Modul Berkas CV & Resume"
      type="500"
    />
  );
}
