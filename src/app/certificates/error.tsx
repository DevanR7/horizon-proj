"use client";

import React, { useEffect } from "react";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";

export default function CertificatesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CertificatesError]:", error);
  }, [error]);

  return (
    <PublicErrorFrame>
      <PortfolioErrorState
        type="500"
        error={error}
        reset={reset}
        title="Gagal Memuat Kredensial & Sertifikasi"
        description="Terjadi kendala saat memuat berkas lisensi dan sertifikat pencapaian. Silakan coba muat ulang."
      />
    </PublicErrorFrame>
  );
}
