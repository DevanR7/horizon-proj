"use client";

import React, { useEffect, useState, useTransition } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Event helper to trigger route progress programmatically
export function triggerLoadingBar(action: "start" | "done") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("horizon-route-progress", { detail: action }));
  }
}

export function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Reset/Complete when route changes
  useEffect(() => {
    if (visible) {
      setProgress(100);
      const timer = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [pathname, searchParams]);

  // Intercept click on internal links
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      const isTargetBlank = target.getAttribute("target") === "_blank";
      const isDownload = target.hasAttribute("download");

      if (
        href &&
        href.startsWith("/") &&
        !isTargetBlank &&
        !isDownload &&
        !href.startsWith("/#") &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !e.altKey
      ) {
        // Only trigger if navigating to a different URL
        const currentUrl = window.location.pathname + window.location.search;
        if (href !== currentUrl) {
          setVisible(true);
          setProgress(25);
        }
      }
    };

    const handleCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent<"start" | "done">;
      if (customEvent.detail === "start") {
        setVisible(true);
        setProgress(30);
      } else if (customEvent.detail === "done") {
        setProgress(100);
        setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 300);
      }
    };

    document.addEventListener("click", handleAnchorClick);
    window.addEventListener("horizon-route-progress", handleCustomEvent);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("horizon-route-progress", handleCustomEvent);
    };
  }, []);

  // Trickle progress simulation while visible
  useEffect(() => {
    if (!visible || progress >= 90) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 85) return prev;
        const diff = Math.max(1, (90 - prev) / 6);
        return Math.min(88, prev + diff);
      });
    }, 200);

    return () => clearInterval(interval);
  }, [visible, progress]);

  if (!visible && progress === 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {/* Glow Effect Bar */}
      <div
        className="h-[3px] bg-gradient-to-r from-[#9E7D63] via-[#C29B72] to-[#e9bf93] transition-all duration-300 ease-out shadow-[0_0_12px_rgba(233,191,147,0.8),0_0_4px_#9E7D63]"
        style={{
          width: `${progress}%`,
        }}
      />
      {/* Leading subtle spark point */}
      <div
        className="absolute top-0 h-[3px] w-24 bg-gradient-to-r from-transparent via-white to-white blur-[1px] opacity-75 transition-all duration-300"
        style={{
          left: `calc(${progress}% - 96px)`,
          display: progress < 10 ? "none" : "block",
        }}
      />
    </div>
  );
}
