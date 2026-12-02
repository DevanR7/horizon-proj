"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";

export default function AboutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AboutError]:", error);
  }, [error]);

  return (
    <PublicErrorFrame>
      <PortfolioErrorState
        type="500"
        error={error}
        reset={reset}
        title="Gagal Memuat Profil & Filosofi Rekayasa"
        description="Terjadi kendala saat memuat biografi, pilar kapabilitas, dan riwayat kolaborasi. Silakan coba muat ulang."
      />
    </PublicErrorFrame>
  );
}
