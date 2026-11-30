import { NextRequest, NextResponse } from "next/server";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { VALID_UPLOAD_FOLDERS } from "@/lib/storage";

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".ogv": "video/ogg",
};

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

/**
 * Fallback media streamer for runtime-uploaded files in `public/uploads/`
 * when running `next start` on a standalone Node/VPS server without external object storage.
 */
export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { path: segments } = await context.params;
    if (!Array.isArray(segments) || segments.length !== 2) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const [folder, fileName] = segments;
    if (
      !(VALID_UPLOAD_FOLDERS as readonly string[]).includes(folder) ||
      !fileName ||
      fileName.includes("..") ||
      fileName.includes("/") ||
      fileName.includes("\\")
    ) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const ext = path.extname(fileName).toLowerCase();
    const mimeType = EXT_TO_MIME[ext];
    if (!mimeType) {
      return new NextResponse("Unsupported Media Type", { status: 415 });
    }

    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads") + path.sep;
    const resolvedPath = path.resolve(uploadsRoot, folder, fileName);
    if (!resolvedPath.startsWith(uploadsRoot)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const fileInfo = await stat(resolvedPath).catch(() => null);
    if (!fileInfo || !fileInfo.isFile()) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const buffer = await readFile(resolvedPath);
    const headers: Record<string, string> = {
      "Content-Type": mimeType,
      "Content-Length": String(buffer.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    };

    if (ext === ".svg") {
      headers["Content-Security-Policy"] =
        "default-src 'none'; style-src 'unsafe-inline'; sandbox";
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers,
    });
  } catch {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
