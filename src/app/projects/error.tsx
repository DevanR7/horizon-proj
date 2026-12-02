"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";

export default function ProjectsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ProjectsError]:", error);
  }, [error]);

  return (
    <PublicErrorFrame>
      <PortfolioErrorState
        type="500"
        error={error}
        reset={reset}
        title="Gagal Memuat Galeri Proyek"
        description="Terjadi kendala saat memuat katalog studi kasus dan arsip proyek. Silakan coba muat ulang."
      />
    </PublicErrorFrame>
  );
}
