"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { CustomSelect, SelectOption } from "@/components/ui/Select";
import { AdminFormAlert, InlineAITranslateAssist } from "@/components/admin";
import { stripHtml } from "@/lib/utils";
import { ExploreCardItem } from "../types";

export interface ExploreCardFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  card?: ExploreCardItem | null;
  onSave: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
}

const AVAILABLE_ICONS = [
  "Cpu",
  "ShieldCheck",
  "Layers",
  "BriefcaseBusiness",
  "Award",
  "Users",
  "Compass",
  "Terminal",
  "Workflow",
  "Zap",
  "Sparkles",
  "Code2",
];

const GLOW_PRESETS = [
  { label: "Sky Blue", value: "rgba(14, 165, 233, 0.25)" },
  { label: "Emerald Green", value: "rgba(16, 185, 129, 0.25)" },
  { label: "Amber Orange", value: "rgba(245, 158, 11, 0.25)" },
  { label: "Cyan", value: "rgba(56, 189, 248, 0.25)" },
  { label: "Redoxblood / Burgundy", value: "rgba(128, 0, 32, 0.25)" },
  { label: "Rose Red", value: "rgba(244, 63, 94, 0.25)" },
];

export function ExploreCardFormModal({
  isOpen,
  onClose,
  card,
  onSave,
}: ExploreCardFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [titleId, setTitleId] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionId, setDescriptionId] = useState("");
  const [href, setHref] = useState("");
  const [iconName, setIconName] = useState("Cpu");
  const [badgeText, setBadgeText] = useState("");
  const [badgeTextId, setBadgeTextId] = useState("");
  const [buttonText, setButtonText] = useState("Explore");
  const [buttonTextId, setButtonTextId] = useState("Jelajahi");
  const [glowColor, setGlowColor] = useState("rgba(14, 165, 233, 0.25)");
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (card) {
      setTitle(card.title || "");
      setTitleId(card.titleId || "");
      setDescription(card.description || "");
      setDescriptionId(card.descriptionId || "");
      setHref(card.href || "");
      setIconName(card.iconName || "Cpu");
      setBadgeText(card.badgeText || "");
      setBadgeTextId(card.badgeTextId || "");
      setButtonText(card.buttonText || "Explore");
      setButtonTextId(card.buttonTextId || "Jelajahi");
      setGlowColor(card.glowColor || "rgba(14, 165, 233, 0.25)");
      setOrder(card.order || 0);
      setIsActive(card.isActive ?? true);
    } else {
      setTitle("");
      setTitleId("");
      setDescription("");
      setDescriptionId("");
      setHref("");
      setIconName("Cpu");
      setBadgeText("");
      setBadgeTextId("");
      setButtonText("Explore");
      setButtonTextId("Jelajahi");
      setGlowColor("rgba(14, 165, 233, 0.25)");
      setOrder(0);
      setIsActive(true);
    }
    setErrorMessage(null);
  }, [card, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedHref = href.trim();

    if (!trimmedTitle || !stripHtml(trimmedDesc).trim() || !trimmedHref) {
      setErrorMessage("Judul utama (EN), deskripsi utama (EN), dan target rute wajib diisi.");
      return;
    }

    const formData = new FormData();
    if (card?.id) formData.set("id", String(card.id));
    formData.set("title", trimmedTitle);
    formData.set("titleId", titleId.trim());
    formData.set("description", trimmedDesc);
    formData.set("descriptionId", stripHtml(descriptionId).trim() ? descriptionId.trim() : "");
    formData.set("href", trimmedHref);
    formData.set("iconName", iconName);
    formData.set("badgeText", badgeText.trim());
    formData.set("badgeTextId", badgeTextId.trim());
    formData.set("buttonText", buttonText.trim());
    formData.set("buttonTextId", buttonTextId.trim());
    formData.set("glowColor", glowColor);
    formData.set("order", String(order));
    formData.set("isActive", isActive ? "true" : "false");

    setIsSubmitting(true);
    try {
      const res = await onSave(formData);
      if (res.success) {
        onClose();
      } else {
        setErrorMessage(res.error || "Gagal menyimpan perubahan.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Terjadi kesalahan sistem.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={card ? "Edit Kartu Eksplorasi" : "Tambah Kartu Eksplorasi Baru"}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 pt-2">
        {errorMessage && (
          <AdminFormAlert
            errors={errorMessage}
            title="Validasi Formulir"
            compact
            onDismiss={() => setErrorMessage(null)}
          />
        )}

        {/* Bilingual Titles */}
        <div className="p-4 rounded-2xl bg-zinc-50/60 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="explore-title-en"
                className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5"
              >
                <span>Judul Kartu (English / Default)</span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
              <InlineAITranslateAssist
                value={title}
                onApply={(translated) => setTitleId(translated)}
                fieldType="explore_title"
                showPolishEyd={false}
              />
            </div>
            <Input
              id="explore-title-en"
              placeholder="e.g. About & Ethos"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="explore-title-id"
                className="text-xs font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5"
              >
                <span>Judul Kartu (Bahasa Indonesia)</span>
              </label>
              <InlineAITranslateAssist
                value={titleId}
                onApply={(translated) => setTitle(translated)}
                fieldType="explore_title"
                showPolishEyd={true}
              />
            </div>
            <Input
              id="explore-title-id"
              placeholder="e.g. Etos Arsitektur & Profil"
              value={titleId}
              onChange={(e) => setTitleId(e.target.value)}
            />
          </div>
        </div>

        {/* Route URL, Icon & Order */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="flex flex-col gap-1.5">
            <Input
              id="explore-href-input"
              label="Target Rute (URL)"
              placeholder="e.g. /about, /process"
              value={href}
              onChange={(e) => setHref(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="explore-icon-select"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Ikon Kartu
            </label>
            <CustomSelect
              value={iconName}
              onChange={setIconName}
              options={AVAILABLE_ICONS.map((ic) => ({ value: ic, label: ic }))}
              size="md"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Input
              id="explore-order-input"
              type="number"
              label="Nomor Urutan"
              value={String(order)}
              onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
              min={0}
            />
          </div>
        </div>

        {/* Bilingual Descriptions */}
        <div className="p-4 rounded-2xl bg-zinc-50/60 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="explore-desc-en"
                className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5"
              >
                <span>Deskripsi Singkat (English / Default)</span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
              <InlineAITranslateAssist
                value={description}
                onApply={(translated) => setDescriptionId(translated)}
                fieldType="explore_description"
                showPolishEyd={false}
              />
            </div>
            <RichTextEditor
              placeholder="Describe what this module offers..."
              value={description}
              onChange={setDescription}
              minHeight={96}
              maxHeight={260}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="explore-desc-id"
                className="text-xs font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5"
              >
                <span>Deskripsi Singkat (Bahasa Indonesia)</span>
              </label>
              <InlineAITranslateAssist
                value={descriptionId}
                onApply={(translated) => setDescription(translated)}
                fieldType="explore_description"
                showPolishEyd={true}
              />
            </div>
            <RichTextEditor
              placeholder="Jelaskan tujuan dan isi modul dalam bahasa Indonesia..."
              value={descriptionId}
              onChange={setDescriptionId}
              minHeight={96}
              maxHeight={260}
            />
          </div>
        </div>

        {/* Badge & Button Text Bilingual */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-3 p-3.5 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Teks Badge Kategori
              </span>
              <InlineAITranslateAssist
                value={badgeText}
                onApply={(translated) => setBadgeTextId(translated)}
                fieldType="badge"
                showPolishEyd={false}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Badge (EN)"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
              />
              <Input
                placeholder="Badge (ID)"
                value={badgeTextId}
                onChange={(e) => setBadgeTextId(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 p-3.5 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Teks Tombol Aksi
              </span>
              <InlineAITranslateAssist
                value={buttonText}
                onApply={(translated) => setButtonTextId(translated)}
                fieldType="button"
                showPolishEyd={false}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Action (EN)"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
              />
              <Input
                placeholder="Action (ID)"
                value={buttonTextId}
                onChange={(e) => setButtonTextId(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Glow Preset & Active Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="explore-glow-select"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Warna Efek Glow 3D
            </label>
            <CustomSelect
              value={glowColor}
              onChange={setGlowColor}
              options={GLOW_PRESETS.map((p) => ({
                value: p.value,
                label: p.label,
                icon: (
                  <span
                    className="w-3 h-3 rounded-full border border-black/10 shrink-0 inline-block mr-1"
                    style={{ backgroundColor: p.value.replace("0.25", "1") }}
                  />
                ),
              }))}
              size="md"
            />
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Tampilkan di Homepage
            </span>
            <div className="flex items-center gap-2.5">
              <Switch
                id="explore-active-switch"
                checked={isActive}
                onChange={setIsActive}
                color="primary"
              />
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                {isActive ? "Aktif (Tampil di Beranda)" : "Draft (Disembunyikan)"}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
            className="cursor-pointer min-h-[44px]"
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            className="cursor-pointer min-h-[44px]"
          >
            {card ? "Simpan Perubahan" : "Tambahkan Kartu"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
