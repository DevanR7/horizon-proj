"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Crop,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Compass,
  Sliders,
  Sun,
  Contrast,
  Palette,
  Check,
  Move,
  ImageIcon,
  Maximize,
  Minimize,
} from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

export type CropShape =
  | "round"
  | "rect"
  | "portrait"
  | "landscape"
  | "story"
  | "classic";

export interface ImageCropperModalProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  onCropComplete: (blob: Blob, mimeType?: string) => Promise<void> | void;
  onUseOriginal?: () => Promise<void> | void;
  cropShape?: CropShape;
  title?: string;
  outputSize?: number; // base width, e.g. 1920 for landscape, 1200 for portrait
}

type ActiveToolbarTab = "crop" | "rotate" | "adjust";

export function ImageCropperModal({
  isOpen,
  imageSrc,
  onClose,
  onCropComplete,
  onUseOriginal,
  cropShape = "portrait",
  title = "Sesuaikan & Crop Foto Profil",
  outputSize,
}: ImageCropperModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [shape, setShape] = useState<CropShape>(cropShape);
  const [isDesktop, setIsDesktop] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<ActiveToolbarTab>("crop");

  // Image Adjustment / Color Tuning States
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [isGrayscale, setIsGrayscale] = useState<boolean>(false);
  const [isSepia, setIsSepia] = useState<boolean>(false);

  // Synchronize initial prop shape
  useEffect(() => {
    setShape(cropShape);
  }, [cropShape]);

  // Responsive desktop detection (>= 768px)
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(typeof window !== "undefined" && window.innerWidth >= 768);
    };
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  // Viewport Dimensions (spacious desktop canvas vs compact mobile canvas)
  const getViewDimensions = useCallback((s: CropShape, desktop: boolean) => {
    if (desktop) {
      if (s === "landscape" || s === "classic") {
        return { width: 680, height: 400 };
      }
      if (s === "portrait" || s === "story") {
        return { width: 520, height: 440 };
      }
      return { width: 500, height: 440 };
    }
    // Mobile Viewport
    if (s === "landscape" || s === "classic") {
      return { width: 310, height: 230 };
    }
    if (s === "portrait" || s === "story") {
      return { width: 310, height: 340 };
    }
    return { width: 300, height: 300 };
  }, []);

  // Stencil Dimensions based on shape and screen size
  const getStencilDimensions = useCallback((s: CropShape, desktop: boolean) => {
    if (desktop) {
      if (s === "landscape") {
        return { width: 580, height: 326, radius: 14 }; // 16:9 ratio
      }
      if (s === "classic") {
        return { width: 480, height: 360, radius: 14 }; // 4:3 ratio
      }
      if (s === "portrait") {
        return { width: 270, height: 360, radius: 18 }; // 3:4 ratio
      }
      if (s === "story") {
        return { width: 216, height: 384, radius: 18 }; // 9:16 ratio
      }
      return { width: 340, height: 340, radius: s === "rect" ? 24 : 170 };
    }
    // Mobile Stencil
    if (s === "landscape") {
      return { width: 280, height: 158, radius: 10 }; // 16:9
    }
    if (s === "classic") {
      return { width: 260, height: 195, radius: 10 }; // 4:3
    }
    if (s === "portrait") {
      return { width: 210, height: 280, radius: 16 }; // 3:4
    }
    if (s === "story") {
      return { width: 170, height: 302, radius: 16 }; // 9:16
    }
    return { width: 240, height: 240, radius: s === "rect" ? 20 : 120 };
  }, []);

  // Filter String Calculation for CSS & Canvas 2D Context
  const getFilterString = useCallback(() => {
    const filters: string[] = [];
    if (brightness !== 100) filters.push(`brightness(${brightness}%)`);
    if (contrast !== 100) filters.push(`contrast(${contrast}%)`);
    if (saturation !== 100) filters.push(`saturate(${saturation}%)`);
    if (isGrayscale) filters.push("grayscale(100%)");
    if (isSepia) filters.push("sepia(100%)");
    return filters.length > 0 ? filters.join(" ") : "none";
  }, [brightness, contrast, saturation, isGrayscale, isSepia]);

  // Reset transforms whenever a new image is loaded or shape changes
  const resetTransform = useCallback(() => {
    setScale(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Reset color filters
  const resetColors = useCallback(() => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setIsGrayscale(false);
    setIsSepia(false);
  }, []);

  // Reset all cropper settings (shape, transform, orientation, and color adjustments)
  const resetAll = useCallback(() => {
    setShape(cropShape);
    resetTransform();
    resetColors();
  }, [cropShape, resetTransform, resetColors]);

  const hasAnyModification =
    shape !== cropShape ||
    scale !== 1 ||
    position.x !== 0 ||
    position.y !== 0 ||
    rotation !== 0 ||
    flipH ||
    flipV ||
    brightness !== 100 ||
    contrast !== 100 ||
    saturation !== 100 ||
    isGrayscale ||
    isSepia;

  // Handle switching stencil shape preset
  const handleShapeChange = (newShape: CropShape) => {
    if (newShape === shape) return;
    setShape(newShape);
    resetTransform();
  };

  // Load Image
  useEffect(() => {
    if (!isOpen || !imageSrc) {
      setImage(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      resetAll();
    };
    img.onerror = () => {
      console.error("Gagal memuat gambar untuk cropper.");
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc, resetTransform]);

  // Base display dimensions so the image covers the stencil area at scale=1
  const getBaseDimensions = useCallback(
    (img: HTMLImageElement, currentShape: CropShape, desktop: boolean) => {
      // Calculate true bounding box with current rotation angle
      const rad = (Math.abs(rotation) * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      const nw = img.naturalWidth * cos + img.naturalHeight * sin;
      const nh = img.naturalWidth * sin + img.naturalHeight * cos;

      const { width: sw, height: sh } = getStencilDimensions(currentShape, desktop);
      const baseScale = Math.max(sw / nw, sh / nh);

      return {
        drawWidth: img.naturalWidth * baseScale,
        drawHeight: img.naturalHeight * baseScale,
        baseScale,
      };
    },
    [rotation, getStencilDimensions]
  );

  // Fit image entirely inside stencil
  const handleFitToStencil = () => {
    if (!image) return;
    const { width: sw, height: sh } = getStencilDimensions(shape, isDesktop);
    const rad = (Math.abs(rotation) * Math.PI) / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.abs(Math.cos(rad));
    const nw = image.naturalWidth * cos + image.naturalHeight * sin;
    const nh = image.naturalWidth * sin + image.naturalHeight * cos;

    const fitScale = Math.min(sw / nw, sh / nh);
    const { baseScale } = getBaseDimensions(image, shape, isDesktop);
    const newScale = +(fitScale / baseScale).toFixed(2);
    setScale(Math.max(0.2, Math.min(4.0, newScale)));
    setPosition({ x: 0, y: 0 });
  };

  // Fill stencil completely (scale = 1, center)
  const handleFillStencil = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Center image position
  const handleCenterPosition = () => {
    setPosition({ x: 0, y: 0 });
  };

  // Step rotation by delta (-90, +90, -45, +45)
  const handleStepRotation = (delta: number) => {
    setRotation((r) => {
      let next = r + delta;
      if (next > 180) next -= 360;
      if (next < -180) next += 360;
      return next;
    });
  };

  // Render main interactive canvas
  const drawMainCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = getViewDimensions(shape, isDesktop);
    const centerX = width / 2;
    const centerY = height / 2;

    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    // Clear with transparency
    ctx.clearRect(0, 0, width, height);

    // Checkerboard backdrop to visually indicate transparency
    const checkSize = 14;
    for (let x = 0; x < width; x += checkSize) {
      for (let y = 0; y < height; y += checkSize) {
        ctx.fillStyle = (Math.floor(x / checkSize) + Math.floor(y / checkSize)) % 2 === 0
          ? "#141b24"
          : "#0e141c";
        ctx.fillRect(x, y, checkSize, checkSize);
      }
    }

    // 1. Draw Image with user transform, mirror & color filters
    const { drawWidth, drawHeight } = getBaseDimensions(image, shape, isDesktop);

    ctx.save();
    ctx.translate(centerX + position.x, centerY + position.y);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);

    // Apply color adjustments
    ctx.filter = getFilterString();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();

    // 2. Draw Semi-Transparent Dark Mask Scrim outside stencil
    const { width: sw, height: sh, radius } = getStencilDimensions(shape, isDesktop);
    const boxLeft = centerX - sw / 2;
    const boxTop = centerY - sh / 2;

    ctx.save();
    ctx.fillStyle = "rgba(4, 12, 22, 0.78)";
    ctx.beginPath();
    ctx.rect(0, 0, width, height);

    if (shape === "round") {
      ctx.arc(centerX, centerY, sw / 2, 0, Math.PI * 2, true);
    } else {
      ctx.roundRect(boxLeft, boxTop, sw, sh, radius);
    }
    ctx.fill("evenodd");
    ctx.restore();

    // 3. Draw Rule of Thirds Guide Lines inside stencil
    ctx.save();
    ctx.strokeStyle = "rgba(173, 198, 255, 0.32)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    if (shape === "round") {
      ctx.arc(centerX, centerY, sw / 2, 0, Math.PI * 2);
    } else {
      ctx.roundRect(boxLeft, boxTop, sw, sh, radius);
    }
    ctx.clip();

    // Vertical lines
    ctx.beginPath();
    ctx.moveTo(boxLeft + sw / 3, boxTop);
    ctx.lineTo(boxLeft + sw / 3, boxTop + sh);
    ctx.moveTo(boxLeft + (sw / 3) * 2, boxTop);
    ctx.lineTo(boxLeft + (sw / 3) * 2, boxTop + sh);

    // Horizontal lines
    ctx.moveTo(boxLeft, boxTop + sh / 3);
    ctx.lineTo(boxLeft + sw, boxTop + sh / 3);
    ctx.moveTo(boxLeft, boxTop + (sh / 3) * 2);
    ctx.lineTo(boxLeft + sw, boxTop + (sh / 3) * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Stencil Border Ring
    ctx.save();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(56, 189, 248, 0.55)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    if (shape === "round") {
      ctx.arc(centerX, centerY, sw / 2, 0, Math.PI * 2);
    } else {
      ctx.roundRect(boxLeft, boxTop, sw, sh, radius);
    }
    ctx.stroke();
    ctx.restore();
  }, [
    image,
    scale,
    rotation,
    flipH,
    flipV,
    position,
    shape,
    isDesktop,
    getBaseDimensions,
    getStencilDimensions,
    getViewDimensions,
    getFilterString,
  ]);

  // Render small live preview canvas
  const drawPreviewCanvas = useCallback(() => {
    const preview = previewCanvasRef.current;
    if (!preview || !image) return;

    const ctx = preview.getContext("2d");
    if (!ctx) return;

    const { width: sw, height: sh } = getStencilDimensions(shape, isDesktop);
    const pWidth = shape === "landscape" || shape === "classic" ? 112 : 84;
    const pHeight = Math.round(pWidth * (sh / sw));

    const dpr = window.devicePixelRatio || 1;
    if (preview.width !== pWidth * dpr || preview.height !== pHeight * dpr) {
      preview.width = pWidth * dpr;
      preview.height = pHeight * dpr;
    }
    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, pWidth, pHeight);

    const exportRatio = pWidth / sw;
    const { drawWidth, drawHeight } = getBaseDimensions(image, shape, isDesktop);

    ctx.save();
    ctx.beginPath();
    if (shape === "round") {
      ctx.arc(pWidth / 2, pHeight / 2, pWidth / 2, 0, Math.PI * 2);
    } else {
      ctx.roundRect(0, 0, pWidth, pHeight, 8);
    }
    ctx.clip();

    ctx.translate(pWidth / 2, pHeight / 2);
    ctx.scale(exportRatio, exportRatio);
    ctx.translate(position.x, position.y);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);

    ctx.filter = getFilterString();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();
  }, [
    image,
    scale,
    rotation,
    flipH,
    flipV,
    position,
    shape,
    isDesktop,
    getBaseDimensions,
    getStencilDimensions,
    getFilterString,
  ]);

  // Redraw when states change
  useEffect(() => {
    drawMainCanvas();
    drawPreviewCanvas();
  }, [drawMainCanvas, drawPreviewCanvas]);

  // Pointer Drag Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  // NATIVE Non-Passive Wheel Event Listener on Viewport container
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !isOpen) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const isDiscrete = Math.abs(e.deltaY) >= 40;
      const step = isDiscrete
        ? (e.deltaY < 0 ? 0.08 : -0.08)
        : -(e.deltaY * 0.002);

      setScale((prev) => {
        const next = +(prev + step).toFixed(2);
        return Math.min(4.0, Math.max(0.2, next));
      });
    };

    el.addEventListener("wheel", handleWheelNative, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheelNative);
    };
  }, [isOpen, image]);

  // Generate High-Res Cropped Blob (WITH 100% PNG TRANSPARENCY, MIRROR & FILTERS)
  const handleSaveCrop = async () => {
    if (!image) return;

    setIsProcessing(true);
    try {
      const { width: sw, height: sh } = getStencilDimensions(shape, isDesktop);

      // Determine crisp, high-resolution export width based on stencil aspect ratio & natural dimensions
      let targetWidth = outputSize;
      if (!targetWidth) {
        if (shape === "landscape") {
          targetWidth = image.naturalWidth ? Math.min(Math.max(1920, image.naturalWidth), 2560) : 1920;
        } else if (shape === "classic") {
          targetWidth = image.naturalWidth ? Math.min(Math.max(1600, image.naturalWidth), 2400) : 1600;
        } else if (shape === "story") {
          targetWidth = image.naturalWidth ? Math.min(Math.max(1080, image.naturalWidth), 1440) : 1080;
        } else if (shape === "portrait") {
          targetWidth = image.naturalWidth ? Math.min(Math.max(1200, image.naturalWidth), 1800) : 1200;
        } else {
          targetWidth = image.naturalWidth ? Math.min(Math.max(1000, image.naturalWidth), 1500) : 1000;
        }
      }
      const targetHeight = Math.round(targetWidth * (sh / sw));

      const offscreen = document.createElement("canvas");
      offscreen.width = targetWidth;
      offscreen.height = targetHeight;
      const offCtx = offscreen.getContext("2d");

      if (!offCtx) {
        throw new Error("Gagal membuat canvas pengekspor.");
      }

      offCtx.imageSmoothingEnabled = true;
      offCtx.imageSmoothingQuality = "high";

      // Clear with true alpha transparency (DO NOT fill background!)
      offCtx.clearRect(0, 0, targetWidth, targetHeight);

      // If round shape, clip circular
      if (shape === "round") {
        offCtx.save();
        offCtx.beginPath();
        offCtx.arc(targetWidth / 2, targetHeight / 2, targetWidth / 2, 0, Math.PI * 2);
        offCtx.clip();
      }

      const exportRatio = targetWidth / sw;
      const { drawWidth, drawHeight } = getBaseDimensions(image, shape, isDesktop);

      offCtx.save();
      offCtx.translate(targetWidth / 2, targetHeight / 2);
      offCtx.scale(exportRatio, exportRatio);
      offCtx.translate(position.x, position.y);
      offCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      offCtx.rotate((rotation * Math.PI) / 180);
      offCtx.scale(scale, scale);

      // Permanently render color adjustments to saved file!
      offCtx.filter = getFilterString();
      offCtx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      offCtx.restore();

      if (shape === "round") {
        offCtx.restore();
      }

      // Convert to clean PNG Blob to preserve complete alpha channel and prevent black background!
      offscreen.toBlob(
        async (blob) => {
          if (!blob) {
            setIsProcessing(false);
            return;
          }
          try {
            await onCropComplete(blob, "image/png");
            onClose();
          } catch (err) {
            console.error("Gagal menyelesaikan upload cropped image:", err);
          } finally {
            setIsProcessing(false);
          }
        },
        "image/png"
      );
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  const { width: currentViewW, height: currentViewH } = getViewDimensions(shape, isDesktop);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="3xl"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Crop className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-bold text-stone-900 dark:text-white">{title}</span>
            <p className="text-[11px] text-stone-500 dark:text-slate-400 font-normal">
              Atur posisi crop, rotasi, cermin, atau pilih &ldquo;Gunakan Foto Asli&rdquo; tanpa memotong
            </p>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2">
            {onUseOriginal && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  setIsProcessing(true);
                  try {
                    await onUseOriginal();
                    onClose();
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                disabled={isProcessing}
                leftIcon={<ImageIcon className="w-3.5 h-3.5 text-purple-400" />}
                className="text-purple-600 dark:text-purple-300 hover:text-purple-700 dark:hover:text-white border-purple-500/30 hover:border-purple-500/60 font-medium"
              >
                Gunakan Foto Asli (Tanpa Crop)
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetAll}
              disabled={isProcessing || !hasAnyModification}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              className="text-zinc-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400"
              title="Kembalikan semua pengaturan crop, rotasi, dan warna ke awal"
            >
              Reset Semua
            </Button>
          </div>

          <div className="flex items-center justify-end gap-2.5 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isProcessing}
            >
              Batal
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSaveCrop}
              isLoading={isProcessing}
              disabled={!image}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Terapkan &amp; Simpan Crop
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3 sm:gap-3.5">
        {/* Stencil Shape Preset Toggle — clean horizontal pill-group above canvas */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-1 bg-stone-100 dark:bg-slate-900/90 backdrop-blur-md border border-stone-200 dark:border-slate-700/80 p-1 rounded-xl shadow-xs overflow-x-auto max-w-full">
            {([
              { key: "landscape" as CropShape, label: "16:9 Landscape", title: "Rasio Lebar 16:9 (Cover Proyek & Video Demo)" },
              { key: "classic" as CropShape, label: "4:3 Klasik", title: "Rasio 4:3 Klasik" },
              { key: "portrait" as CropShape, label: "3:4 Potret", title: "Rasio Potret Vertikal 3:4 (Foto Profil)" },
              { key: "story" as CropShape, label: "9:16 Vertikal", title: "Rasio Tinggi 9:16 (Story / Banner)" },
              { key: "rect" as CropShape, label: "1:1 Kotak", title: "Bujur Sangkar 1:1" },
              { key: "round" as CropShape, label: "Bulat", title: "Lingkaran 1:1 (Avatar)" },
            ]).map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => handleShapeChange(preset.key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  shape === preset.key
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                    : "text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-slate-800/60"
                }`}
                title={preset.title}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Canvas Viewport with native non-passive wheel prevention */}
        <div
          ref={viewportRef}
          style={{ width: `${currentViewW}px`, height: `${currentViewH}px` }}
          className="relative mx-auto rounded-2xl overflow-hidden bg-[#051424] border border-stone-300 dark:border-slate-800 shadow-inner select-none touch-none overscroll-contain max-w-full"
        >
          <canvas
            ref={canvasRef}
            width={currentViewW}
            height={currentViewH}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`block w-full h-full ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          />

          {/* Interactive Overlay Badge */}
          <div className="absolute top-2.5 left-2.5 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-md border border-white/10 text-white text-[10px] font-medium shadow-sm">
            <Move className="w-3 h-3 text-cyan-400" />
            <span>Geser &amp; scroll mouse untuk zoom</span>
          </div>

          {/* Status Indicators top-right */}
          <div className="absolute top-2.5 right-2.5 pointer-events-none flex items-center gap-1.5">
            {rotation !== 0 && (
              <div className="px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-cyan-400/40 text-cyan-300 text-[10px] font-mono font-semibold shadow-sm">
                {rotation}°
              </div>
            )}
            {(flipH || flipV) && (
              <div className="px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-purple-400/40 text-purple-300 text-[10px] font-mono font-semibold shadow-sm">
                {flipH && flipV ? "Mirror XY" : flipH ? "Mirror H" : "Mirror V"}
              </div>
            )}
            <div className="px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-white/10 text-blue-300 text-[10px] font-mono font-semibold shadow-sm">
              {Math.round(scale * 100)}%
            </div>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-2">
          <div className="inline-flex items-center gap-1 p-0.5 bg-stone-100 dark:bg-slate-900/90 rounded-xl border border-stone-200/90 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab("crop")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "crop"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white"
              }`}
            >
              <Crop className="w-3.5 h-3.5" />
              <span>Zoom &amp; Posisi</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("rotate")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "rotate"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Rotasi &amp; Cermin</span>
              {(rotation !== 0 || flipH || flipV) && (
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("adjust")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "adjust"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Warna &amp; Efek</span>
              {(brightness !== 100 || contrast !== 100 || saturation !== 100 || isGrayscale || isSepia) && (
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              )}
            </button>
          </div>

          {/* Real-time Miniature Preview (Persistent in all tabs) */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-stone-100 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-[9px] text-stone-500 dark:text-slate-400 uppercase font-semibold">
                Preview
              </span>
              <span className="text-[10px] font-medium text-cyan-600 dark:text-cyan-300">
                {shape === "landscape"
                  ? "16:9"
                  : shape === "classic"
                  ? "4:3"
                  : shape === "portrait"
                  ? "3:4"
                  : shape === "story"
                  ? "9:16"
                  : shape === "round"
                  ? "Bulat"
                  : "1:1"}
              </span>
            </div>
            <div className="h-8 w-10 flex items-center justify-center border border-blue-500/40 rounded-lg overflow-hidden shadow-xs shrink-0 bg-[#051424]">
              <canvas
                ref={previewCanvasRef}
                width={shape === "landscape" || shape === "classic" ? 112 : 84}
                height={shape === "landscape" ? 63 : shape === "classic" ? 84 : 84}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* TAB 1: Zoom & Posisi Controls */}
        {activeTab === "crop" && (
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-150">
            <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.2, +(s - 0.1).toFixed(2)))}
                className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-slate-800 text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Perkecil Zoom"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <input
                type="range"
                min="0.2"
                max="4.0"
                step="0.05"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="flex-1 h-1.5 bg-stone-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />

              <button
                type="button"
                onClick={() => setScale((s) => Math.min(4.0, +(s + 0.1).toFixed(2)))}
                className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-slate-800 text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Perbesar Zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setScale(1)}
                className="text-[11px] font-mono font-semibold text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded-md hover:bg-blue-500/10 transition-colors cursor-pointer"
                title="Kembalikan zoom ke 100%"
              >
                {Math.round(scale * 100)}%
              </button>
            </div>

            {/* Quick Action Presets: Center, Fit, Fill */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={handleCenterPosition}
                  leftIcon={<Move className="w-3.5 h-3.5 text-cyan-500" />}
                >
                  Pusatkan Posisi
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={handleFitToStencil}
                  leftIcon={<Minimize className="w-3.5 h-3.5 text-emerald-500" />}
                >
                  Pas di Bingkai (Fit)
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={handleFillStencil}
                  leftIcon={<Maximize className="w-3.5 h-3.5 text-indigo-500" />}
                >
                  Isi Penuh (Fill)
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={resetTransform}
                className="text-stone-500 hover:text-rose-500"
              >
                Reset Transform
              </Button>
            </div>
          </div>
        )}

        {/* TAB 2: Rotasi Fleksibel & Cermin (Mirror) */}
        {activeTab === "rotate" && (
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-150">
            {/* Fine Rotation Slider (-180° s.d. +180°) */}
            <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-stone-600 dark:text-slate-400 w-14 shrink-0 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-blue-500" />
                Sudut
              </span>

              <input
                type="range"
                min="-180"
                max="180"
                step="1"
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                className="flex-1 h-1.5 bg-stone-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />

              <button
                type="button"
                onClick={() => setRotation(0)}
                className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                  rotation === 0
                    ? "text-stone-400 hover:bg-stone-200 dark:hover:bg-slate-800"
                    : "text-cyan-600 dark:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20"
                }`}
                title="Klik untuk luruskan ke 0°"
              >
                {rotation}°
              </button>
            </div>

            {/* Quick Step Rotation & Mirror Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => handleStepRotation(-90)}
                  leftIcon={<RotateCcw className="w-3.5 h-3.5 text-blue-500" />}
                  title="Putar -90° Berlawanan Arah Jarum Jam"
                >
                  -90°
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => handleStepRotation(90)}
                  leftIcon={<RotateCw className="w-3.5 h-3.5 text-blue-500" />}
                  title="Putar +90° Searah Jarum Jam"
                >
                  +90°
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => handleStepRotation(-45)}
                  title="Putar halus -45°"
                >
                  -45°
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => handleStepRotation(45)}
                  title="Putar halus +45°"
                >
                  +45°
                </Button>

                <div className="h-4 w-px bg-stone-300 dark:bg-slate-800 mx-1" />

                {/* Mirror / Flip Controls */}
                <button
                  type="button"
                  onClick={() => setFlipH((prev) => !prev)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    flipH
                      ? "bg-purple-600 text-white border-purple-500 shadow-xs"
                      : "bg-stone-200/70 dark:bg-slate-800/80 text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:bg-stone-300 dark:hover:bg-slate-700"
                  }`}
                  title="Cermin Horizontal (Sumbu X)"
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>Cermin H</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFlipV((prev) => !prev)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    flipV
                      ? "bg-purple-600 text-white border-purple-500 shadow-xs"
                      : "bg-stone-200/70 dark:bg-slate-800/80 text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:bg-stone-300 dark:hover:bg-slate-700"
                  }`}
                  title="Cermin Vertikal (Sumbu Y)"
                >
                  <FlipVertical className="w-3.5 h-3.5" />
                  <span>Cermin V</span>
                </button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setRotation(0);
                  setFlipH(false);
                  setFlipV(false);
                }}
                className="text-stone-500 hover:text-rose-500"
              >
                Reset Orientasi
              </Button>
            </div>
          </div>
        )}

        {/* TAB 3: Warna, Kecerahan, Kontras, Saturasi & Filter */}
        {activeTab === "adjust" && (
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Brightness */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
                <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="text-[10px] font-semibold text-stone-600 dark:text-slate-400 w-14 shrink-0">
                  Kecerahan
                </span>
                <input
                  type="range"
                  min="50"
                  max="150"
                  step="2"
                  value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                  className="flex-1 h-1 bg-stone-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-[10px] font-mono text-stone-600 dark:text-slate-300 w-8 text-right">
                  {brightness}%
                </span>
              </div>

              {/* Contrast */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
                <Contrast className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="text-[10px] font-semibold text-stone-600 dark:text-slate-400 w-14 shrink-0">
                  Kontras
                </span>
                <input
                  type="range"
                  min="50"
                  max="150"
                  step="2"
                  value={contrast}
                  onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                  className="flex-1 h-1 bg-stone-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <span className="text-[10px] font-mono text-stone-600 dark:text-slate-300 w-8 text-right">
                  {contrast}%
                </span>
              </div>

              {/* Saturation */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
                <Palette className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-[10px] font-semibold text-stone-600 dark:text-slate-400 w-14 shrink-0">
                  Saturasi
                </span>
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="5"
                  value={saturation}
                  onChange={(e) => setSaturation(parseInt(e.target.value, 10))}
                  className="flex-1 h-1 bg-stone-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <span className="text-[10px] font-mono text-stone-600 dark:text-slate-300 w-8 text-right">
                  {saturation}%
                </span>
              </div>
            </div>

            {/* Quick Artistic Filters & Reset */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsGrayscale((prev) => !prev)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    isGrayscale
                      ? "bg-zinc-800 text-white border-zinc-700 shadow-xs"
                      : "bg-stone-200/70 dark:bg-slate-800/80 text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:bg-stone-300 dark:hover:bg-slate-700"
                  }`}
                >
                  Hitam Putih (B&amp;W)
                </button>

                <button
                  type="button"
                  onClick={() => setIsSepia((prev) => !prev)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    isSepia
                      ? "bg-amber-800 text-amber-100 border-amber-700 shadow-xs"
                      : "bg-stone-200/70 dark:bg-slate-800/80 text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:bg-stone-300 dark:hover:bg-slate-700"
                  }`}
                >
                  Vintage Sepia
                </button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={resetColors}
                className="text-stone-500 hover:text-rose-500"
              >
                Reset Warna
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
