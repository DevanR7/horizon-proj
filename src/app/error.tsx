"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";

export default function GlobalError({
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
      const chunkReloadKey = "horizon_chunk_reload_ts";
      const lastReload = sessionStorage.getItem(chunkReloadKey);
      const now = Date.now();
      // Auto-reload once if not reloaded within the last 15 seconds
      if (!lastReload || now - Number(lastReload) > 15000) {
        sessionStorage.setItem(chunkReloadKey, String(now));
        window.location.reload();
        return;
      }
    }

    console.error("[GlobalError] Application runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f8f9ff] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 px-4 font-sans relative selection:bg-sky-500/30 selection:text-white">
      <PortfolioErrorState type="500" error={error} reset={reset} />
    </div>
  );
}
