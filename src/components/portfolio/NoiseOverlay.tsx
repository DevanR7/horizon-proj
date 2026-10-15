"use client";

import React from "react";
import { Noise, NoiseProps } from "@/components/ui/Noise";
import { useTheme } from "@/components/theme/ThemeProvider";

export interface NoiseOverlayProps extends Partial<NoiseProps> {
  className?: string;
}

/**
 * NoiseOverlay (React Bits Integration)
 * Wraps reactbits.dev Noise component with theme-aware calibration for Project Horizon.
 * Tuned for a soft, silky, ambient grain texture that complements the reactive background.
 */
export function NoiseOverlay({
  className = "",
  opacity,
  size = 1,
  fps = 10,
  blendMode = "soft-light",
  contrast = 0.08,
  dust = 0,
  scratches = 0,
  scanlines = 0,
  flicker = 0,
  fixed = true,
  zIndex = 1,
  ...rest
}: NoiseOverlayProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  // Ultra-soft, velvety opacities for a gentle ambient atmospheric grain
  const activeOpacity = opacity !== undefined ? opacity : isLight ? 0.022 : 0.038;
  const activeContrast = isLight ? 0.06 : contrast;

  return (
    <Noise
      className={className}
      opacity={activeOpacity}
      size={size}
      fps={fps}
      blendMode={blendMode}
      contrast={activeContrast}
      dust={dust}
      scratches={scratches}
      scanlines={scanlines}
      flicker={flicker}
      fixed={fixed}
      zIndex={zIndex}
      {...rest}
    />
  );
}

export default NoiseOverlay;
