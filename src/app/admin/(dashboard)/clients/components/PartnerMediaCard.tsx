"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";

const ImageCropperModal = dynamic(
  () => import("@/components/ui/ImageCropperModal").then((mod) => mod.ImageCropperModal),
  { ssr: false }
);
import {
  ImageIcon,
  Sun,
  Moon,
  Grid,
  Trash2,
  Crop,
} from "lucide-react";
import {
  Button,
  Input,
  Dropzone,
  ExpandableCard,
  Badge,
  toast,
} from "@/components/ui";

interface PartnerMediaCardProps {
  name: string;
  logoUrl: string;
  setLogoUrl: (val: string) => void;
  logoFile: File | null;
  setLogoFile: (file: File | null) => void;
  previewUrl: string | null;
  setPreviewUrl: (url: string | null) => void;
}

export function PartnerMediaCard({
  name,
  logoUrl,
  setLogoUrl,
  logoFile,
  setLogoFile,
  previewUrl,
  setPreviewUrl,
}: PartnerMediaCardProps) {
  const [previewBg, setPreviewBg] = useState<"light" | "dark" | "checkered">("light");
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [cropperRawSrc, setCropperRawSrc] = useState<string>("");

  const isSvg = Boolean(
    (previewUrl && previewUrl.toLowerCase().includes(".svg")) ||
    (logoFile && logoFile.type === "image/svg+xml")
  );

  const handleFileSelect = (file: File | null) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Ukuran berkas logo maksimal 5 MB.");
        return;
      }
      setLogoFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setLogoFile(null);
      setPreviewUrl(null);
      setLogoUrl("");
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setPreviewUrl(null);
    setLogoUrl("");
  };

  const handleOpenCropper = () => {
    if (previewUrl) {
      setCropperRawSrc(previewUrl);
      setIsCropperOpen(true);
    }
  };

  const handleCropComplete = async (blob: Blob) => {
    const fileObj = new File(
      [blob],
      logoFile?.name || "cropped-partner-logo.png",
      { type: "image/png" }
    );
    setLogoFile(fileObj);
    const newPreview = URL.createObjectURL(blob);
    setPreviewUrl(newPreview);
    setIsCropperOpen(false);
    toast.success("Logo berhasil disesuaikan!");
  };

  return (
    <>
      <ExpandableCard
        title="2. Logo Brand & Identitas Visual"
        description="Unggah logo resmi entitas. Dilengkapi crop interaktif, rotasi, zoom, filter, dan pratinjau kontras multi-tema."
        icon={<ImageIcon className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
        badge={
          <Badge variant={previewUrl ? "emerald" : "zinc"} size="sm">
            {previewUrl ? "Logo Terpasang" : "Opsional"}
          </Badge>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-1">
          {/* Left Column: Dropzone (7 cols) */}
          <div className="md:col-span-7 space-y-3">
            <Dropzone
              variant="dropzone"
              uploadFolder="clients"
              accept="image/png,image/svg+xml,image/webp,image/jpeg"
              maxSizeMB={5}
              value={previewUrl}
              onChange={(url) => {
                setLogoUrl(url);
                setPreviewUrl(url);
                setLogoFile(null);
              }}
              onFileSelect={handleFileSelect}
              enableCropper={true}
              cropShape="rect"
              cropperTitle="Sesuaikan & Crop Logo Klien"
              aspectRatioPreview="auto"
              label="Unggah atau Tarik Berkas Logo"
              helperText="Format: SVG (vektor), PNG transparan, WebP, JPG (Maks. 5 MB). Mendukung crop & rotasi otomatis."
            />
          </div>

          {/* Right Column: Visual Contrast Inspector & Fallback (5 cols) */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                Inspeksi Kontras Latar
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  title="Pratinjau Latar Putih (Light Theme)"
                  onClick={() => setPreviewBg("light")}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    previewBg === "light"
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-600 dark:text-white"
                      : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Pratinjau Latar Gelap (Dark Theme)"
                  onClick={() => setPreviewBg("dark")}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    previewBg === "dark"
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-600 dark:text-white"
                      : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Pratinjau Transparan (Checkered Grid)"
                  onClick={() => setPreviewBg("checkered")}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    previewBg === "checkered"
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-600 dark:text-white"
                      : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Preview Box */}
            <div
              className={`w-full h-44 rounded-xl border border-zinc-200 dark:border-[#27272a] flex items-center justify-center relative overflow-hidden transition-all shadow-xs ${
                previewBg === "light"
                  ? "bg-white text-zinc-900"
                  : previewBg === "dark"
                  ? "bg-[#0c0d10] text-white"
                  : "bg-[linear-gradient(45deg,#f4f4f5_25%,transparent_25%),linear-gradient(-45deg,#f4f4f5_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f4f4f5_75%),linear-gradient(-45deg,transparent_75%,#f4f4f5_75%)] bg-[size:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] dark:bg-[linear-gradient(45deg,#18191c_25%,transparent_25%),linear-gradient(-45deg,#18191c_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#18191c_75%),linear-gradient(-45deg,transparent_75%,#18191c_75%)]"
              }`}
            >
              {previewUrl ? (
                <div className="flex flex-col items-center justify-center p-3 w-full h-full">
                  <img
                    src={previewUrl}
                    alt={name || "Logo Klien"}
                    className="max-h-28 max-w-[85%] object-contain filter drop-shadow-sm select-none transition-transform hover:scale-105"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-zinc-400 p-4 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-center mb-2 font-bold text-base text-sky-600 dark:text-sky-400 shadow-xs">
                    {name ? name.slice(0, 2).toUpperCase() : "LG"}
                  </div>
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    Belum Ada Logo
                  </span>
                  <span className="text-[10px] text-zinc-400 mt-0.5">
                    Unggah berkas untuk melihat pratinjau kontras
                  </span>
                </div>
              )}

              {previewUrl && (
                <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/50 backdrop-blur-xs p-1 rounded-lg">
                  {isSvg ? (
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#800020]/90 text-white">
                      SVG
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenCropper}
                      title="Sesuaikan & Crop Ulang Logo"
                      className="p-1 rounded-md bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    >
                      <Crop className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    title="Hapus Logo"
                    className="p-1 rounded-md bg-rose-500/80 hover:bg-rose-600 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Action Buttons underneath preview */}
            {previewUrl && (
              <div className="flex items-center gap-2">
                {!isSvg && (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    leftIcon={<Crop className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />}
                    onClick={handleOpenCropper}
                    className="flex-1"
                  >
                    Crop & Sesuaikan Logo
                  </Button>
                )}
                <Button
                  type="button"
                  variant="danger"
                  size="xs"
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={handleRemoveLogo}
                  className={isSvg ? "w-full" : "shrink-0"}
                >
                  Hapus
                </Button>
              </div>
            )}

            {/* Manual URL input fallback */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Atau Masukkan URL / Path Logo Manual:
              </label>
              <Input
                placeholder="/uploads/clients/logo.svg atau https://..."
                value={logoUrl}
                onChange={(e) => {
                  setLogoUrl(e.target.value);
                  if (!logoFile) setPreviewUrl(e.target.value || null);
                }}
                className="text-xs"
                helperText="Mendukung path lokal atau tautan CDN eksternal."
              />
            </div>
          </div>
        </div>
      </ExpandableCard>

      {/* Standalone Image Cropper Modal for on-demand cropping */}
      {isCropperOpen && (
        <ImageCropperModal
        isOpen={isCropperOpen}
        imageSrc={cropperRawSrc}
        onClose={() => setIsCropperOpen(false)}
        onCropComplete={handleCropComplete}
        cropShape="rect"
        title="Sesuaikan & Crop Logo Klien"
        />
      )}
    </>
  );
}

