"use client";

import React, { useEffect } from "react";
import { AdminErrorState } from "@/components/admin/AdminErrorState";

export default function AdminDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminDashboardError] Unhandled error in admin layout:", error);
  }, [error]);

  return <AdminErrorState type="500" error={error} reset={reset} />;
}
