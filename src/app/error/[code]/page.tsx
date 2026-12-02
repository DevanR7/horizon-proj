import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";
import { PortfolioErrorState, type PortfolioErrorType } from "@/components/portfolio/PortfolioErrorState";
import { NotFoundView } from "@/components/portfolio/NotFoundView";
import {
  HTTP_ERROR_CATALOG,
  SUPPORTED_HTTP_ERROR_CODES,
  normalizeHttpErrorCode,
} from "@/lib/http-errors";

export function generateStaticParams() {
  return SUPPORTED_HTTP_ERROR_CODES.map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const resolved = normalizeHttpErrorCode(code);
  if (!resolved) {
    return {
      title: "404: Halaman Tidak Ditemukan | Horizon",
      robots: { index: false, follow: false },
    };
  }
  const def = HTTP_ERROR_CATALOG[resolved];
  return {
    title: `${def.code}: ${def.id.title} | Horizon`,
    description: def.id.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

function mapCodeToPortfolioType(code: string): PortfolioErrorType {
  if (code === "DB") return "database";
  if (code === "SYNC") return "chunk";
  return code as PortfolioErrorType;
}

export default async function HttpStatusErrorPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const resolved = normalizeHttpErrorCode(code);

  if (!resolved) {
    notFound();
  }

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
