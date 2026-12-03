export const RESUME_MAX_SIZE_MB = 5;
export const RESUME_MAX_BYTES = RESUME_MAX_SIZE_MB * 1024 * 1024;

export interface UploadedResumeFileResult {
  url: string;
  fileName: string;
  fileSize: number;
}

/**
 * Formats byte counts consistently across resume management cards and modals.
 */
export function formatResumeBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Validates that a selected resume file matches PDF extension, MIME type, and 5 MB size cap.
 */
export function validateResumePdfFile(
  selectedFile: File
): { valid: true } | { valid: false; error: string; toastMessage: string } {
  const extension = selectedFile.name.split(".").pop()?.toLowerCase();
  if (extension !== "pdf" || selectedFile.type !== "application/pdf") {
    return {
      valid: false,
      error: "Format berkas tidak valid. Hanya berkas PDF (.pdf) yang diperbolehkan.",
      toastMessage: "Format tidak didukung. Harap pilih berkas PDF.",
    };
  }

  if (selectedFile.size > RESUME_MAX_BYTES) {
    return {
      valid: false,
      error: `Ukuran berkas (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal ${RESUME_MAX_SIZE_MB} MB.`,
      toastMessage: `Ukuran berkas melebihi batas maksimal ${RESUME_MAX_SIZE_MB} MB.`,
    };
  }

  return { valid: true };
}

/**
 * Uploads a validated PDF file to the admin resume endpoint (which checks magic bytes `%PDF-`).
 */
export async function uploadResumePdfFile(file: File): Promise<UploadedResumeFileResult> {
  const uploadFormData = new FormData();
  uploadFormData.append("file", file);

  const uploadRes = await fetch("/api/admin/resumes/upload", {
    method: "POST",
    body: uploadFormData,
  });

  const uploadData = await uploadRes.json().catch(() => null);
  if (!uploadRes.ok || !uploadData?.success || !uploadData?.url) {
    throw new Error(uploadData?.error || "Gagal mengunggah berkas CV.");
  }

  return {
    url: uploadData.url as string,
    fileName: (uploadData.fileName as string) || file.name,
    fileSize: Number(uploadData.fileSize || file.size),
  };
}
