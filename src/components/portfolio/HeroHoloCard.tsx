/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";

const HoloCard = dynamic(
  () => import("@/components/ui/HoloCard").then((m) => m.HoloCard),
  { ssr: false }
);

export interface HeroHoloCardProps {
  avatarUrl?: string | null;
  displayName: string;
  roleTitle?: string | null;
  isId?: boolean;
}

const CARD_W = 1008;
const CARD_H = 1408;

// Official Horizon Emblem Vector Paths (viewBox 0 0 2230.24 x 1658.39)
const HORIZON_LOGO_VB_W = 2230.24;
const HORIZON_LOGO_VB_H = 1658.39;
const HORIZON_LOGO_PATHS = [
  "M1165.21 0l-208.5 0c-119.11,0 -204.19,56.06 -256.17,213.07l-179.78 543.05c145.27,-62.65 292.97,-104.87 435.95,-132.68l208.5 -623.45z",
  "M222.09 1658.39c69.5,0 139,0 208.5,0 119.11,0 202.78,-56.54 256.17,-213.07l88.53 -259.56c129.82,-380.62 948.86,-448.13 1454.95,-160.28 -286.62,-269.35 -643.11,-385.39 -1065.02,-351.58 -417.55,33.46 -877.63,228.37 -1165.21,470.62 146.03,-63.52 292.78,-114.95 440.66,-147.2l-218.58 661.07z",
  "M2051.55 0l-208.5 0c-119.11,0 -204.19,56.07 -256.17,213.07l-130.01 392.7c117.55,9.86 271.75,45.71 366.29,90.48l228.38 -696.25z",
  "M1108.43 1658.39l208.5 0c119.11,0 203.69,-56.23 256.17,-213.07l172.18 -514.66c-127.71,-30.07 -257.71,-38.2 -391,-14.91l-245.84 742.64z",
];

let cachedLogoPaths: Path2D[] | null = null;
function getHorizonLogoPaths(): Path2D[] {
  if (!cachedLogoPaths) {
    cachedLogoPaths = HORIZON_LOGO_PATHS.map((d) => new Path2D(d));
  }
  return cachedLogoPaths;
}

function drawHorizonLogo(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  targetWidth: number,
  rotationRad = 0,
  fillStyle?: string | CanvasGradient,
  strokeStyle?: string | CanvasGradient,
  strokeWidthPx = 0
) {
  const scale = targetWidth / HORIZON_LOGO_VB_W;
  ctx.save();
  ctx.translate(centerX, centerY);
  if (rotationRad !== 0) ctx.rotate(rotationRad);
  ctx.scale(scale, scale);
  ctx.translate(-HORIZON_LOGO_VB_W / 2, -HORIZON_LOGO_VB_H / 2);

  for (const path of getHorizonLogoPaths()) {
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill(path);
    }
    if (strokeStyle && strokeWidthPx > 0) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = strokeWidthPx / scale;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

function loadBitmap(url: string, withCors: boolean): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (withCors && !url.startsWith("data:") && !url.startsWith("/")) {
      img.crossOrigin = "anonymous";
    }
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function resolveSafeImage(url: string): Promise<HTMLImageElement | null> {
  if (!url) return null;

  if (url.startsWith("data:")) {
    return loadBitmap(url, false);
  }

  if (url.startsWith("/")) {
    const directLocal = await loadBitmap(url, false);
    if (directLocal) return directLocal;
    return loadBitmap(`/_next/image?url=${encodeURIComponent(url)}&w=1200&q=75`, false);
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      if (typeof window !== "undefined" && new URL(url).origin === window.location.origin) {
        const sameOriginDirect = await loadBitmap(url, false);
        if (sameOriginDirect) return sameOriginDirect;
      }
    } catch {
      // Fall through to optimizer / CORS loader if URL parsing fails
    }

    // Next.js 16 enforces `images.qualities` allowlists (default `[75]`); try `q=90` then `q=75`
    // before direct CORS so non-CORS CDNs (e.g. R2 custom domains) decode cleanly on same origin.
    for (const quality of [90, 75]) {
      const proxied = `/_next/image?url=${encodeURIComponent(url)}&w=1200&q=${quality}`;
      const viaNext = await loadBitmap(proxied, false);
      if (viaNext) return viaNext;
    }

    const directCors = await loadBitmap(url, true);
    if (directCors) return directCors;
  }

  return null;
}

function computePortraitPlacement(portrait: HTMLImageElement) {
  const safeTop = 108;
  const targetH = CARD_H - safeTop;
  const scale = Math.max((CARD_W * 0.92) / portrait.width, targetH / portrait.height);
  const drawW = portrait.width * scale;
  const drawH = portrait.height * scale;
  const drawX = (CARD_W - drawW) / 2;
  const drawY = safeTop;
  return { drawX, drawY, drawW, drawH };
}

function createScaledCardCanvas(renderScale: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
} {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(CARD_W * renderScale));
  canvas.height = Math.max(1, Math.round(CARD_H * renderScale));
  const ctx = canvas.getContext("2d");
  if (ctx && renderScale !== 1) {
    ctx.scale(renderScale, renderScale);
  }
  return { canvas, ctx };
}

function canvasToAssetUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL("image/png"));
          }
        },
        "image/webp",
        0.88
      );
      return;
    }
    resolve(canvas.toDataURL("image/png"));
  });
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

async function renderFrontCardAssetUrl(
  portrait: HTMLImageElement | null,
  displayName: string,
  roleTitle?: string | null,
  renderScale = 0.78
): Promise<string> {
  const { canvas, ctx } = createScaledCardCanvas(renderScale);
  if (!ctx) return "";

  // 1. Deep studio navy-slate card substrate
  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, "#102138");
  bg.addColorStop(0.55, "#0c1628");
  bg.addColorStop(1, "#070d1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Atmospheric spotlight behind portrait & Horizon emblem
  const aura = ctx.createRadialGradient(
    CARD_W * 0.5,
    CARD_H * 0.4,
    36,
    CARD_W * 0.5,
    CARD_H * 0.4,
    CARD_W * 0.72
  );
  aura.addColorStop(0, "rgba(56, 189, 248, 0.24)");
  aura.addColorStop(0.5, "rgba(14, 165, 233, 0.08)");
  aura.addColorStop(1, "rgba(7, 13, 26, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle etched Horizon watermark embedded in studio backdrop behind portrait
  drawHorizonLogo(
    ctx,
    CARD_W * 0.5,
    CARD_H * 0.36,
    560,
    0,
    "rgba(125, 211, 252, 0.035)",
    "rgba(186, 230, 253, 0.055)",
    1.4
  );

  // 2. Portrait anchored cleanly beneath top header bar
  if (portrait) {
    const { drawX, drawY, drawW, drawH } = computePortraitPlacement(portrait);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, CARD_W, CARD_H);
    ctx.clip();
    ctx.drawImage(portrait, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // 3. Soft bottom atmospheric scrim for crisp nameplate readability
  const footerFade = ctx.createLinearGradient(0, CARD_H * 0.62, 0, CARD_H);
  footerFade.addColorStop(0, "rgba(7, 13, 26, 0)");
  footerFade.addColorStop(0.42, "rgba(7, 13, 26, 0.58)");
  footerFade.addColorStop(0.76, "rgba(7, 13, 26, 0.93)");
  footerFade.addColorStop(1, "#070d1a");
  ctx.fillStyle = footerFade;
  ctx.fillRect(0, CARD_H * 0.6, CARD_W, CARD_H * 0.4);

  // Top Header: Horizon Emblem + Title
  drawHorizonLogo(ctx, 88, 82, 42, 0, "rgba(224, 242, 254, 0.92)");

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(224, 242, 254, 0.9)";
  ctx.font = '600 22px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("HORIZON", 124, 83);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
  ctx.font = '500 19px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("PROJECT ARC", CARD_W - 68, 83);

  // Bottom Nameplate
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(68, CARD_H - 216, 52, 4);

  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 42px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  const maxNameWidth = CARD_W - 136;
  let fittedName = displayName;
  while (ctx.measureText(fittedName).width > maxNameWidth && fittedName.length > 8) {
    fittedName = fittedName.slice(0, -1);
  }
  if (fittedName !== displayName) fittedName = fittedName.trimEnd() + "...";
  ctx.fillText(fittedName, 68, CARD_H - 148);

  if (roleTitle?.trim()) {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = '500 26px "Plus Jakarta Sans", "Geist", system-ui, sans-serif';
    let fittedRole = roleTitle.trim();
    while (ctx.measureText(fittedRole).width > maxNameWidth && fittedRole.length > 8) {
      fittedRole = fittedRole.slice(0, -1);
    }
    if (fittedRole !== roleTitle.trim()) fittedRole = fittedRole.trimEnd() + "...";
    ctx.fillText(fittedRole, 68, CARD_H - 96);
  }

  return canvasToAssetUrl(canvas);
}

async function renderHorizonHoloPatternAssetUrl(renderScale = 0.78): Promise<string> {
  const { canvas, ctx } = createScaledCardCanvas(renderScale);
  if (!ctx) return "";

  // Channel packing: R = logo foil fill, G = bevel edge highlight, B = per-instance prism phase
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  // 1. Staggered holographic Horizon emblem lattice across the card
  const cols = 4;
  const rows = 6;
  const stepX = CARD_W / 3.4;
  const stepY = CARD_H / 5.4;

  for (let row = -1; row <= rows; row++) {
    for (let col = -1; col <= cols; col++) {
      const offsetX = row % 2 === 0 ? 0 : stepX * 0.5;
      const cx = col * stepX + offsetX + 60;
      const cy = row * stepY + 80;
      const phaseVal = Math.round((((row * 7 + col * 13) % 10 + 10) % 10) * 20 + 40);

      drawHorizonLogo(
        ctx,
        cx,
        cy,
        132,
        -0.18,
        "rgb(115, 0, 0)",
        "rgb(0, 95, 0)",
        1.6
      );
      drawHorizonLogo(ctx, cx, cy, 132, -0.18, `rgb(0, 0, ${phaseVal})`);
    }
  }

  // 2. Prominent Hero Horizon Emblem Crest behind portrait upper center
  drawHorizonLogo(
    ctx,
    CARD_W * 0.5,
    CARD_H * 0.36,
    560,
    0,
    "rgb(185, 0, 0)",
    "rgb(0, 145, 0)",
    2.6
  );
  drawHorizonLogo(ctx, CARD_W * 0.5, CARD_H * 0.36, 560, 0, "rgb(0, 0, 160)");

  ctx.restore();
  return canvasToAssetUrl(canvas);
}

async function renderPortraitMaskAssetUrl(
  portrait: HTMLImageElement | null,
  renderScale = 0.78
): Promise<string> {
  const { canvas, ctx } = createScaledCardCanvas(renderScale);
  if (!ctx) return "";

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  if (!portrait) return canvasToAssetUrl(canvas);

  const { drawX, drawY, drawW, drawH } = computePortraitPlacement(portrait);

  // Probe whether portrait has meaningful transparency (e.g. cutout PNG) vs opaque photo
  const probe = document.createElement("canvas");
  probe.width = 64;
  probe.height = 64;
  const pCtx = probe.getContext("2d");
  let hasAlphaCutout = false;
  if (pCtx) {
    pCtx.drawImage(portrait, 0, 0, 64, 64);
    const data = pCtx.getImageData(0, 0, 64, 64).data;
    let transparentPixels = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 180) transparentPixels++;
    }
    hasAlphaCutout = transparentPixels > 64 * 64 * 0.14;
  }

  if (hasAlphaCutout) {
    // Build feathered subject silhouette mask so Horizon hologram stays clear of face & skin
    const { canvas: temp, ctx: tCtx } = createScaledCardCanvas(renderScale);
    if (tCtx) {
      tCtx.drawImage(portrait, drawX, drawY, drawW, drawH);
      tCtx.globalCompositeOperation = "source-in";
      tCtx.fillStyle = "#ffffff";
      tCtx.fillRect(0, 0, CARD_W, CARD_H);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.filter = `blur(${Math.max(4, Math.round(10 * renderScale))}px)`;
      ctx.drawImage(temp, 0, 0);
      ctx.restore();
    }
  } else {
    // Opaque photo fallback: protect central upper face oval while letting perimeter & backdrop shimmer
    const faceGuard = ctx.createRadialGradient(
      CARD_W * 0.5,
      CARD_H * 0.4,
      CARD_W * 0.1,
      CARD_W * 0.5,
      CARD_H * 0.4,
      CARD_W * 0.42
    );
    faceGuard.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    faceGuard.addColorStop(0.55, "rgba(255, 255, 255, 0.65)");
    faceGuard.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = faceGuard;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  }

  return canvasToAssetUrl(canvas);
}

async function renderBackCardAssetUrl(
  displayName: string,
  roleTitle?: string | null,
  renderScale = 0.78
): Promise<string> {
  const { canvas, ctx } = createScaledCardCanvas(renderScale);
  if (!ctx) return "";

  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, "#091224");
  bg.addColorStop(0.52, "#0f1e36");
  bg.addColorStop(1, "#070d1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glow = ctx.createRadialGradient(
    CARD_W * 0.5,
    CARD_H * 0.41,
    30,
    CARD_W * 0.5,
    CARD_H * 0.41,
    CARD_W * 0.65
  );
  glow.addColorStop(0, "rgba(56, 189, 248, 0.24)");
  glow.addColorStop(1, "rgba(7, 13, 26, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle geometric precision ring around central Horizon emblem
  ctx.save();
  ctx.strokeStyle = "rgba(125, 211, 252, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CARD_W / 2, CARD_H * 0.4, 240, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Official Horizon Emblem rendered in metallic sky-silver gradient
  const logoGrad = ctx.createLinearGradient(
    CARD_W * 0.3,
    CARD_H * 0.25,
    CARD_W * 0.7,
    CARD_H * 0.55
  );
  logoGrad.addColorStop(0, "#f8fafc");
  logoGrad.addColorStop(0.5, "#bae6fd");
  logoGrad.addColorStop(1, "#38bdf8");
  drawHorizonLogo(ctx, CARD_W / 2, CARD_H * 0.4, 340, 0, logoGrad);

  ctx.textAlign = "center";
  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 42px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("PROJECT HORIZON", CARD_W / 2, CARD_H * 0.635);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = '600 26px "Plus Jakarta Sans", "Geist", system-ui, sans-serif';
  ctx.fillText(displayName, CARD_W / 2, CARD_H * 0.69);

  if (roleTitle?.trim()) {
    ctx.fillStyle = "rgba(203, 213, 225, 0.88)";
    ctx.font = '400 23px "Plus Jakarta Sans", "Geist", system-ui, sans-serif';
    ctx.fillText(roleTitle.trim(), CARD_W / 2, CARD_H * 0.735);
  }

  ctx.fillStyle = "rgba(148, 163, 184, 0.75)";
  ctx.font = '500 18px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("PORTFOLIO ARCHIVE · SYSTEMS & PRODUCT", CARD_W / 2, CARD_H - 94);

  return canvasToAssetUrl(canvas);
}

export function HeroHoloCard({
  avatarUrl,
  displayName,
  roleTitle,
  isId = false,
}: HeroHoloCardProps) {
  const resolvedSource = avatarUrl?.trim() || "";
  const prefersReduced = useReducedMotion();
  const [isFlipped, setIsFlipped] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [assets, setAssets] = useState<{
    front?: string;
    back?: string;
    pattern?: string;
    mask?: string;
  }>({});

  useEffect(() => {
    let active = true;
    const objectUrls: string[] = [];
    let idleHandle: number | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const trackUrl = (url: string) => {
      if (url.startsWith("blob:")) {
        objectUrls.push(url);
      }
      return url;
    };

    const composeCardAssets = async () => {
      if (typeof document === "undefined" || typeof window === "undefined") return;
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Proceed even if font readiness rejects
        }
      }

      if (!active) return;

      const isCompactViewport = window.innerWidth < 768;
      const artScale = isCompactViewport ? 0.45 : 0.62;
      const fxScale = isCompactViewport ? 0.34 : 0.44;

      const loaded = resolvedSource ? await resolveSafeImage(resolvedSource) : null;

      if (!active) return;

      // Never hide the working SSR portrait behind a portrait-less WebGL canvas if a portrait URL exists
      // yet could not be decoded into a canvas-safe bitmap.
      if (resolvedSource && !loaded) {
        const back = trackUrl(await renderBackCardAssetUrl(displayName, roleTitle, artScale));
        if (!active) return;
        setAssets({ back });
        setWebglUnsupported(true);
        return;
      }

      const front = trackUrl(
        await renderFrontCardAssetUrl(loaded, displayName, roleTitle, artScale)
      );
      await yieldToMain();
      if (!active) return;

      const pattern = trackUrl(await renderHorizonHoloPatternAssetUrl(fxScale));
      await yieldToMain();
      if (!active) return;

      const mask = trackUrl(await renderPortraitMaskAssetUrl(loaded, fxScale));
      await yieldToMain();
      if (!active) return;

      const back = trackUrl(await renderBackCardAssetUrl(displayName, roleTitle, artScale));
      if (!active) return;

      setAssets({ front, back, pattern, mask });
    };

    const ric =
      typeof window !== "undefined" && "requestIdleCallback" in window
        ? (
            window as Window & {
              requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
            }
          ).requestIdleCallback
        : null;

    if (ric) {
      idleHandle = ric(() => {
        void composeCardAssets();
      }, { timeout: 2200 });
    } else {
      fallbackTimer = setTimeout(() => {
        void composeCardAssets();
      }, 350);
    }

    return () => {
      active = false;
      if (
        idleHandle !== null &&
        typeof window !== "undefined" &&
        "cancelIdleCallback" in window
      ) {
        (
          window as Window & { cancelIdleCallback: (id: number) => void }
        ).cancelIdleCallback(idleHandle);
      }
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
      }
      for (const url of objectUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [resolvedSource, displayName, roleTitle]);

  const shouldFloat = !prefersReduced;

  return (
    <div className="relative flex flex-col items-center w-full max-w-[340px]">
      {/* Floating Card Container with subtle ambient levitation */}
      <motion.div
        animate={
          shouldFloat
            ? { y: [0, -7, 0] }
            : { y: 0 }
        }
        transition={
          shouldFloat
            ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.25 }
        }
        className="relative w-[252px] sm:w-[292px] lg:w-[312px] xl:w-[332px] aspect-[63/88] will-change-transform"
      >
        {/* Immediate SSR-safe Front Card (Hero image with fetchPriority="high", zero skeleton flash) */}
        <div
          aria-hidden={webglReady && !webglUnsupported}
          onClick={() => {
            if (webglUnsupported) setIsFlipped((prev) => !prev);
          }}
          className={`absolute inset-0 transition-opacity duration-300 [perspective:1100px] ${
            webglReady && !webglUnsupported
              ? "opacity-0 pointer-events-none"
              : webglUnsupported
              ? "opacity-100 cursor-pointer"
              : "opacity-100"
          }`}
        >
          <div
            className="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d]"
            style={{ transform: webglUnsupported && isFlipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
          >
            <div className="absolute inset-0 rounded-[18px] overflow-hidden bg-gradient-to-br from-[#102138] via-[#0c1628] to-[#070d1a] shadow-[0_24px_48px_-16px_rgba(2,6,23,0.65)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]">
              <div className="relative z-10 flex items-center justify-between px-5 pt-4 text-[11px] font-geist font-semibold tracking-wider text-sky-100/90">
                <span>HORIZON</span>
                <span className="text-slate-300 font-medium">PROJECT ARC</span>
              </div>
              <img
                src={resolvedSource}
                alt={displayName}
                width={349}
                height={512}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-x-0 bottom-0 top-9 w-full h-[calc(100%-2.25rem)] object-cover object-top select-none"
                draggable={false}
              />
              <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#070d1a] via-[#070d1a]/85 to-transparent pointer-events-none" />
              <div className="absolute inset-x-5 bottom-5 z-10 text-left">
                <div className="w-7 h-0.5 bg-sky-400 mb-2" />
                <p className="font-geist text-sm sm:text-base font-bold text-slate-50 truncate">
                  {displayName}
                </p>
                {roleTitle && (
                  <p className="text-xs font-medium text-sky-300 truncate mt-0.5">{roleTitle}</p>
                )}
              </div>
            </div>

            {webglUnsupported && assets.back && (
              <div className="absolute inset-0 rounded-[18px] overflow-hidden shadow-[0_24px_48px_-16px_rgba(2,6,23,0.65)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]">
                <img
                  src={assets.back}
                  alt={isId ? `Sisi belakang kartu ${displayName}` : `${displayName} card back`}
                  width={332}
                  height={463}
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                />
              </div>
            )}
          </div>
        </div>

        {/* Interactive WebGL2 HoloCard with subtle Horizon Logo Foil Hologram */}
        {!webglUnsupported && assets.front && (
          <HoloCard
            image={assets.front}
            backImage={assets.back}
            patternImage={assets.pattern}
            maskImage={assets.mask}
            preset="logo"
            intensity={0.42}
            scale={1}
            edgeSparkle={0}
            frame={0}
            glare={0.28}
            foilColor="#7dd3fc"
            width={332}
            radius={18}
            tiltMax={15}
            hoverScale={1.035}
            idle={shouldFloat}
            shadow={true}
            flipped={isFlipped}
            onFlipChange={setIsFlipped}
            onReady={() => setWebglReady(true)}
            onUnsupported={() => setWebglUnsupported(true)}
            imgFetchPriority="high"
            style={{ "--hc-w": "100%" } as CSSProperties}
            className="w-full h-full"
            alt={
              isId
                ? `Kartu holografik interaktif ${displayName} dengan hologram logo Horizon. Klik atau tekan Enter untuk membalik.`
                : `Interactive holographic card for ${displayName} featuring Horizon logo foil. Click or press Enter to flip.`
            }
          />
        )}
      </motion.div>

      {/* Soft grounded floor shadow beneath floating card */}
      <div className="mt-3 relative w-[252px] sm:w-[292px] lg:w-[312px] xl:w-[332px] flex items-center justify-center min-h-[44px]">
        <motion.div
          aria-hidden="true"
          animate={
            shouldFloat
              ? { scaleX: [1, 0.92, 1], opacity: [0.36, 0.24, 0.36] }
              : { scaleX: 1, opacity: 0.3 }
          }
          transition={
            shouldFloat
              ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.25 }
          }
          className="w-44 sm:w-52 h-3 rounded-full bg-slate-950/50 dark:bg-black/75 blur-md pointer-events-none"
        />
      </div>
    </div>
  );
}
