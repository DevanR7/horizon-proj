import type { Metadata } from "next";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";
import { PortfolioErrorState, type PortfolioErrorType } from "@/components/portfolio/PortfolioErrorState";
import { NotFoundView } from "@/components/portfolio/NotFoundView";
import { HTTP_ERROR_CATALOG, normalizeHttpErrorCode } from "@/lib/http-errors";

export const metadata: Metadata = {
  title: "Status & Pemulihan Sistem | Horizon",
  description: "Halaman informasi status HTTP dan pemulihan kendala layanan Horizon.",
  robots: {
    index: false,
    follow: false,
  },
};

function mapCodeToPortfolioType(code: string): PortfolioErrorType {
  if (code === "DB") return "database";
  if (code === "SYNC") return "chunk";
  return code as PortfolioErrorType;
}

export default async function ErrorStatusIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; type?: string }>;
}) {
  const { code, type } = await searchParams;
  const resolved = normalizeHttpErrorCode(code || type) || "500";
  const def = HTTP_ERROR_CATALOG[resolved];

  return (
    <PublicErrorFrame>
      {def.code === "404" ? (
        <NotFoundView />
      ) : (
        <PortfolioErrorState
          type={mapCodeToPortfolioType(def.code)}
          statusCode={def.code}
        />
      )}
    </PublicErrorFrame>
  );
}
