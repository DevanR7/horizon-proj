import { ExtractedCertificateData, CertificateReaderProgress } from "./types";
import { parseCertificateText } from "./heuristic-parser";

type ProgressCallback = (progress: CertificateReaderProgress) => void;

/**
 * Client-side document reader supporting:
 * 1. Image files (PNG, JPG, WebP) via Tesseract.js OCR
 * 2. Digital PDFs (with text layer) via pdfjs-dist (instant & accurate)
 * 3. Scanned PDFs (photocopy / photo inside PDF) via pdfjs-dist canvas rendering + Tesseract.js OCR
 */
export async function readCertificateClient(
  file: File,
  onProgress?: ProgressCallback
): Promise<ExtractedCertificateData> {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    return readPdfDocument(file, onProgress);
  } else {
    return readImageDocument(file, onProgress);
  }
}

/**
 * Process PDF document (detects if digital text exists, or falls back to canvas OCR for scans)
 */
async function readPdfDocument(
  file: File,
  onProgress?: ProgressCallback
): Promise<ExtractedCertificateData> {
  onProgress?.({
    stage: "extracting_pdf",
    message: "Membuka dan membaca struktur berkas PDF...",
    percent: 15,
  });

  const pdfjsLib = await import("pdfjs-dist/build/pdf.mjs");

  // Configure worker from unpkg or cdnjs if not already configured
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;

  let combinedText = "";
  const numPages = Math.min(pdfDoc.numPages, 2); // Certificates are typically 1-2 pages

  // 1. First attempt: Extract digital text layer
  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(" ");
    combinedText += "\n" + pageText;
  }

  // 2. If sufficient digital text was extracted (native digital PDF)
  if (combinedText.trim().length >= 40) {
    onProgress?.({
      stage: "parsing",
      message: "Menganalisis data sertifikat dari teks PDF...",
      percent: 85,
    });

    const parsed = parseCertificateText(combinedText);
    parsed.sourceEngine = "pdf_text";
    parsed.confidence = Math.min(100, (parsed.confidence ?? 75) + 15);

    onProgress?.({
      stage: "complete",
      message: "Ekstraksi PDF berhasil!",
      percent: 100,
    });

    return parsed;
  }

  // 3. Fallback: PDF is a scanned image or photo without digital text layer!
  // Render page 1 to HTML5 canvas and run Tesseract OCR
  onProgress?.({
    stage: "ocr_processing",
    message: "PDF merupakan hasil scan/foto. Menyiapkan OCR beresolusi tinggi...",
    percent: 30,
  });

  const page = await pdfDoc.getPage(1);
  const viewport = page.getViewport({ scale: 2.0 }); // 2x scale for sharp OCR accuracy

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.height = viewport.height;
  canvas.width = viewport.width;

  if (!context) {
    throw new Error("Gagal menginisialisasi canvas untuk rendering PDF");
  }

  await page.render({ canvasContext: context, viewport } as any).promise;

  onProgress?.({
    stage: "ocr_processing",
    message: "Memindai teks sertifikat dengan Optical Character Recognition...",
    percent: 45,
  });

  const ocrText = await recognizeTextFromCanvas(canvas, onProgress);

  onProgress?.({
    stage: "parsing",
    message: "Mengekstrak atribut sertifikat...",
    percent: 90,
  });

  const parsed = parseCertificateText(ocrText);
  parsed.sourceEngine = "local_ocr";

  onProgress?.({
    stage: "complete",
    message: "Pembacaan sertifikat hasil scan selesai!",
    percent: 100,
  });

  return parsed;
}

/**
 * Process Image document (JPG, PNG, WebP)
 */
async function readImageDocument(
  file: File,
  onProgress?: ProgressCallback
): Promise<ExtractedCertificateData> {
  onProgress?.({
    stage: "reading_file",
    message: "Membaca berkas gambar sertifikat...",
    percent: 15,
  });

  const ocrText = await recognizeTextFromFile(file, onProgress);

  onProgress?.({
    stage: "parsing",
    message: "Menganalisis teks & mendeteksi kredensial...",
    percent: 90,
  });

  const parsed = parseCertificateText(ocrText);
  parsed.sourceEngine = "local_ocr";

  onProgress?.({
    stage: "complete",
    message: "Pembacaan gambar sertifikat selesai!",
    percent: 100,
  });

  return parsed;
}

/**
 * OCR helper for image file using Tesseract.js
 */
async function recognizeTextFromFile(
  file: File,
  onProgress?: ProgressCallback
): Promise<string> {
  const { createWorker } = await import("tesseract.js");

  onProgress?.({
    stage: "ocr_processing",
    message: "Memuat modul AI OCR...",
    percent: 25,
  });

  const worker = await createWorker("eng+ind", undefined, {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        onProgress?.({
          stage: "ocr_processing",
          message: `Memindai teks sertifikat (${Math.round(m.progress * 100)}%)...`,
          percent: 30 + Math.round(m.progress * 55),
        });
      }
    },
  });

  try {
    const ret = await worker.recognize(file);
    return ret.data.text;
  } finally {
    await worker.terminate();
  }
}

/**
 * OCR helper for HTML5 Canvas using Tesseract.js
 */
async function recognizeTextFromCanvas(
  canvas: HTMLCanvasElement,
  onProgress?: ProgressCallback
): Promise<string> {
  const { createWorker } = await import("tesseract.js");

  const worker = await createWorker("eng+ind", undefined, {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        onProgress?.({
          stage: "ocr_processing",
          message: `Memindai scan PDF (${Math.round(m.progress * 100)}%)...`,
          percent: 45 + Math.round(m.progress * 45),
        });
      }
    },
  });

  try {
    const ret = await worker.recognize(canvas);
    return ret.data.text;
  } finally {
    await worker.terminate();
  }
}
