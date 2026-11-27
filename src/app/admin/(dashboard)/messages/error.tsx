"use client";

import React, { useEffect } from "react";
import { AdminErrorState } from "@/components/admin";

export default function AdminMessagesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminMessagesError]:", error);
  }, [error]);

  return (
    <AdminErrorState
      error={error}
      reset={reset}
      title="Terjadi Kendala pada Modul Kotak Pesan Masuk"
      type="500"
    />
  );
}
