import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import prisma from "@/lib/prisma";
import { getProfile, getPrimaryResume, getTotalResumesCount } from "@/lib/profile";
import { findActiveResumeById } from "@/lib/resumes-db";
import { hashIp } from "@/lib/analytics";
import { consumeRateLimit, getClientIp, isDuplicatePayload } from "@/lib/rate-limit";
import { sanitizeUrl } from "@/lib/sanitize";

const BOT_UA_PATTERN = /bot|crawl|spider|slurp|curl|wget|python|headless|postman/i;

function sanitizeDownloadFilename(rawName?: string | null): string {
  const cleaned = (rawName || "Resume.pdf")
    .replace(/[^a-zA-Z0-9._\-() ]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 96);
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export async function GET(req: NextRequest) {
  try {
    const idParam = req.nextUrl.searchParams.get("id");
    const forceAttachment = req.nextUrl.searchParams.get("download") === "1";

    let targetResume = null;

    if (idParam !== null) {
      const parsedId = parseInt(idParam, 10);
      if (Number.isNaN(parsedId) || parsedId <= 0) {
        return NextResponse.json(
          { success: false, error: "ID dokumen CV tidak valid." },
          { status: 400 }
        );
      }

      targetResume = await findActiveResumeById(parsedId).catch(() => null);

      if (!targetResume) {
        return NextResponse.json(
          { success: false, error: "Dokumen CV tidak aktif atau tidak ditemukan." },
          { status: 404 }
        );
      }
    } else {
      targetResume = await getPrimaryResume().catch(() => null);
    }

    let rawUrl: string | null = targetResume?.fileUrl || null;

    // Only fall back to legacy profile.cvUrl when zero Resume rows exist in CMS
    if (!rawUrl) {
      const totalResumes = await getTotalResumesCount();
      if (totalResumes === 0) {
        const profile = await getProfile().catch(() => null);
        rawUrl = profile?.cvUrl || null;
      }
    }

    const safeUrl = sanitizeUrl(rawUrl, { allowRelative: true });

    if (!safeUrl) {
      return NextResponse.json(
        { success: false, error: "Tidak ada dokumen CV aktif yang tersedia saat ini." },
        { status: 404 }
      );
    }

    // Track genuine human downloads with IP + resume deduplication
    if (targetResume?.id) {
      const ua = req.headers.get("user-agent") || "";
      const clientIp = getClientIp(req.headers);
      const ipHash = hashIp(clientIp);
      const rateLimit = consumeRateLimit(`cv_dl_rate_${ipHash}`, 20, 60 * 1000);
      const dedupeKey = `cv_dl_${ipHash}_${targetResume.id}`;

      if (
        !BOT_UA_PATTERN.test(ua) &&
        rateLimit.allowed &&
        !isDuplicatePayload(dedupeKey, 60 * 1000)
      ) {
        await prisma.resume
          .update({
            where: { id: targetResume.id },
            data: { downloadCount: { increment: 1 } },
          })
          .catch(() => null);
      }
    }

    // Redirect safely when stored on external Object Storage / CDN
    if (safeUrl.startsWith("https://") || safeUrl.startsWith("http://")) {
      const redirectRes = NextResponse.redirect(safeUrl, 302);
      redirectRes.headers.set("Cache-Control", "no-store");
      return redirectRes;
    }

    // Serve local file under public/uploads with strict path-traversal containment
    if (safeUrl.startsWith("/uploads/")) {
      const uploadsRoot = path.resolve(process.cwd(), "public", "uploads") + path.sep;
      const resolvedPath = path.resolve(process.cwd(), "public", safeUrl.replace(/^\/+/, ""));

      if (!resolvedPath.startsWith(uploadsRoot)) {
        return NextResponse.json(
          { success: false, error: "Path dokumen tidak valid." },
          { status: 400 }
        );
      }

      const fileBuffer = await readFile(resolvedPath).catch(() => null);
      if (!fileBuffer) {
        return NextResponse.json(
          { success: false, error: "Berkas CV tidak ditemukan di penyimpanan." },
          { status: 404 }
        );
      }

      const fileName = sanitizeDownloadFilename(
        targetResume?.fileName || path.basename(resolvedPath)
      );
      const disposition = forceAttachment ? "attachment" : "inline";

      return new NextResponse(new Uint8Array(fileBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `${disposition}; filename="${fileName}"`,
          "Content-Length": String(fileBuffer.byteLength),
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-cache",
        },
      });
    }

    return NextResponse.redirect(new URL(safeUrl, req.url), 302);
  } catch (error) {
    console.error("[Resume Download API Error]:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memproses unduhan berkas CV." },
      { status: 500 }
    );
  }
}
