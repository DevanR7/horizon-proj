import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminErrorState, type AdminErrorType } from "@/components/admin/AdminErrorState";
import { HTTP_ERROR_CATALOG, normalizeHttpErrorCode } from "@/lib/http-errors";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const resolved = normalizeHttpErrorCode(code);
  if (!resolved) {
    return {
      title: "404: Halaman Tidak Ditemukan | Horizon Admin",
    };
  }
  const def = HTTP_ERROR_CATALOG[resolved];
  return {
    title: `${def.code}: ${def.id.title}`,
    description: def.id.description,
  };
}

function mapCodeToAdminType(code: string): AdminErrorType {
  if (code === "DB") return "database";
  if (code === "SYNC") return "chunk";
  return code as AdminErrorType;
}

export default async function AdminHttpStatusErrorPage({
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
    <AdminErrorState
      type={mapCodeToAdminType(def.code)}
      statusCode={def.code}
      showSecurityNotice={def.code === "401" || def.code === "403"}
    />
  );
}
