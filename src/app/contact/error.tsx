"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";

export default function ContactError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ContactError]:", error);
  }, [error]);

  return (
    <PublicErrorFrame>
      <PortfolioErrorState
        type="500"
        error={error}
        reset={reset}
        title="Gagal Memuat Formulir Kontak"
        description="Terjadi kendala saat memuat saluran komunikasi dan formulir kirim pesan. Silakan coba muat ulang."
      />
    </PublicErrorFrame>
  );
}
