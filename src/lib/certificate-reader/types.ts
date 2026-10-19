export interface ExtractedCertificateData {
  type?: "CERTIFICATION" | "COURSE" | "BOOTCAMP" | "WORKSHOP";
  name: string;
  issuer: string;
  category: string;
  issueDate: string; // YYYY-MM-DD
  expiryDate?: string | null; // YYYY-MM-DD
  doesNotExpire: boolean;
  credentialId?: string | null;
  credentialUrl?: string | null;
  skills?: string | null;
  description?: string | null;
  fileUrl?: string | null;
  rawText?: string;
  confidence?: number;
  sourceEngine: "gemini" | "local_ocr" | "pdf_text";
  detectedFields: string[];
}

export interface CertificateReaderProgress {
  stage: "idle" | "reading_file" | "extracting_pdf" | "ocr_processing" | "ai_analyzing" | "parsing" | "complete" | "error";
  message: string;
  percent: number;
}
