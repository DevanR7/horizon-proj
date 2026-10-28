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
    // Graceful recovery for ChunkLoadError (triggered when client has stale chunks after dev recompile or new build deployment)
    const isChunkError =
      error?.name === "ChunkLoadError" ||
      Boolean(
        error?.message &&
          (error.message.includes("ChunkLoadError") ||
            error.message.includes("Failed to load chunk") ||
            error.message.includes("Loading chunk"))
      );

    if (isChunkError && typeof window !== "undefined") {
      const chunkReloadKey = "horizon_admin_chunk_reload_ts";
      const lastReload = sessionStorage.getItem(chunkReloadKey);
      const now = Date.now();
      // Auto-reload once if not reloaded within the last 15 seconds
      if (!lastReload || now - Number(lastReload) > 15000) {
        sessionStorage.setItem(chunkReloadKey, String(now));
        window.location.reload();
        return;
      }
    }

    console.error("[AdminDashboardError] Unhandled error in admin layout:", error);
  }, [error]);

  return <AdminErrorState type="500" error={error} reset={reset} />;
}
