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
import { FaqItemDTO } from "../types";

export interface FaqFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  faq?: FaqItemDTO | null;
  defaultCategory?: string;
  existingCategories?: string[];
  onSave: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
}

const DEFAULT_CATEGORIES = [
  "General",
  "Collaboration",
  "Policy",
  "Services",
  "Workflow",
  "Billing",
  "Architecture",
];

export function FaqFormModal({
  isOpen,
  onClose,
  faq,
  defaultCategory,
  existingCategories = [],
  onSave,
}: FaqFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [question, setQuestion] = useState("");
  const [questionId, setQuestionId] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerId, setAnswerId] = useState("");
  const [category, setCategory] = useState("General");
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState("");
  const [order, setOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);

  // Compute merged unique categories
  const categoryOptions = useMemo(() => {
    const set = new Set<string>([...DEFAULT_CATEGORIES, ...existingCategories]);
    return Array.from(set).filter(Boolean);
  }, [existingCategories]);

  const catSelectOptions: SelectOption[] = useMemo(() => {
    const list: SelectOption[] = categoryOptions.map((cat) => ({
      value: cat,
      label: cat === "Policy" ? "Policy (Panduan & SLA)" : cat,
    }));
    list.push({
      value: "__CUSTOM__",
      label: "+ Kategori Baru...",
    });
    return list;
  }, [categoryOptions]);

  useEffect(() => {
    if (faq) {
      setQuestion(faq.question || "");
      setQuestionId(faq.questionId || "");
      setAnswer(faq.answer || "");
      setAnswerId(faq.answerId || "");
      const currentCat = faq.category || "General";
      if (categoryOptions.includes(currentCat)) {
        setCategory(currentCat);
        setIsCustomCategory(false);
        setCustomCategory("");
      } else {
        setCategory("__CUSTOM__");
        setIsCustomCategory(true);
        setCustomCategory(currentCat);
      }
      setOrder(faq.order || 0);
      setIsPublished(faq.isPublished ?? true);
    } else {
      setQuestion("");
      setQuestionId("");
      setAnswer("");
      setAnswerId("");
      const initialCat = defaultCategory && categoryOptions.includes(defaultCategory)
        ? defaultCategory
        : defaultCategory || "General";
      setCategory(initialCat);
      setIsCustomCategory(false);
      setCustomCategory("");
      setOrder(0);
      setIsPublished(true);
    }
    setErrorMessage(null);
  }, [faq, isOpen, categoryOptions, defaultCategory]);

  const isPolicyItem =
    (category || "").toLowerCase() === "policy" ||
    (faq?.category || "").toLowerCase() === "policy" ||
    (isCustomCategory && customCategory.toLowerCase() === "policy");

  const handleCategoryChange = (val: string) => {
    if (val === "__CUSTOM__") {
      setIsCustomCategory(true);
      setCategory("__CUSTOM__");
    } else {
      setIsCustomCategory(false);
      setCategory(val);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedQuestion = question.trim();
    const trimmedAnswer = answer.trim();

    if (!trimmedQuestion || !stripHtml(trimmedAnswer).trim()) {
      setErrorMessage("Pertanyaan utama (English/Default) dan Jawaban utama wajib diisi.");
      return;
    }

    const resolvedCategory = isCustomCategory
      ? customCategory.trim() || "General"
      : category;

    const formData = new FormData();
    if (faq?.id) formData.set("id", String(faq.id));
    formData.set("question", trimmedQuestion);
    formData.set("questionId", questionId.trim());
    formData.set("answer", trimmedAnswer);
    formData.set("answerId", stripHtml(answerId).trim() ? answerId.trim() : "");
    formData.set("category", resolvedCategory);
    formData.set("order", String(order));
    formData.set("isPublished", isPublished ? "true" : "false");

    setIsSubmitting(true);
    try {
      const res = await onSave(formData);
      if (res.success) {
        onClose();
      } else {
        setErrorMessage(res.error || "Gagal menyimpan FAQ.");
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
      title={
        isPolicyItem
          ? faq
            ? "Edit Kartu Panduan & SLA"
            : "Tambah Kartu Panduan & SLA"
          : faq
          ? "Edit Pertanyaan FAQ"
          : "Tambah Pertanyaan FAQ Baru"
      }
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

        {/* Category & Order & Publish */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="faq-category-select"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Kategori Topik
            </label>
            <CustomSelect
              value={isCustomCategory ? "__CUSTOM__" : category}
              onChange={handleCategoryChange}
              options={catSelectOptions}
              size="md"
            />

            {isCustomCategory && (
              <div className="mt-1">
                <Input
                  placeholder="Ketik kategori baru..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  autoFocus
                />
              </div>
            )}
          </div>

          <div>
            <Input
              id="faq-order-input"
              type="number"
              label="Nomor Urutan"
              value={String(order)}
              onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
              min={0}
            />
          </div>

          <div className="flex flex-col gap-2 pt-0.5">
            <label
              htmlFor="faq-publish-switch"
              className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Publikasikan di Web
            </label>
            <div className="flex items-center gap-2.5">
              <Switch
                id="faq-publish-switch"
                checked={isPublished}
                onChange={setIsPublished}
                color="primary"
              />
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                {isPublished ? "Aktif (Live)" : "Draft"}
              </span>
            </div>
          </div>
        </div>

        {/* Questions / Titles Bilingual */}
        <div className="flex flex-col gap-4 p-4 rounded-2xl bg-zinc-50/60 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="faq-question-en"
                className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5"
              >
                <span>
                  {isPolicyItem
                    ? "Judul Panduan (English / Default)"
                    : "Pertanyaan (English / Default)"}
                </span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
              <InlineAITranslateAssist
                value={question}
                onApply={(translated) => setQuestionId(translated)}
                fieldType="faq_question"
                showPolishEyd={false}
              />
            </div>
            <Input
              id="faq-question-en"
              placeholder={
                isPolicyItem
                  ? "e.g. Communication SLA"
                  : "e.g. What engagement models or roles are available for collaboration?"
              }
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="faq-question-id"
                className="text-xs font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5"
              >
                <span>
                  {isPolicyItem
                    ? "Judul Panduan (Bahasa Indonesia)"
                    : "Pertanyaan (Bahasa Indonesia)"}
                </span>
              </label>
              <InlineAITranslateAssist
                value={questionId}
                onApply={(translated) => setQuestion(translated)}
                fieldType="faq_question"
                showPolishEyd={true}
              />
            </div>
            <Input
              id="faq-question-id"
              placeholder={
                isPolicyItem
                  ? "e.g. SLA Respons Komunikasi"
                  : "e.g. Model kerja sama atau peran apa yang terbuka untuk kolaborasi?"
              }
              value={questionId}
              onChange={(e) => setQuestionId(e.target.value)}
            />
          </div>
        </div>

        {/* Answers / Descriptions Bilingual */}
        <div className="flex flex-col gap-4 p-4 rounded-2xl bg-zinc-50/60 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="faq-answer-en"
                className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5"
              >
                <span>
                  {isPolicyItem
                    ? "Deskripsi Panduan (English / Default)"
                    : "Jawaban Lengkap (English / Default)"}
                </span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
              <InlineAITranslateAssist
                value={answer}
                onApply={(translated) => setAnswerId(translated)}
                fieldType="faq_answer"
                showPolishEyd={false}
              />
            </div>
            <RichTextEditor
              placeholder={
                isPolicyItem
                  ? "e.g. All incoming inquiries are reviewed every business day..."
                  : "Describe the answer comprehensively..."
              }
              value={answer}
              onChange={setAnswer}
              minHeight={110}
              maxHeight={300}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="faq-answer-id"
                className="text-xs font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5"
              >
                <span>
                  {isPolicyItem
                    ? "Deskripsi Panduan (Bahasa Indonesia)"
                    : "Jawaban Lengkap (Bahasa Indonesia)"}
                </span>
              </label>
              <InlineAITranslateAssist
                value={answerId}
                onApply={(translated) => setAnswer(translated)}
                fieldType="faq_answer"
                showPolishEyd={true}
              />
            </div>
            <RichTextEditor
              placeholder={
                isPolicyItem
                  ? "e.g. Seluruh pesan masuk disortir dan ditinjau setiap hari kerja..."
                  : "Jelaskan jawaban secara terstruktur dan komprehensif..."
              }
              value={answerId}
              onChange={setAnswerId}
              minHeight={110}
              maxHeight={300}
            />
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
            {isPolicyItem
              ? faq
                ? "Simpan Perubahan"
                : "Tambahkan Panduan"
              : faq
              ? "Simpan Perubahan"
              : "Tambahkan FAQ"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
