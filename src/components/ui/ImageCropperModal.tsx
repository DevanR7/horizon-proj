"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Crop,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Check,
  Move,
  Sparkles,
} from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

export type CropShape = "round" | "rect" | "portrait" | "landscape";

export interface ImageCropperModalProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  onCropComplete: (blob: Blob, mimeType?: string) => Promise<void> | void;
  onUseOriginal?: () => Promise<void> | void;
  cropShape?: CropShape;
  title?: string;
  outputSize?: number; // base width, e.g. 600px
}

export function ImageCropperModal({
  isOpen,
  imageSrc,
  onClose,
  onCropComplete,
  onUseOriginal,
  cropShape = "portrait",
  title = "Sesuaikan & Crop Foto Profil",
  outputSize = 600,
}: ImageCropperModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [shape, setShape] = useState<CropShape>(cropShape);

  // Viewport Size
  const VIEW_SIZE = 360;

  // Stencil Dimensions based on shape
  // portrait: 3:4 aspect ratio (width: 220px, height: 293px)
  // landscape: 16:9 aspect ratio (width: 310px, height: 174px)
  // round/rect: 1:1 aspect ratio (width: 260px, height: 260px)
  const getStencilDimensions = useCallback((s: CropShape) => {
    if (s === "portrait") {
      return { width: 220, height: 293, radius: 16 };
    }
    if (s === "landscape") {
      return { width: 310, height: 174, radius: 12 };
    }
    return { width: 260, height: 260, radius: s === "rect" ? 24 : 130 };
  }, []);

  // Reset transforms whenever a new image is loaded
  const resetTransform = useCallback(() => {
    setScale(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  }, []);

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
      resetTransform();
    };
    img.onerror = () => {
      console.error("Gagal memuat gambar untuk cropper.");
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc, resetTransform]);

  // Base display dimensions so the image covers the stencil area at scale=1
  const getBaseDimensions = useCallback(
    (img: HTMLImageElement, currentShape: CropShape) => {
      const isRotated = rotation === 90 || rotation === 270;
      const nw = isRotated ? img.naturalHeight : img.naturalWidth;
      const nh = isRotated ? img.naturalWidth : img.naturalHeight;

      const { width: sw, height: sh } = getStencilDimensions(currentShape);
      const baseScale = Math.max(sw / nw, sh / nh);

      return {
        drawWidth: img.naturalWidth * baseScale,
        drawHeight: img.naturalHeight * baseScale,
      };
    },
    [rotation, getStencilDimensions]
  );

  // Render main interactive canvas
  const drawMainCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = VIEW_SIZE;
    const height = VIEW_SIZE;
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
    const checkSize = 12;
    for (let x = 0; x < width; x += checkSize) {
      for (let y = 0; y < height; y += checkSize) {
        ctx.fillStyle = (Math.floor(x / checkSize) + Math.floor(y / checkSize)) % 2 === 0
          ? "#141b24"
          : "#0e141c";
        ctx.fillRect(x, y, checkSize, checkSize);
      }
    }

    // 1. Draw Image with user transform
    const { drawWidth, drawHeight } = getBaseDimensions(image, shape);

    ctx.save();
    ctx.translate(centerX + position.x, centerY + position.y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();

    // 2. Draw Semi-Transparent Dark Mask Scrim outside stencil
    const { width: sw, height: sh, radius } = getStencilDimensions(shape);
    const boxLeft = centerX - sw / 2;
    const boxTop = centerY - sh / 2;

    ctx.save();
    ctx.fillStyle = "rgba(4, 12, 22, 0.76)";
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
    ctx.strokeStyle = "rgba(173, 198, 255, 0.28)";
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
    ctx.shadowColor = "rgba(56, 189, 248, 0.5)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    if (shape === "round") {
      ctx.arc(centerX, centerY, sw / 2, 0, Math.PI * 2);
    } else {
      ctx.roundRect(boxLeft, boxTop, sw, sh, radius);
    }
    ctx.stroke();
    ctx.restore();
  }, [image, scale, rotation, position, shape, getBaseDimensions, getStencilDimensions]);

  // Render small live preview canvas
  const drawPreviewCanvas = useCallback(() => {
    const preview = previewCanvasRef.current;
    if (!preview || !image) return;

    const ctx = preview.getContext("2d");
    if (!ctx) return;

    const { width: sw, height: sh } = getStencilDimensions(shape);
    const pWidth = 84;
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
    const { drawWidth, drawHeight } = getBaseDimensions(image, shape);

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
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();
  }, [image, scale, rotation, position, shape, getBaseDimensions, getStencilDimensions]);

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

  // Wheel Zoom Handler
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomStep = 0.08;
    const delta = e.deltaY < 0 ? zoomStep : -zoomStep;
    setScale((prev) => Math.min(3.5, Math.max(0.8, +(prev + delta).toFixed(2))));
  };

  // Generate High-Res Cropped Blob (WITH 100% PNG TRANSPARENCY PRESERVED)
  const handleSaveCrop = async () => {
    if (!image) return;

    setIsProcessing(true);
    try {
      const { width: sw, height: sh } = getStencilDimensions(shape);
      const targetWidth = outputSize;
      const targetHeight = Math.round(outputSize * (sh / sw));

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
      const { drawWidth, drawHeight } = getBaseDimensions(image, shape);

      offCtx.save();
      offCtx.translate(targetWidth / 2, targetHeight / 2);
      offCtx.scale(exportRatio, exportRatio);
      offCtx.translate(position.x, position.y);
      offCtx.rotate((rotation * Math.PI) / 180);
      offCtx.scale(scale, scale);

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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Crop className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-bold text-white">{title}</span>
            <p className="text-[11px] text-slate-400 font-normal">
              Atur posisi crop, atau pilih &ldquo;Gunakan Foto Asli&rdquo; untuk upload tanpa memotong
            </p>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 w-full">
          {onUseOriginal ? (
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
              leftIcon={<Sparkles className="w-3.5 h-3.5 text-purple-400" />}
              className="text-purple-300 hover:text-white border-purple-500/30 hover:border-purple-500/60 font-medium"
            >
              Gunakan Foto Asli (Tanpa Crop)
            </Button>
          ) : (
            <div />
          )}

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
      <div className="flex flex-col gap-4">
        {/* Stencil Shape Preset Toggle — clean horizontal pill-group above canvas */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-1 rounded-xl">
            {([
              { key: "portrait" as CropShape, label: "Potret (3:4)", title: "Rasio Potret Vertikal 3:4" },
              { key: "landscape" as CropShape, label: "Landscape (16:9)", title: "Rasio Lebar 16:9" },
              { key: "rect" as CropShape, label: "Kotak (1:1)", title: "Bujur Sangkar 1:1" },
              { key: "round" as CropShape, label: "Bulat", title: "Lingkaran 1:1" },
            ]).map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => setShape(preset.key)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${
                  shape === preset.key
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
                title={preset.title}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Canvas Viewport */}
        <div className="relative mx-auto rounded-2xl overflow-hidden bg-[#051424] border border-slate-800 shadow-inner select-none touch-none">
          <canvas
            ref={canvasRef}
            width={VIEW_SIZE}
            height={VIEW_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            className={`block w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          />

          {/* Interactive Overlay Badge */}
          <div className="absolute top-2.5 left-2.5 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/10 text-white text-[10px] font-medium">
            <Move className="w-3 h-3 text-cyan-400" />
            <span>Geser &amp; scroll zoom</span>
          </div>
        </div>

        {/* Controls: Zoom, Rotate, & Live Preview */}
        <div className="flex flex-col gap-3 pt-1">
          {/* Zoom Slider Control */}
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.8, +(s - 0.1).toFixed(2)))}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              title="Perkecil"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <input
              type="range"
              min="0.8"
              max="3.5"
              step="0.05"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />

            <button
              type="button"
              onClick={() => setScale((s) => Math.min(3.5, +(s + 0.1).toFixed(2)))}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              title="Perbesar"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <span className="text-[11px] font-geist font-semibold text-blue-300 w-12 text-right">
              {Math.round(scale * 100)}%
            </span>
          </div>

          {/* Sub-tools & Live Preview Row */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                leftIcon={<RotateCw className="w-3.5 h-3.5 text-blue-400" />}
              >
                Putar 90°
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={resetTransform}
                leftIcon={<RotateCcw className="w-3.5 h-3.5 text-slate-400" />}
              >
                Reset
              </Button>
            </div>

            {/* Real-time Miniature Preview */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Preview
                </span>
                <span className="text-[11px] font-geist font-medium text-cyan-300">
                  {shape === "portrait" ? "3:4 Potret" : "1:1 Rasio"}
                </span>
              </div>
              <div className="h-10 w-8 flex items-center justify-center border border-blue-500/40 rounded-lg overflow-hidden shadow-sm shrink-0 bg-[#051424]">
                <canvas
                  ref={previewCanvasRef}
                  width={84}
                  height={112}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
