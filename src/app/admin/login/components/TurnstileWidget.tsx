"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
} from "react";
import { useTheme } from "next-themes";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "flexible" | "compact";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: (errorCode: string) => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface TurnstileWidgetRef {
  reset: () => void;
}

interface TurnstileWidgetProps {
  onTokenChange?: (token: string | null) => void;
  className?: string;
}

/**
 * Komponen Standar Cloudflare Turnstile CAPTCHA.
 * Merender widget resmi Cloudflare secara native tanpa pembungkus/shell tambahan.
 */
export const TurnstileWidget = forwardRef<TurnstileWidgetRef, TurnstileWidgetProps>(
  ({ onTokenChange, className = "" }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const [token, setToken] = useState<string>("");
    const { resolvedTheme } = useTheme();

    const configuredSiteKey =
      process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY?.trim();
    const siteKey =
      configuredSiteKey ||
      (process.env.NODE_ENV !== "production" ? "1x00000000000000000000AA" : "");

    useImperativeHandle(ref, () => ({
      reset: () => {
        setToken("");
        onTokenChange?.(null);
        if (typeof window !== "undefined" && window.turnstile && widgetIdRef.current) {
          window.turnstile.reset(widgetIdRef.current);
        }
      },
    }));

    useEffect(() => {
      let isMounted = true;

      const initTurnstile = () => {
        if (!containerRef.current || !window.turnstile) return;

        // Bersihkan widget sebelumnya jika ada
        if (widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // ignore
          }
          widgetIdRef.current = null;
        }

        try {
          const currentTheme = resolvedTheme === "dark" ? "dark" : "light";
          const id = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            theme: currentTheme,
            size: "normal", // Kembali ke ukuran standar bawaan Cloudflare
            callback: (resToken: string) => {
              if (!isMounted) return;
              setToken(resToken);
              onTokenChange?.(resToken);
            },
            "expired-callback": () => {
              if (!isMounted) return;
              setToken("");
              onTokenChange?.(null);
            },
            "error-callback": (err: string) => {
              console.warn("[Turnstile Widget] Error:", err);
              if (!isMounted) return;
              setToken("");
              onTokenChange?.(null);
            },
          });
          widgetIdRef.current = id;
        } catch (err) {
          console.error("[Turnstile] Render error:", err);
        }
      };

      // Cek apakah script sudah terpasang di DOM
      const existingScript = document.getElementById("cloudflare-turnstile-script");

      if (window.turnstile) {
        initTurnstile();
      } else if (!existingScript) {
        const script = document.createElement("script");
        script.id = "cloudflare-turnstile-script";
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = () => {
          if (isMounted) initTurnstile();
        };
        document.head.appendChild(script);
      } else {
        existingScript.addEventListener("load", () => {
          if (isMounted) initTurnstile();
        });
      }

      return () => {
        isMounted = false;
        if (typeof window !== "undefined" && window.turnstile && widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // ignore
          }
          widgetIdRef.current = null;
        }
      };
    }, [resolvedTheme, siteKey, onTokenChange]);

    return (
      <div className={`w-full flex flex-col items-center justify-center my-1 ${className}`}>
        {/* Kontainer rendering widget Cloudflare standar */}
        <div ref={containerRef} className="min-h-[65px] flex items-center justify-center" />

        {/* Hidden input agar token otomatis terbaca oleh formData.get("cf-turnstile-response") */}
        <input type="hidden" name="cf-turnstile-response" value={token} />
      </div>
    );
  }
);

TurnstileWidget.displayName = "TurnstileWidget";
