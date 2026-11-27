"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Lanyard } from "@/components/ui/Lanyard";

export interface HeroLanyardCardProps {
  avatarUrl?: string | null;
  displayName: string;
  roleTitle?: string | null;
  isId?: boolean;
}

function loadBitmap(url: string, withCors: boolean): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (withCors) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function resolveSafeImage(url: string): Promise<HTMLImageElement | null> {
  const first = await loadBitmap(url, true);
  if (first) return first;
  if (url.startsWith("/")) {
    return loadBitmap(url, false);
  }
  return null;
}

function renderFrontBadgeDataUrl(
  portrait: HTMLImageElement | null,
  displayName: string,
  roleTitle?: string | null
): string {
  const W = 1024;
  const H = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "/stitch/hero-portrait.png";

  // 1. Rich colored studio slate/navy card base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#102138");
  bg.addColorStop(0.55, "#0d1729");
  bg.addColorStop(1, "#090f1d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle colored radial studio light behind the subject
  const aura = ctx.createRadialGradient(W * 0.52, H * 0.42, 40, W * 0.52, H * 0.42, W * 0.72);
  aura.addColorStop(0, "rgba(56, 189, 248, 0.28)");
  aura.addColorStop(0.55, "rgba(14, 165, 233, 0.10)");
  aura.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Delicate internal editorial hairline border
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // 2. Full-color portrait anchored cleanly below the top punch-slot (~152px from top)
  if (portrait) {
    const safeTop = 152;
    const targetH = H - safeTop;
    const scale = Math.max((W * 0.92) / portrait.width, targetH / portrait.height);
    const drawW = portrait.width * scale;
    const drawH = portrait.height * scale;
    const drawX = (W - drawW) / 2;
    const drawY = safeTop;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    ctx.drawImage(portrait, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // 3. Soft lower atmospheric scrim so waist bottom dissolves into the ID nameplate
  const footerFade = ctx.createLinearGradient(0, H * 0.62, 0, H);
  footerFade.addColorStop(0, "rgba(9, 15, 29, 0)");
  footerFade.addColorStop(0.45, "rgba(9, 15, 29, 0.58)");
  footerFade.addColorStop(0.78, "rgba(9, 15, 29, 0.92)");
  footerFade.addColorStop(1, "#090f1d");
  ctx.fillStyle = footerFade;
  ctx.fillRect(0, H * 0.6, W, H * 0.4);

  // Subtle top brand micro-label beside the slot (keeps center slot hole clear)
  ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
  ctx.font = '600 22px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = "middle";
  ctx.fillText("HORIZON", 74, 88);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(148, 163, 184, 0.78)";
  ctx.font = '500 20px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("ID PASS", W - 74, 88);

  // 4. Clean Full-Color Nameplate Typography at Bottom
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(74, H - 228, 54, 4);

  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 44px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  const maxNameWidth = W - 148;
  let fittedName = displayName;
  while (ctx.measureText(fittedName).width > maxNameWidth && fittedName.length > 8) {
    fittedName = fittedName.slice(0, -1);
  }
  if (fittedName !== displayName) fittedName = fittedName.trimEnd() + "...";
  ctx.fillText(fittedName, 74, H - 156);

  if (roleTitle?.trim()) {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = '500 27px "Plus Jakarta Sans", "Geist", system-ui, sans-serif';
    let fittedRole = roleTitle.trim();
    while (ctx.measureText(fittedRole).width > maxNameWidth && fittedRole.length > 8) {
      fittedRole = fittedRole.slice(0, -1);
    }
    if (fittedRole !== roleTitle.trim()) fittedRole = fittedRole.trimEnd() + "...";
    ctx.fillText(fittedRole, 74, H - 104);
  }

  return canvas.toDataURL("image/png");
}

function renderBackBadgeDataUrl(displayName: string, roleTitle?: string | null): string {
  const W = 1024;
  const H = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b1426");
  bg.addColorStop(0.55, "#0f1c33");
  bg.addColorStop(1, "#090f1d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.5, H * 0.45, 30, W * 0.5, H * 0.45, W * 0.65);
  glow.addColorStop(0, "rgba(56, 189, 248, 0.22)");
  glow.addColorStop(1, "rgba(9, 15, 29, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Geometric Horizon emblem mark in center
  ctx.save();
  ctx.translate(W / 2, H * 0.42);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 128, Math.PI, 0, false);
  ctx.stroke();

  ctx.strokeStyle = "rgba(248, 250, 252, 0.88)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-165, 22);
  ctx.lineTo(165, 22);
  ctx.stroke();

  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.arc(0, -48, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 44px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("HORIZON ARC", W / 2, H * 0.62);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = '500 28px "Plus Jakarta Sans", "Geist", system-ui, sans-serif';
  ctx.fillText(displayName, W / 2, H * 0.675);

  if (roleTitle?.trim()) {
    ctx.fillStyle = "rgba(203, 213, 225, 0.85)";
    ctx.font = '400 24px "Plus Jakarta Sans", "Geist", system-ui, sans-serif';
    ctx.fillText(roleTitle.trim(), W / 2, H * 0.72);
  }

  ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
  ctx.font = '500 20px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("PORTFOLIO ARCHIVE  ·  SYSTEMS & PRODUCT", W / 2, H - 104);

  return canvas.toDataURL("image/png");
}

function renderColoredStrapDataUrl(): string {
  const W = 512;
  const H = 192;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Rich midnight navy strap with crisp sky-blue woven edge stripes
  ctx.fillStyle = "#0f1e36";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
  ctx.fillRect(0, 12, W, 6);
  ctx.fillRect(0, H - 18, W, 6);

  ctx.fillStyle = "rgba(226, 232, 240, 0.24)";
  ctx.font = '600 24px "Geist", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText("HORIZON ARC", W / 2, H / 2);

  return canvas.toDataURL("image/png");
}

export function HeroLanyardCard({
  avatarUrl,
  displayName,
  roleTitle,
  isId = false,
}: HeroLanyardCardProps) {
  const resolvedSource = avatarUrl || "/stitch/hero-portrait.png";
  const prefersReduced = useReducedMotion();
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );
  const [textures, setTextures] = useState<{
    front?: string;
    back?: string;
    strap?: string;
  }>({});
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let active = true;

    const composeTextures = async () => {
      if (typeof document === "undefined") return;
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Ignore font readiness failure and render immediately
        }
      }

      const loaded = await resolveSafeImage(resolvedSource);
      const fallbackLoaded =
        loaded ||
        (resolvedSource !== "/stitch/hero-portrait.png"
          ? await resolveSafeImage("/stitch/hero-portrait.png")
          : null);

      if (!active) return;

      const front = renderFrontBadgeDataUrl(fallbackLoaded, displayName, roleTitle);
      const back = renderBackBadgeDataUrl(displayName, roleTitle);
      const strap = renderColoredStrapDataUrl();

      setTextures({ front, back, strap });
    };

    composeTextures();

    return () => {
      active = false;
    };
  }, [resolvedSource, displayName, roleTitle]);

  if (webglUnsupported) {
    return (
      <div className="relative flex flex-col items-center lg:items-end justify-center w-full h-[420px] sm:h-[470px] lg:h-full lg:pr-10 pointer-events-auto">
        <div className="w-[240px] sm:w-[270px] aspect-[1.6/2.25] rounded-2xl overflow-hidden bg-slate-900 border border-slate-700/80 shadow-2xl flex flex-col justify-end relative">
          <img
            src={resolvedSource}
            alt={displayName}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div className="relative z-10 p-4 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent">
            <p className="font-geist text-sm font-semibold text-white truncate">{displayName}</p>
            {roleTitle && (
              <p className="text-xs text-sky-300 truncate mt-0.5">{roleTitle}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-[430px] sm:h-[490px] lg:h-full select-none pointer-events-none"
      aria-label={
        isId
          ? `Kartu identitas interaktif ${displayName}. Seret untuk mengayunkan atau klik untuk membalik.`
          : `Interactive ID badge for ${displayName}. Drag to swing or click to flip.`
      }
    >
      {textures.front ? (
        <Lanyard
          frontImage={textures.front}
          backImage={textures.back}
          strapImage={textures.strap}
          imageFit="cover"
          cardColor="#090f1d"
          strapColor="#0f1e36"
          orientation="portrait"
          finish="glossy"
          metal="silver"
          cornerRadius={0.28}
          size={isDesktop ? 0.52 : 0.58}
          anchor={isDesktop ? 0.79 : 0.5}
          strapLength={isDesktop ? 0.34 : 0.28}
          strapWidth={0.62}
          gravity={1}
          damping={0.52}
          elasticity={0.55}
          breeze={0.35}
          interactive={true}
          intro={true}
          showMount={true}
          passThroughPointer={true}
          onInteract={() => setHasInteracted(true)}
          onUnsupported={() => setWebglUnsupported(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center lg:justify-end lg:pr-[10%]">
          <div className="w-[230px] sm:w-[260px] aspect-[1.6/2.25] rounded-2xl overflow-hidden bg-slate-900/90 border border-slate-700/70 shadow-2xl animate-pulse" />
        </div>
      )}

      <AnimatePresence>
        {!hasInteracted && !prefersReduced && (
          <motion.span
            key="lanyard-interact-hint"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.78, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.32, ease: "easeOut" }}
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 lg:left-[79%] lg:bottom-6 text-[11px] font-sans font-medium text-slate-600 dark:text-slate-400 tracking-wide whitespace-nowrap"
          >
            {isId ? "Tarik untuk mengayun · Klik untuk membalik" : "Drag to swing · Click to flip"}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
