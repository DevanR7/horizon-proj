import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { assertSameOrigin, requireAdmin } from "@/lib/auth";
import {
  validateAndSanitizeSvg,
  verifyUploadedFileMagicBytes,
} from "@/lib/sanitize";
import { resolveSafeUploadFolder, storeUploadedFile } from "@/lib/storage";

// Allow up to 25MB for images/documents, and up to 100MB for video demo uploads
const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const ALLOWED_MIME_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "image/avif": [".avif"],
  "image/svg+xml": [".svg"],
  "application/pdf": [".pdf"],
  "video/mp4": [".mp4"],
  "video/webm": [".webm"],
  "video/quicktime": [".mov"],
  "video/ogg": [".ogv"],
};

const ALLOWED_TYPES = Object.keys(ALLOWED_MIME_EXTENSIONS);

export async function POST(req: NextRequest) {
  try {
    try {
      assertSameOrigin(req.headers);
    } catch {
      return NextResponse.json(
        { success: false, error: "Permintaan lintas domain (CSRF) ditolak." },
        { status: 403 }
      );
    }

    // 1. Enforce Administrator Session Authentication & Role Validation
    try {
      await requireAdmin(true);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Akses ditolak: Anda harus masuk sebagai administrator yang berwenang untuk mengunggah berkas.",
        },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "avatars";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada berkas yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format berkas tidak didukung. Harap unggah format JPG, PNG, WebP, SVG, GIF, AVIF, PDF, atau Video (MP4, WebM, MOV).",
        },
        { status: 400 }
      );
    }

    const isVideo = file.type.startsWith("video/");
    const maxLimit = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxLimit) {
      return NextResponse.json(
        {
          success: false,
          error: `Ukuran berkas melebihi batas maksimal (Maksimal ${isVideo ? "100 MB" : "25 MB"}).`,
        },
        { status: 400 }
      );
    }

    // 2. Tentukan folder penyimpanan yang diizinkan (mencegah directory traversal)
    const safeFolder = resolveSafeUploadFolder(folder, "avatars");

    // 3. Sanitasi ekstensi berkas sesuai MIME type & cegah double-extension attack
    const originalExt = path.extname(file.name).toLowerCase();
    const allowedExtsForMime = ALLOWED_MIME_EXTENSIONS[file.type] || [".jpg"];
    const safeExt = allowedExtsForMime.includes(originalExt)
      ? originalExt
      : allowedExtsForMime[0];

    const baseName = path.basename(file.name, originalExt);
    const secondaryExt = path.extname(baseName).toLowerCase();
    const dangerousExtensions = [".php", ".phtml", ".sh", ".bash", ".exe", ".bat", ".cmd", ".js", ".vbs", ".py", ".pl", ".cgi", ".jar", ".html", ".htm"];
    if (dangerousExtensions.includes(secondaryExt)) {
      return NextResponse.json(
        {
          success: false,
          error: "Peringatan Keamanan: Berkas dengan ekstensi ganda terlarang ditolak.",
        },
        { status: 400 }
      );
    }

    // 4. Baca buffer, verifikasi signature binary (magic-bytes), dan sanitasi khusus jika SVG
    const bytes = await file.arrayBuffer();
    let buffer = Buffer.from(bytes);

    if (!verifyUploadedFileMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Peringatan Keamanan: Isi biner berkas tidak sesuai dengan format tipe berkas yang dideklarasikan.",
        },
        { status: 400 }
      );
    }

    if (safeExt === ".svg" || file.type === "image/svg+xml") {
      const svgText = buffer.toString("utf-8");
      const svgResult = validateAndSanitizeSvg(svgText);
      if (!svgResult.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: svgResult.error || "Berkas SVG tidak valid atau berisiko keamanan (XSS).",
          },
          { status: 400 }
        );
      }
      buffer = Buffer.from(svgResult.sanitized, "utf-8");
    }

    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const fileName = `${safeFolder}-${timestamp}-${randomSuffix}${safeExt}`;

    const stored = await storeUploadedFile({
      folder: safeFolder,
      fileName,
      buffer,
      contentType: file.type,
    });

    return NextResponse.json({
      success: true,
      url: stored.url,
      fileName: stored.fileName,
      provider: stored.provider,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("Upload API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Gagal menyimpan berkas: " + errorMsg,
      },
      { status: 500 }
    );
  }
}
