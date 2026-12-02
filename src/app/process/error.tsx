"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";

export default function ProcessError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ProcessError]:", error);
  }, [error]);

  return (
    <PublicErrorFrame>
      <PortfolioErrorState
        type="500"
        error={error}
        reset={reset}
        title="Gagal Memuat Metodologi & Alur Proses"
        description="Terjadi kendala saat memuat tahapan arsitektur rekayasa perangkat lunak. Silakan coba muat ulang."
      />
    </PublicErrorFrame>
  );
}
