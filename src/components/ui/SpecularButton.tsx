"use client";

import React, {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type SpecularButtonSize = "sm" | "md" | "lg" | "none";

const SIZES: Record<SpecularButtonSize, string> = {
  sm: "px-5 py-2.5 text-[0.875rem]",
  md: "px-7 py-3.5 text-[1rem]",
  lg: "px-[38px] py-[18px] text-[1.125rem]",
  none: "",
};

export interface SpecularButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  children?: ReactNode;
  size?: SpecularButtonSize;
  radius?: number;
  tint?: string;
  tintOpacity?: number;
  blur?: number;
  textColor?: string;
  lineColor?: string;
  baseColor?: string;
  intensity?: number;
  idleIntensity?: number;
  thickness?: number;
  glow?: number;
  speed?: number;
  followMouse?: boolean;
  proximity?: number;
  autoAnimate?: boolean;
  embossed?: boolean;
  tilt3d?: boolean;
  isDark?: boolean;
}

export const SpecularButton = forwardRef<HTMLButtonElement, SpecularButtonProps>(
  (
    {
      children,
      size = "none",
      radius = 28,
      tint,
      blur = 16,
      textColor,
      lineColor = "#0284c7",
      baseColor = "rgba(2, 132, 199, 0.25)",
      intensity = 1.15,
      idleIntensity = 0.35,
      thickness = 1.5,
      glow = 1.0,
      speed = 0.4,
      followMouse = true,
      proximity = 260,
      autoAnimate = false,
      embossed = true,
      tilt3d = true,
      isDark = true,
      disabled = false,
      onClick,
      className = "",
      type = "button",
      style,
      ...rest
    },
    ref
  ) => {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const rimRef = useRef<HTMLDivElement>(null);
    const haloRef = useRef<HTMLDivElement>(null);
    const flareRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => buttonRef.current!);

    const animFrameRef = useRef<number | null>(null);
    const targetAngleRef = useRef(135);
    const currentAngleRef = useRef(135);
    const targetIntensityRef = useRef(idleIntensity);
    const currentIntensityRef = useRef(idleIntensity);
    const targetTiltRef = useRef({ x: 0, y: 0 });
    const currentTiltRef = useRef({ x: 0, y: 0 });
    const isPressedRef = useRef(false);

    useEffect(() => {
      const button = buttonRef.current;
      if (!button) return;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let active = true;
      let lastTime = performance.now();

      const applyVisuals = () => {
        const angle = currentAngleRef.current;
        const curInt = currentIntensityRef.current;
        const tilt = currentTiltRef.current;
        const pressed = isPressedRef.current;

        const rotationDeg = angle - 90;
        const rad = (angle * Math.PI) / 180;
        const lightX = Math.round(50 + 38 * Math.cos(rad));
        const lightY = Math.round(50 + 38 * Math.sin(rad));
        const finalIntensity = Math.min(
          1.5,
          Math.max(0.15, curInt * (pressed ? 1.3 : 1.0))
        );

        if (rimRef.current) {
          rimRef.current.style.background = `conic-gradient(from ${rotationDeg.toFixed(1)}deg, transparent 0deg, transparent 65deg, ${lineColor} 180deg, transparent 295deg, transparent 360deg)`;
          rimRef.current.style.opacity = String(finalIntensity);
        }

        if (haloRef.current) {
          haloRef.current.style.background = `conic-gradient(from ${rotationDeg.toFixed(1)}deg, transparent 0deg, transparent 80deg, ${lineColor} 180deg, transparent 280deg, transparent 360deg)`;
          haloRef.current.style.opacity = String(finalIntensity * glow * 0.7);
        }

        if (flareRef.current) {
          flareRef.current.style.background = `radial-gradient(circle at ${lightX}% ${lightY}%, ${lineColor}33 0%, transparent 65%)`;
          flareRef.current.style.opacity = String(finalIntensity * 0.9);
        }

        if (!prefersReduced) {
          if (tilt3d) {
            button.style.transform = `perspective(600px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) translateY(${pressed ? 1.5 : 0}px)`;
          } else {
            button.style.transform = pressed ? "translateY(1.5px)" : "";
          }
        }
      };

      const scheduleTick = () => {
        if (!active || prefersReduced || animFrameRef.current !== null) return;
        lastTime = performance.now();
        animFrameRef.current = requestAnimationFrame(tick);
      };

      const tick = (now: number) => {
        animFrameRef.current = null;
        if (!active || prefersReduced) return;

        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (autoAnimate && !followMouse) {
          targetAngleRef.current = (targetAngleRef.current + speed * 120 * dt) % 360;
        }

        let diff = targetAngleRef.current - currentAngleRef.current;
        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;

        currentAngleRef.current += diff * Math.min(1, dt * 10);
        currentIntensityRef.current +=
          (targetIntensityRef.current - currentIntensityRef.current) * Math.min(1, dt * 8);
        currentTiltRef.current.x +=
          (targetTiltRef.current.x - currentTiltRef.current.x) * Math.min(1, dt * 10);
        currentTiltRef.current.y +=
          (targetTiltRef.current.y - currentTiltRef.current.y) * Math.min(1, dt * 10);

        applyVisuals();

        // Only continue scheduling rAF while actively converging or auto-animating
        const settled =
          !autoAnimate &&
          Math.abs(diff) < 0.08 &&
          Math.abs(targetIntensityRef.current - currentIntensityRef.current) < 0.005 &&
          Math.abs(targetTiltRef.current.x - currentTiltRef.current.x) < 0.02 &&
          Math.abs(targetTiltRef.current.y - currentTiltRef.current.y) < 0.02;

        if (!settled) {
          animFrameRef.current = requestAnimationFrame(tick);
        }
      };

      const handlePointerMove = (e: PointerEvent) => {
        if (!followMouse || disabled || prefersReduced || e.pointerType === "touch") return;
        const rect = button.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);

        // Skip waking animation loop when pointer is far outside proximity and already idle
        if (
          dist > proximity &&
          Math.abs(targetIntensityRef.current - idleIntensity) < 0.005 &&
          Math.abs(currentTiltRef.current.x) < 0.02 &&
          Math.abs(currentTiltRef.current.y) < 0.02
        ) {
          return;
        }

        const rad = Math.atan2(dy, dx);
        targetAngleRef.current = (rad * 180) / Math.PI;

        if (tilt3d && dist <= proximity) {
          const factor = Math.max(0, 1 - dist / proximity);
          const maxTilt = 4.5;
          targetTiltRef.current = {
            x: Math.max(-maxTilt, Math.min(maxTilt, (-dy / proximity) * maxTilt * factor * 2)),
            y: Math.max(-maxTilt, Math.min(maxTilt, (dx / proximity) * maxTilt * factor * 2)),
          };
        } else {
          targetTiltRef.current = { x: 0, y: 0 };
        }

        if (dist <= proximity) {
          const t = Math.max(0, 1 - dist / proximity);
          const ease = t * t * (3 - 2 * t);
          targetIntensityRef.current = idleIntensity + (intensity - idleIntensity) * ease;
        } else {
          targetIntensityRef.current = idleIntensity;
        }

        scheduleTick();
      };

      const handlePointerDown = () => {
        if (disabled) return;
        isPressedRef.current = true;
        targetIntensityRef.current = intensity * 1.35;
        applyVisuals();
        scheduleTick();
      };

      const handlePointerUp = () => {
        if (!isPressedRef.current) return;
        isPressedRef.current = false;
        targetIntensityRef.current = idleIntensity;
        applyVisuals();
        scheduleTick();
      };

      const handlePointerLeave = () => {
        targetTiltRef.current = { x: 0, y: 0 };
        if (!autoAnimate) {
          targetIntensityRef.current = idleIntensity;
        }
        scheduleTick();
      };

      // Set initial visual state once without starting a permanent rAF loop
      applyVisuals();
      if (autoAnimate && !prefersReduced) {
        scheduleTick();
      }

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerup", handlePointerUp, { passive: true });
      button.addEventListener("pointerdown", handlePointerDown);
      button.addEventListener("pointerleave", handlePointerLeave);

      return () => {
        active = false;
        if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        button.removeEventListener("pointerdown", handlePointerDown);
        button.removeEventListener("pointerleave", handlePointerLeave);
      };
    }, [followMouse, disabled, proximity, intensity, idleIntensity, autoAnimate, speed, tilt3d, lineColor, glow]);

    const embossedShadow = embossed
      ? isDark
        ? [
            "0 0 0 1px rgba(255, 255, 255, 0.08)",
            "0 0 0 1.5px rgba(2, 132, 199, 0.35)",
            "inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.25)",
            "inset 0 -2.5px 3.5px 0 rgba(0, 0, 0, 0.7)",
            "inset 0 0 14px 0 rgba(2, 132, 199, 0.12)",
            "0 10px 24px -4px rgba(0, 0, 0, 0.65)",
          ].join(", ")
        : [
            "0 0 0 1px rgba(15, 23, 42, 0.05)",
            "0 0 0 1.5px rgba(2, 132, 199, 0.25)",
            "inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.95)",
            "inset 0 0 12px 0 rgba(2, 132, 199, 0.08)",
            "0 8px 20px -4px rgba(15, 23, 42, 0.12)",
          ].join(", ")
      : undefined;

    return (
      <button
        ref={buttonRef}
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          "relative isolate inline-flex items-center justify-center cursor-pointer select-none border-0 outline-none",
          "font-medium leading-none tracking-[0.01em]",
          "transition-[transform,box-shadow] duration-200 ease-out",
          "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
          SIZES[size],
          className
        )}
        style={{
          borderRadius: `${radius}px`,
          ...(tint ? { backgroundColor: tint } : {}),
          backdropFilter: `blur(${blur}px)`,
          WebkitBackdropFilter: `blur(${blur}px)`,
          ...(textColor ? { color: textColor } : {}),
          ...(embossedShadow ? { boxShadow: embossedShadow } : {}),
          ...style,
        }}
        {...rest}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            border: `1px solid ${baseColor}`,
            opacity: 0.55,
          }}
          aria-hidden="true"
        />

        {embossed && (
          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
            style={{
              background:
                "radial-gradient(130% 130% at 32% 18%, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 38%, transparent 70%)",
            }}
            aria-hidden="true"
          />
        )}

        <div
          ref={rimRef}
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-150"
          style={{
            padding: `${thickness}px`,
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            opacity: idleIntensity,
          }}
          aria-hidden="true"
        />

        <div
          ref={haloRef}
          className="pointer-events-none absolute -inset-[1px] rounded-[inherit] blur-[2px] transition-opacity duration-200"
          style={{
            padding: `${thickness + 1}px`,
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            opacity: idleIntensity * glow * 0.7,
          }}
          aria-hidden="true"
        />

        <div
          ref={flareRef}
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden transition-opacity duration-200"
          style={{
            opacity: idleIntensity * 0.9,
          }}
          aria-hidden="true"
        />

        <span className="relative z-10 inline-flex items-center justify-center">
          {children}
        </span>
      </button>
    );
  }
);

SpecularButton.displayName = "SpecularButton";

export default SpecularButton;
