"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Auto-reload once on stale deployment ChunkLoadError
    const isChunkError =
      error?.name === "ChunkLoadError" ||
      Boolean(
        error?.message &&
          (error.message.includes("ChunkLoadError") ||
            error.message.includes("Failed to load chunk") ||
            error.message.includes("Loading chunk"))
      );

    if (isChunkError && typeof window !== "undefined") {
      const chunkReloadKey = "horizon_chunk_reload_ts";
      const lastReload = sessionStorage.getItem(chunkReloadKey);
      const now = Date.now();
      if (!lastReload || now - Number(lastReload) > 15000) {
        sessionStorage.setItem(chunkReloadKey, String(now));
        window.location.reload();
        return;
      }
    }

    console.error("[RootErrorBoundary] Application runtime error:", error);
  }, [error]);

  return (
    <PublicErrorFrame>
      <PortfolioErrorState type="500" error={error} reset={reset} />
    </PublicErrorFrame>
  );
}
