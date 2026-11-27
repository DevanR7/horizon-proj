"use client";

import React, { useEffect } from "react";
import { AdminErrorState } from "@/components/admin";

export default function AdminSkillsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminSkillsError]:", error);
  }, [error]);

  return (
    <AdminErrorState
      error={error}
      reset={reset}
      title="Terjadi Kendala pada Modul Keahlian & Teknologi"
      type="500"
    />
  );
}
