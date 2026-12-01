import { useState, useRef } from "react";
import { toast } from "@/components/ui";

interface UseProfileAvatarUploadProps {
  initialAvatarUrl?: string | null;
}

export function useProfileAvatarUpload({ initialAvatarUrl }: UseProfileAvatarUploadProps = {}) {
  const savedInitialUrl = initialAvatarUrl || "";
  const [avatarUrl, setAvatarUrl] = useState(savedInitialUrl);
  const [previewAvatar, setPreviewAvatar] = useState(savedInitialUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [showManualUrl, setShowManualUrl] = useState(false);

  // File Input & Raw Selected File Ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedFileRef = useRef<File | null>(null);

  // Photo Cropper State
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [cropperImageSrc, setCropperImageSrc] = useState<string>("");

  // 1. Unified File Selection -> Automatically opens Cropper Modal with Original / Crop choices
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Berkas yang dipilih harus berupa gambar (PNG, JPG, WebP).");
      return;
    }

    selectedFileRef.current = file;
    const localUrl = URL.createObjectURL(file);
    setCropperImageSrc(localUrl);
    setIsCropperOpen(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // 2. Open Cropper for currently saved avatar
  const handleOpenCropperCurrent = () => {
    if (!previewAvatar) return;
    selectedFileRef.current = null;
    setCropperImageSrc(previewAvatar);
    setIsCropperOpen(true);
  };

  // 3. Upload Original File Directly (Bypass Crop to preserve 100% original shape & transparency)
  const handleUseOriginal = async () => {
    const file = selectedFileRef.current;
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "avatars");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setAvatarUrl(data.url);
        setPreviewAvatar(data.url);
        toast.success("Foto profil asli berhasil diunggah!", {
          description: "Format dan transparansi asli tetap dipertahankan 100%.",
          duration: 5000,
        });
      } else {
        toast.error(data.error || "Gagal mengunggah foto profil.");
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast.error("Gagal menghubungi server: " + errorMsg);
    } finally {
      setIsUploading(false);
      selectedFileRef.current = null;
    }
  };

  // 4. Handle Crop Complete (Saves as PNG to preserve alpha transparency without black background)
  const handleCropComplete = async (croppedBlob: Blob, mimeType: string = "image/png") => {
    setIsUploading(true);

    try {
      const ext = mimeType.includes("png") ? ".png" : ".jpg";
      const file = new File([croppedBlob], `avatar-${Date.now()}${ext}`, {
        type: mimeType,
      });

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "avatars");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setAvatarUrl(data.url);
        setPreviewAvatar(data.url);
        toast.success("Foto profil hasil crop berhasil disimpan!", {
          description: "Transparansi PNG dipertahankan tanpa background hitam.",
          duration: 5000,
        });
      } else {
        toast.error(data.error || "Gagal mengunggah foto hasil crop.");
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast.error("Gagal menghubungi server: " + errorMsg);
    } finally {
      setIsUploading(false);
      selectedFileRef.current = null;
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl("");
    setPreviewAvatar("");
    selectedFileRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.info("Foto profil dihapus dari pratinjau. Klik 'Simpan Perubahan' di floating bar untuk menerapkan.");
  };

  const handleResetToInitial = () => {
    setAvatarUrl(savedInitialUrl);
    setPreviewAvatar(savedInitialUrl);
    selectedFileRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.info("Foto avatar dikembalikan ke kondisi awal sebelum diedit.");
  };

  const hasAvatarChanges = avatarUrl !== savedInitialUrl;

  return {
    avatarUrl,
    setAvatarUrl,
    previewAvatar,
    setPreviewAvatar,
    isUploading,
    showManualUrl,
    setShowManualUrl,
    fileInputRef,
    selectedFileRef,
    isCropperOpen,
    setIsCropperOpen,
    cropperImageSrc,
    hasAvatarChanges,
    handleFileChange,
    handleOpenCropperCurrent,
    handleUseOriginal,
    handleCropComplete,
    handleRemoveAvatar,
    handleResetToInitial,
  };
}
