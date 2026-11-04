import React from "react";
import { cn } from "@/lib/utils";

export type CountryFlagCode = "id" | "gb" | "uk" | "en" | "us" | string;

export interface FlagIconProps {
  country: CountryFlagCode;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  rounded?: boolean;
}

const sizeClasses = {
  xs: "w-3.5 h-2.5",
  sm: "w-4 h-3",
  md: "w-5 h-3.5",
  lg: "w-6 h-4.5",
};

export function FlagIcon({
  country,
  size = "sm",
  className = "",
  rounded = true,
}: FlagIconProps) {
  const code = (country || "").toLowerCase().trim();

  const baseClasses = cn(
    "inline-block shrink-0 shadow-2xs border border-black/10 dark:border-white/15 overflow-hidden align-middle",
    rounded && "rounded-[2px]",
    sizeClasses[size] || sizeClasses.sm,
    className
  );

  // Indonesia (ID)
  if (code === "id" || code === "idn" || code === "indonesia") {
    return (
      <svg
        viewBox="0 0 640 480"
        className={baseClasses}
        aria-label="Bendera Indonesia"
        role="img"
      >
        <rect width="640" height="240" fill="#E70011" />
        <rect y="240" width="640" height="240" fill="#FFFFFF" />
      </svg>
    );
  }

  // United Kingdom / Great Britain (GB / UK / EN)
  if (code === "gb" || code === "uk" || code === "en" || code === "gbr") {
    return (
      <svg
        viewBox="0 0 640 480"
        className={baseClasses}
        aria-label="United Kingdom Flag"
        role="img"
      >
        <path fill="#012169" d="M0 0h640v480H0z" />
        <path
          fill="#FFF"
          d="m75 0 244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-178L0 64V0h75z"
        />
        <path
          fill="#C8102E"
          d="m424 281 216 159v40L369 281h55zm-72-72L640 37V0l-288 209h72zm-64 72L0 443v37l288-209h-72zM0 37l216 160h56L0 0v37z"
        />
        <path fill="#FFF" d="M240 0h160v480H240zM0 160h640v160H0z" />
        <path fill="#C8102E" d="M267 0h106v480H267zM0 187h640v106H0z" />
      </svg>
    );
  }

  // United States (US)
  if (code === "us" || code === "usa") {
    return (
      <svg
        viewBox="0 0 640 480"
        className={baseClasses}
        aria-label="United States Flag"
        role="img"
      >
        <rect width="640" height="480" fill="#B22234" />
        <path
          stroke="#FFF"
          strokeWidth="37"
          d="M0 55h640M0 129h640M0 203h640M0 277h640M0 351h640M0 425h640"
        />
        <rect width="256" height="258" fill="#3C3B6E" />
      </svg>
    );
  }

  // Fallback generic badge
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center font-mono font-bold text-[9px] uppercase bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300",
        baseClasses
      )}
    >
      {country.slice(0, 2).toUpperCase()}
    </span>
  );
}

export default FlagIcon;

