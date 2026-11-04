"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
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
      tintOpacity = 0.88,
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
    useImperativeHandle(ref, () => buttonRef.current!);

    // Specular angle in degrees (0 = top, 90 = right, 180 = bottom, 270 = left)
    const [angle, setAngle] = useState(135);
    const [currentIntensity, setCurrentIntensity] = useState(idleIntensity);
    const [isPressed, setIsPressed] = useState(false);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    const animFrameRef = useRef<number | null>(null);
    const targetAngleRef = useRef(135);
    const currentAngleRef = useRef(135);
    const targetIntensityRef = useRef(idleIntensity);
    const currentIntensityRef = useRef(idleIntensity);
    const targetTiltRef = useRef({ x: 0, y: 0 });
    const currentTiltRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
      const button = buttonRef.current;
      if (!button) return;

      let lastTime = performance.now();
      let active = true;

      const handlePointerMove = (e: PointerEvent) => {
        if (!followMouse || disabled) return;
        const rect = button.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);

        // Calculate angle to cursor in degrees (-180 to 180)
        const rad = Math.atan2(dy, dx);
        const deg = (rad * 180) / Math.PI;
        targetAngleRef.current = deg;

        // 3D subtle tilt calculation (max ±5 degrees)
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

        // Proximity calculation: closer = brighter specular sheen
        if (dist <= proximity) {
          const t = Math.max(0, 1 - dist / proximity);
          const ease = t * t * (3 - 2 * t);
          targetIntensityRef.current =
            idleIntensity + (intensity - idleIntensity) * ease;
        } else {
          targetIntensityRef.current = idleIntensity;
        }
      };

      const handlePointerDown = () => {
        if (disabled) return;
        setIsPressed(true);
        targetIntensityRef.current = intensity * 1.35;
      };

      const handlePointerUp = () => {
        setIsPressed(false);
        targetIntensityRef.current = idleIntensity;
      };

      const handlePointerLeave = () => {
        targetTiltRef.current = { x: 0, y: 0 };
        if (!autoAnimate) {
          targetIntensityRef.current = idleIntensity;
        }
      };

      // Smooth animation loop to interpolate angle, intensity, and 3D tilt
      const tick = (now: number) => {
        if (!active) return;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (autoAnimate && !followMouse) {
          targetAngleRef.current = (targetAngleRef.current + speed * 120 * dt) % 360;
        }

        // Shortest angular difference interpolation
        let diff = targetAngleRef.current - currentAngleRef.current;
        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;

        currentAngleRef.current += diff * Math.min(1, dt * 10);
        currentIntensityRef.current +=
          (targetIntensityRef.current - currentIntensityRef.current) *
          Math.min(1, dt * 8);

        // Interpolate 3D tilt
        currentTiltRef.current.x +=
          (targetTiltRef.current.x - currentTiltRef.current.x) * Math.min(1, dt * 10);
        currentTiltRef.current.y +=
          (targetTiltRef.current.y - currentTiltRef.current.y) * Math.min(1, dt * 10);

        setAngle(currentAngleRef.current);
        setCurrentIntensity(currentIntensityRef.current);
        setTilt({
          x: Math.round(currentTiltRef.current.x * 100) / 100,
          y: Math.round(currentTiltRef.current.y * 100) / 100,
        });

        animFrameRef.current = requestAnimationFrame(tick);
      };

      animFrameRef.current = requestAnimationFrame(tick);

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerup", handlePointerUp, { passive: true });
      button.addEventListener("pointerdown", handlePointerDown);
      button.addEventListener("pointerleave", handlePointerLeave);

      return () => {
        active = false;
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        button.removeEventListener("pointerdown", handlePointerDown);
        button.removeEventListener("pointerleave", handlePointerLeave);
      };
    }, [followMouse, disabled, proximity, intensity, idleIntensity, autoAnimate, speed, tilt3d]);

    // Conic gradient rotation:
    // Peak highlight is placed at (angle - 90) so it aligns with the pointer position
    const rotationDeg = angle - 90;

    // Inner highlight coordinate percentage (for radial glass reflection flare)
    const rad = (angle * Math.PI) / 180;
    const lightX = Math.round(50 + 38 * Math.cos(rad));
    const lightY = Math.round(50 + 38 * Math.sin(rad));

    const finalIntensity = Math.min(
      1.5,
      Math.max(0.15, currentIntensity * (isPressed ? 1.3 : 1.0))
    );

    // Multi-tier 3D Embossed Box Shadow Stack
    // Theme-aware: in Dark Mode, deep extruded ridge & contrast; in Light Mode, soft diffused elevation & ambient glow
    const embossedShadow = embossed
      ? isDark
        ? isPressed
          ? [
              "0 0 0 1px rgba(2, 132, 199, 0.45)",
              "inset 0 2.5px 3px 0 rgba(0, 0, 0, 0.75)",
              "inset 0 -1px 2px 0 rgba(255, 255, 255, 0.15)",
              "0 1px 0 0 rgba(11, 15, 23, 0.95)",
              "0 2px 5px -1px rgba(0, 0, 0, 0.65)",
              "0 6px 16px -3px rgba(0, 0, 0, 0.75)",
            ].join(", ")
          : [
              // Outer crisp boundary & sky rim accent
              "0 0 0 1px rgba(255, 255, 255, 0.08)",
              "0 0 0 1.5px rgba(2, 132, 199, 0.35)",
              // Top overhead bevel highlight (light catching top edge)
              "inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.25)",
              // Bottom concave inner bevel (gives dome/embossed curvature)
              "inset 0 -2.5px 3.5px 0 rgba(0, 0, 0, 0.7)",
              // Internal subtle ambient glow
              "inset 0 0 14px 0 rgba(2, 132, 199, 0.12)",
              // Physical extruded 3D base ridge / bezel bottom
              "0 2.5px 0 0 rgba(11, 15, 23, 0.95)",
              "0 3.5px 1px 0 rgba(2, 132, 199, 0.28)",
              // Contact shadow right underneath
              "0 5px 8px -1px rgba(0, 0, 0, 0.55)",
              // Deep floating drop shadow
              "0 14px 28px -4px rgba(0, 0, 0, 0.75)",
              // Subtle sky ambient underglow
              "0 20px 40px -6px rgba(2, 132, 199, 0.2)",
            ].join(", ")
        : isPressed
        ? [
            "0 0 0 1px rgba(2, 132, 199, 0.35)",
            "inset 0 1.5px 2px 0 rgba(15, 23, 42, 0.08)",
            "0 2px 4px -1px rgba(15, 23, 42, 0.08)",
            "0 4px 10px -2px rgba(2, 132, 199, 0.15)",
          ].join(", ")
        : [
            // Outer crisp boundary & sky rim accent for light mode
            "0 0 0 1px rgba(15, 23, 42, 0.05)",
            "0 0 0 1.5px rgba(2, 132, 199, 0.25)",
            // Top overhead bevel highlight (light catching top edge)
            "inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.95)",
            // Subtle internal sky glow
            "inset 0 0 12px 0 rgba(2, 132, 199, 0.08)",
            // Soft, natural diffuse contact shadow
            "0 2px 5px -1px rgba(15, 23, 42, 0.07)",
            // Smooth floating drop shadow (no harsh black)
            "0 10px 22px -3px rgba(15, 23, 42, 0.11)",
            // Soft sky ambient underglow
            "0 16px 32px -4px rgba(2, 132, 199, 0.18)",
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
          "disabled:cursor-default disabled:opacity-50 disabled:active:scale-100",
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
          transform: tilt3d
            ? `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${isPressed ? 1.5 : 0}px)`
            : isPressed
            ? "translateY(1.5px)"
            : undefined,
          ...style,
        }}
        {...rest}
      >
        {/* Ambient base rim stroke */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            border: `1px solid ${baseColor}`,
            opacity: 0.55,
          }}
          aria-hidden="true"
        />

        {/* 3D Convex Lens Surface Sheen (Dome curve reflection) */}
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



        {/* Dynamic Specular Edge Rim (follows cursor 360°) */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-150"
          style={{
            padding: `${thickness}px`,
            background: `conic-gradient(from ${rotationDeg}deg, transparent 0deg, transparent 65deg, ${lineColor} 180deg, transparent 295deg, transparent 360deg)`,
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            opacity: finalIntensity,
          }}
          aria-hidden="true"
        />

        {/* Specular Edge Glow Halo (Atmospheric light scatter) */}
        <div
          className="pointer-events-none absolute -inset-[1px] rounded-[inherit] blur-[2px] transition-opacity duration-200"
          style={{
            padding: `${thickness + 1}px`,
            background: `conic-gradient(from ${rotationDeg}deg, transparent 0deg, transparent 80deg, ${lineColor} 180deg, transparent 280deg, transparent 360deg)`,
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            opacity: finalIntensity * glow * 0.7,
          }}
          aria-hidden="true"
        />

        {/* Inner Glass Flare (Light catching the internal bevel) */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${lightX}% ${lightY}%, ${lineColor}33 0%, transparent 65%)`,
            opacity: finalIntensity * 0.9,
          }}
          aria-hidden="true"
        />

        {/* Button Content / Icon */}
        <span className="relative z-10 inline-flex items-center justify-center">
          {children}
        </span>
      </button>
    );
  }
);

SpecularButton.displayName = "SpecularButton";

export default SpecularButton;
