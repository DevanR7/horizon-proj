"use client";

import { useState, useCallback } from "react";
import { ExtractedCertificateData, CertificateReaderProgress } from "./types";
import { readCertificateClient } from "./client-reader";

export function useCertificateReader() {
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<CertificateReaderProgress>({
    stage: "idle",
    message: "",
    percent: 0,
  });
  const [result, setResult] = useState<ExtractedCertificateData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetReader = useCallback(() => {
    setIsReading(false);
    setProgress({ stage: "idle", message: "", percent: 0 });
    setResult(null);
    setError(null);
  }, []);

  const readDocument = useCallback(
    async (
      file: File,
      options?: { apiKey?: string; forceLocal?: boolean }
    ): Promise<ExtractedCertificateData | null> => {
      setIsReading(true);
      setError(null);
      setProgress({
        stage: "reading_file",
        message: "Memulai pembacaan dokumen sertifikat...",
        percent: 5,
      });

      try {
        // 1. If not forcing local, attempt Server AI (Gemini Vision) first
        if (!options?.forceLocal) {
          setProgress({
            stage: "ai_analyzing",
            message: "Menganalisis dokumen dengan AI Vision...",
            percent: 20,
          });

          const formData = new FormData();
          formData.append("file", file);
          if (options?.apiKey) {
            formData.append("apiKey", options.apiKey);
          }

          try {
            const apiRes = await fetch("/api/admin/certifications/reader", {
              method: "POST",
              body: formData,
            });

            if (apiRes.ok) {
              const resData = await apiRes.json();
              if (resData.success && resData.data) {
                setProgress({
                  stage: "complete",
                  message: "Data sertifikat berhasil diekstrak dengan AI Vision!",
                  percent: 100,
                });
                setResult(resData.data);
                setIsReading(false);
                return resData.data;
              }
            }
          } catch (apiErr) {
            console.warn("Server AI reader unavailable, falling back to local OCR:", apiErr);
          }
        }

        // 2. Fallback to Client-side OCR & PDF extraction
        const localResult = await readCertificateClient(file, (p) => {
          setProgress(p);
        });

        setResult(localResult);
        setIsReading(false);
        return localResult;
      } catch (err: any) {
        console.error("Document reading error:", err);
        const errMsg = err?.message || "Gagal membaca berkas dokumen sertifikat.";
        setError(errMsg);
        setProgress({
          stage: "error",
          message: errMsg,
          percent: 0,
        });
        setIsReading(false);
        return null;
      }
    },
    []
  );

  return {
    isReading,
    progress,
    result,
    error,
    readDocument,
    resetReader,
  };
}
