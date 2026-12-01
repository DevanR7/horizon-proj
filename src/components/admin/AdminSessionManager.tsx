"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  Clock,
  ShieldAlert,
  RotateCw,
  LogOut,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Button, toast } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import {
  checkSessionStatusAction,
  refreshAdminSessionAction,
} from "@/app/admin/actions/sessionActions";

// Ambang batas munculnya peringatan sesi (5 menit = 300 detik)
const WARNING_THRESHOLD_SECONDS = 300;
// Interval sinkronisasi dengan server (setiap 60 detik)
const SERVER_SYNC_INTERVAL_MS = 60 * 1000;

export function AdminSessionManager() {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [mounted, setMounted] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const expiresAtRef = React.useRef<number | null>(null);
  const lastSyncRef = React.useRef<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Sinkronisasi status sesi dengan server (dengan cooldown agar fokus tab tidak membanjiri DB)
  const syncWithServer = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastSyncRef.current < 15_000) {
      return;
    }
    lastSyncRef.current = now;

    try {
      const res = await checkSessionStatusAction();
      if (!res.authenticated || res.remainingSeconds <= 0) {
        if (expiresAtRef.current !== null) {
          setIsExpired(true);
          setShowWarningModal(true);
        }
        return;
      }

      expiresAtRef.current = res.expiresAt;
      setExpiresAt(res.expiresAt);
      setRemainingSeconds(res.remainingSeconds);

      // Jika sisa waktu sudah di bawah ambang batas (5 menit)
      if (res.remainingSeconds <= WARNING_THRESHOLD_SECONDS) {
        setShowWarningModal(true);
      } else {
        setShowWarningModal(false);
        setIsExpired(false);
      }
    } catch (err) {
      console.warn("[AdminSessionManager] Gagal memeriksa status sesi:", err);
    }
  }, []);

  // Mount effect & event listener saat pengguna kembali ke tab
  useEffect(() => {
    setMounted(true);
    syncWithServer(true);

    // Sinkronisasi ulang saat tab kembali aktif
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncWithServer(false);
      }
    };

    window.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleVisibilityChange);

    const interval = setInterval(() => syncWithServer(true), SERVER_SYNC_INTERVAL_MS);

    return () => {
      window.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleVisibilityChange);
      clearInterval(interval);
    };
  }, [syncWithServer]);

  // Hitung mundur lokal setiap 1 detik
  useEffect(() => {
    if (!expiresAt) return;

    const tick = () => {
      const now = Date.now();
      const secondsLeft = Math.max(0, Math.floor((expiresAt - now) / 1000));
      setRemainingSeconds(secondsLeft);

      if (secondsLeft <= 0) {
        setIsExpired(true);
        setShowWarningModal(true);
      } else if (secondsLeft <= WARNING_THRESHOLD_SECONDS) {
        setShowWarningModal(true);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  // Handler perpanjang sesi
  const handleExtendSession = () => {
    startTransition(async () => {
      try {
        const res = await refreshAdminSessionAction();
        if (res.success && res.expiresAt) {
          setExpiresAt(res.expiresAt);
          const newSeconds = Math.max(0, Math.floor((res.expiresAt - Date.now()) / 1000));
          setRemainingSeconds(newSeconds);
          setShowWarningModal(false);
          setIsExpired(false);
          toast.success(
            isEn
              ? "Administrator session extended successfully!"
              : "Sesi administrator berhasil diperpanjang!"
          );
        } else if (res.transientError) {
          toast.error(
            isEn
              ? "Database connection is busy. Please try extending again in a moment."
              : "Koneksi database sedang sibuk. Silakan coba perpanjang sesi beberapa saat lagi."
          );
        } else {
          // Gagal perpanjang karena sesi telah dicabut atau kedaluwarsa
          setIsExpired(true);
        }
      } catch (err) {
        console.error("Gagal memperpanjang sesi:", err);
        toast.error(
          isEn
            ? "Failed to extend session. Please login again."
            : "Gagal memperpanjang sesi. Silakan login kembali."
        );
      }
    });
  };

  // Handler logout (POST-only anti-CSRF)
  const handleLogout = async () => {
    try {
      await fetch("/admin/logout", { method: "POST" });
    } catch {
      // Lanjutkan pengalihan meskipun jaringan terputus
    } finally {
      window.location.href = "/admin/login?session_expired=1";
    }
  };

  // Format detik ke MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (!mounted || !showWarningModal || typeof document === "undefined") {
    return null;
  }

  const modalNode = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 select-none"
      role="alertdialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-2xl p-6 sm:p-7 flex flex-col items-center text-center animate-in zoom-in-95 duration-200 overflow-hidden relative">
        {/* Decorative Top Accent Bar */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 ${
            isExpired
              ? "bg-rose-500"
              : "bg-gradient-to-r from-amber-500 via-[#800020] to-[#ffb2b6]"
          }`}
        />

        {/* Status Icon */}
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 border shadow-inner ${
            isExpired
              ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
              : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
          }`}
        >
          {isExpired ? (
            <ShieldAlert className="w-7 h-7" />
          ) : (
            <Clock className="w-7 h-7 animate-pulse" />
          )}
        </div>

        {/* Modal Title */}
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
          {isExpired
            ? isEn
              ? "Session Expired"
              : "Sesi Administrator Telah Kedaluwarsa"
            : isEn
            ? "Session Expiring Soon"
            : "Sesi Administrator Segera Berakhir"}
        </h3>

        {/* Remaining Time Badge (when warning) */}
        {!isExpired && remainingSeconds !== null && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono text-sm font-bold mt-2.5 mb-1">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>{formatTime(remainingSeconds)}</span>
          </div>
        )}

        {/* Description */}
        <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-2 leading-relaxed">
          {isExpired
            ? isEn
              ? "Your administrator session has ended for security reasons. Please re-authenticate to continue working."
              : "Sesi Anda telah berakhir demi keamanan data. Silakan masuk kembali untuk melanjutkan pekerjaan Anda."
            : isEn
            ? "To protect your account, your session will automatically end soon. Extend your session now to avoid losing any unsaved work."
            : "Demi alasan keamanan, sesi aktif Anda akan segera ditutup. Perpanjang sesi sekarang agar pekerjaan atau perubahan data yang belum tersimpan tidak hilang."}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full mt-6">
          {isExpired ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleLogout}
              className="w-full justify-center bg-[#800020] hover:bg-[#660019] text-white"
            >
              {isEn ? "Login Again" : "Login Kembali"}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleLogout}
                leftIcon={<LogOut className="w-4 h-4 text-zinc-500" />}
                className="flex-1 justify-center"
              >
                {isEn ? "Logout" : "Keluar"}
              </Button>

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleExtendSession}
                isLoading={isPending}
                leftIcon={<RotateCw className={`w-4 h-4 ${isPending ? "animate-spin" : ""}`} />}
                className="flex-1 justify-center bg-[#800020] hover:bg-[#660019] text-white font-semibold"
              >
                {isEn ? "Extend Session" : "Perpanjang Sesi"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}
