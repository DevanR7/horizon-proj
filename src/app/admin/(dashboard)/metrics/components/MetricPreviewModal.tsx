"use client";

import React, { useState, useEffect } from "react";
import { Edit2, Globe, ArrowUpRight, Sparkles, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Modal, Button } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { MetricItem } from "./MetricsStatsCards";

interface MetricPreviewModalProps {
  metric: MetricItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (m: MetricItem) => void;
}

export function MetricPreviewModal({
  metric,
  isOpen,
  onClose,
  onEdit,
}: MetricPreviewModalProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.metrics;
  const [animatedValue, setAnimatedValue] = useState(0);

  // Animated counter effect when modal opens
  useEffect(() => {
    if (!isOpen || !metric) return;

    setAnimatedValue(0);
    const target = metric.value;
    const duration = 1200; // ms
    const startTime = performance.now();
    let frameId: number;

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setAnimatedValue(ease * target);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setAnimatedValue(target);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [isOpen, metric]);

  const handleReplay = () => {
    if (!metric) return;
    setAnimatedValue(0);
    const target = metric.value;
    const duration = 1200;
    const startTime = performance.now();
    let frameId: number;

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setAnimatedValue(ease * target);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setAnimatedValue(target);
      }
    };

    frameId = requestAnimationFrame(animate);
  };

  if (!metric) return null;

  const formattedAnimated =
    metric.decimals && metric.decimals > 0
      ? animatedValue.toFixed(metric.decimals)
      : Math.round(animatedValue).toString();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={language === "en" ? "Metric Animation Preview" : "Pratinjau Animasi Metrik"}
      description={
        language === "en"
          ? "Interactive counter simulation matching public homepage presentation."
          : "Simulasi perhitungan counter interaktif sesuai presentasi beranda publik."
      }
      maxWidth="md"
    >
      <div className="space-y-5 text-xs font-sans">
        {/* Animated Counter Box */}
        <div className="p-8 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute top-3 right-3">
            <button
              type="button"
              onClick={handleReplay}
              className="p-1.5 rounded-lg bg-white dark:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
              title={language === "en" ? "Replay Counter Animation" : "Putar Ulang Animasi Counter"}
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="font-geist text-5xl sm:text-6xl font-black text-zinc-900 dark:text-white tracking-tight flex items-baseline">
            {metric.prefix && (
              <span className="text-zinc-400 dark:text-zinc-500 mr-1 text-3xl font-normal">
                {metric.prefix}
              </span>
            )}
            <span className="tabular-nums font-geist">{formattedAnimated}</span>
            {metric.suffix && (
              <span className="text-purple-600 dark:text-purple-400 ml-1 text-4xl">
                {metric.suffix}
              </span>
            )}
          </div>

          <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mt-3">
            {metric.label}
          </span>
          <span className="mt-1 text-[11px] font-sans text-zinc-400">
            {sDict.previewOrderBadge.replace("{order}", metric.order.toString())} &bull;{" "}
            {metric.decimals > 0
              ? `${metric.decimals} ${sDict.decimalsUnit}`
              : sDict.integerLabel}
          </span>
        </div>

        {/* Specs Table */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] text-[11px] font-sans">
          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">
              {language === "en" ? "Target Value:" : "Nilai Asli (Target):"}
            </span>
            <span className="font-bold text-zinc-800 dark:text-zinc-200">{metric.value}</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">
              {language === "en" ? "Affixes:" : "Afiks:"}
            </span>
            <span className="font-bold text-zinc-800 dark:text-zinc-200">
              {sDict.fieldPrefix}: &ldquo;{metric.prefix || ""}&rdquo; | {sDict.fieldSuffix}: &ldquo;{metric.suffix || ""}&rdquo;
            </span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">
              {language === "en" ? "Placement:" : "Penempatan:"}
            </span>
            <span className="font-bold text-purple-600 dark:text-purple-400">
              Homepage Hero &amp; About Strip
            </span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">
              {language === "en" ? "Animation Curve:" : "Kurva Animasi:"}
            </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              Ease-Out Expo (1800ms)
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-[#27272a] flex items-center justify-between">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-sans font-medium text-xs hover:underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{sDict.viewHome}</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              {sDict.btnCancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(metric);
              }}
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              {sDict.btnEdit}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
