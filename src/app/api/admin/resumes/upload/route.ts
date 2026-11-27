import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { assertSameOrigin, requireAdmin } from "@/lib/auth";

// Strict 5MB limit as requested by user
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// PDF Magic Bytes: %PDF- (0x25, 0x50, 0x44, 0x46, 0x2D)
const PDF_MAGIC_BYTES = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]);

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

    // 1. Enforce Administrator Session against DB tokenVersion
    try {
      await requireAdmin(true);
    } catch {
      return NextResponse.json(
        { success: false, error: "Akses ditolak: Sesi administrator diperlukan." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada berkas yang diunggah." },
        { status: 400 }
      );
    }

    // 2. Validate Size (Max 5MB)
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: `Ukuran berkas melebihi batas maksimal 5 MB (Ukuran berkas Anda: ${(file.size / (1024 * 1024)).toFixed(2)} MB).`,
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Berkas kosong tidak dapat diunggah." },
        { status: 400 }
      );
    }

    // 3. Validate MIME Type and Extension
    const rawExtension = path.extname(file.name).toLowerCase();
    if (file.type !== "application/pdf" || rawExtension !== ".pdf") {
      return NextResponse.json(
        {
          success: false,
          error: "Hanya dokumen berformat PDF (.pdf) yang diizinkan untuk berkas CV.",
        },
        { status: 400 }
      );
    }

    // Check for double extension attacks (e.g., evil.php.pdf, script.sh.pdf)
    const baseNameWithoutPdf = path.basename(file.name, rawExtension);
    const secondaryExt = path.extname(baseNameWithoutPdf).toLowerCase();
    const dangerousExtensions = [".php", ".phtml", ".sh", ".bash", ".exe", ".bat", ".cmd", ".js", ".vbs", ".py", ".pl", ".cgi", ".jar", ".html", ".htm", ".svg"];
    if (dangerousExtensions.includes(secondaryExt)) {
      return NextResponse.json(
        {
          success: false,
          error: "Peringatan Keamanan: Berkas dengan ekstensi ganda yang mencurigakan ditolak.",
        },
        { status: 400 }
      );
    }

    // 4. Binary Magic Bytes Inspection (Deep file content verification)
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Verify first 5 bytes match %PDF-
    if (buffer.length < 5 || !buffer.subarray(0, 5).equals(PDF_MAGIC_BYTES)) {
      return NextResponse.json(
        {
          success: false,
          error: "Peringatan Keamanan: Berkas bukan merupakan dokumen PDF yang sah (Signature binary tidak cocok).",
        },
        { status: 400 }
      );
    }

    // 5. Secure Random Filename Generation
    const timestamp = Date.now();
    const randomHex = crypto.randomBytes(6).toString("hex");
    const safeStoredFileName = `cv-${timestamp}-${randomHex}.pdf`;

    // 6. Target Directory & Write File
    const targetDir = path.join(process.cwd(), "public", "uploads", "resumes");
    await mkdir(targetDir, { recursive: true });

    const targetFilePath = path.join(targetDir, safeStoredFileName);
    await writeFile(targetFilePath, buffer);

    const publicUrl = `/uploads/resumes/${safeStoredFileName}`;

    // Clean original filename for display
    const sanitizedOriginalName = file.name.replace(/[^a-zA-Z0-9._\-\s()]/g, "_").slice(0, 100);

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: sanitizedOriginalName,
      fileSize: file.size,
    });
  } catch (error: any) {
    console.error("Resume Upload Security Handler error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Terjadi kesalahan saat memproses unggahan berkas CV.",
      },
      { status: 500 }
    );
  }
}
