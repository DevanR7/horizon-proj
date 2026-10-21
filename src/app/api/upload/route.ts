import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { getSession } from "@/lib/auth";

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
const VALID_FOLDERS = [
  "avatars",
  "projects",
  "skills",
  "documents",
  "media",
  "certificates",
  "activities",
  "videos",
  "clients",
];

export async function POST(req: NextRequest) {
  try {
    // 1. Enforce Administrator Session Authentication
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: "Akses ditolak: Anda harus masuk sebagai administrator untuk mengunggah berkas.",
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
    const safeFolder = VALID_FOLDERS.includes(folder) ? folder : "avatars";
    const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
    await mkdir(uploadDir, { recursive: true });

    // 3. Sanitasi ekstensi berkas sesuai MIME type
    const originalExt = path.extname(file.name).toLowerCase();
    const allowedExtsForMime = ALLOWED_MIME_EXTENSIONS[file.type] || [".jpg"];
    const safeExt = allowedExtsForMime.includes(originalExt)
      ? originalExt
      : allowedExtsForMime[0];

    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const fileName = `${safeFolder}-${timestamp}-${randomSuffix}${safeExt}`;
    const filePath = path.join(uploadDir, fileName);

    // 4. Tulis buffer ke sistem penyimpanan
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${safeFolder}/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName,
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
