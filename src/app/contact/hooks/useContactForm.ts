"use client";

import React, { useState, useTransition, useRef, useEffect, useCallback } from "react";
import { sendMessageAction } from "@/app/admin/(dashboard)/messages/actions";
import type { TurnstileWidgetRef } from "@/app/admin/login/components/TurnstileWidget";
import { CONTACT_TOPICS_EN, CONTACT_TOPICS_ID } from "../constants";
import type { ContactFormErrors, ContactSystemAlert, ContactTopicItem } from "../types";

export interface UseContactFormOptions {
  isId: boolean;
}

export function useContactForm({ isId }: UseContactFormOptions) {
  const topics: ContactTopicItem[] = isId ? CONTACT_TOPICS_ID : CONTACT_TOPICS_EN;

  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>(topics[0].label);
  const [company, setCompany] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [formLoadedAt, setFormLoadedAt] = useState<number>(() => Date.now());
  const turnstileRef = useRef<TurnstileWidgetRef>(null);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [lastSubmittedName, setLastSubmittedName] = useState("");
  const [errors, setErrors] = useState<ContactFormErrors>({});

  const [systemAlert, setSystemAlert] = useState<ContactSystemAlert>({
    isOpen: false,
    type: "error",
    title: "",
    message: "",
  });

  const [isPending, startTransition] = useTransition();
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    setSelectedTopic(isId ? CONTACT_TOPICS_ID[0].label : CONTACT_TOPICS_EN[0].label);
  }, [isId]);

  const isEmailValid =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
      senderEmail.trim()
    );

  const handleClearError = useCallback((field: keyof ContactFormErrors) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      if (field !== "general") {
        delete next.general;
      }
      return next;
    });
  }, []);

  const closeSystemAlert = useCallback(() => {
    setSystemAlert((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const resetForm = useCallback(() => {
    setIsSubmitted(false);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      // Double-submit protection lock
      if (isPending || isSubmittingRef.current) return;
      isSubmittingRef.current = true;

      const newErrors: ContactFormErrors = {};

      const trimmedName = name.trim();
      if (!trimmedName) {
        newErrors.name = isId ? "Nama lengkap wajib diisi." : "Please enter your name.";
      } else if (trimmedName.length < 2 || trimmedName.length > 60) {
        newErrors.name = isId
          ? "Nama pengirim harus antara 2 hingga 60 karakter."
          : "Name must be between 2 and 60 characters.";
      } else {
        const nameWordCount = trimmedName.split(/\s+/).filter(Boolean).length;
        if (nameWordCount > 6) {
          newErrors.name = isId
            ? "Nama pengirim terlalu panjang (maksimal 6 kata)."
            : "Name is too long (max 6 words).";
        }
      }

      const trimmedEmail = senderEmail.trim();
      if (!trimmedEmail) {
        newErrors.email = isId ? "Alamat email wajib diisi." : "Please enter your email.";
      } else if (!isEmailValid) {
        newErrors.email = isId
          ? "Format alamat email tidak valid (contoh: nama@domain.com)."
          : "Please enter a valid email address (e.g. name@domain.com).";
      }

      const trimmedCustomSubject = customSubject.trim();
      if (!trimmedCustomSubject) {
        newErrors.subject = isId ? "Subjek pesan wajib diisi." : "Subject is required.";
      } else if (trimmedCustomSubject.length < 3) {
        newErrors.subject = isId
          ? "Subjek terlalu singkat (minimal 3 karakter)."
          : "Subject is too short (min 3 characters).";
      } else if (trimmedCustomSubject.length > 120) {
        newErrors.subject = isId
          ? "Subjek terlalu panjang (maksimal 120 karakter)."
          : "Subject is too long (max 120 characters).";
      }

      const trimmedMessage = message.trim();
      if (!trimmedMessage) {
        newErrors.message = isId ? "Pesan wajib diisi." : "Please enter your message.";
      } else {
        const messageWordCount = trimmedMessage.split(/\s+/).filter(Boolean).length;
        if (trimmedMessage.length < 15 || messageWordCount < 3) {
          newErrors.message = isId
            ? "Pesan terlalu singkat (minimal 3 kata & 15 karakter)."
            : "Message is too short (min 3 words & 15 characters).";
        }
      }

      if (Object.keys(newErrors).length > 0) {
        isSubmittingRef.current = false;
        newErrors.general = isId
          ? "Terdapat kolom formulir yang belum sesuai. Silakan periksa kolom yang ditandai merah."
          : "Some fields require your attention. Please review the highlighted fields below.";
        setErrors(newErrors);

        const formElement = document.getElementById("contact-form-container");
        if (formElement) {
          formElement.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      setErrors({});

      const fullSubject = [
        `[${selectedTopic}]`,
        company.trim() ? `[${company.trim()}]` : "",
        trimmedCustomSubject,
      ]
        .filter(Boolean)
        .join(" ");

      startTransition(async () => {
        try {
          const res = await sendMessageAction({
            name: trimmedName,
            email: trimmedEmail,
            subject: fullSubject,
            message: trimmedMessage,
            honeypot,
            formLoadedAt,
            turnstileToken,
          });

          if (res.success) {
            setLastSubmittedName(trimmedName);
            setIsSubmitted(true);
            setName("");
            setSenderEmail("");
            setCompany("");
            setCustomSubject("");
            setMessage("");
            setHoneypot("");
            setTurnstileToken("");
            turnstileRef.current?.reset();
            setFormLoadedAt(Date.now());
            setErrors({});
          } else {
            setTurnstileToken("");
            turnstileRef.current?.reset();
            const errorText =
              res.error ||
              (isId
                ? "Gagal mengirim pesan. Silakan coba kembali."
                : "Failed to send message. Please try again.");

            // Differentiate rate-limit / spam protection vs general server error
            const isRateLimit =
              errorText.includes("Terlalu banyak permintaan") ||
              errorText.includes("baru saja mengirimkan") ||
              errorText.toLowerCase().includes("rate limit");

            setSystemAlert({
              isOpen: true,
              type: isRateLimit ? "warning" : "error",
              title: isRateLimit
                ? isId
                  ? "Batas Pengiriman Tercapai"
                  : "Submission Limit Reached"
                : isId
                ? "Gagal Mengirim Pesan"
                : "Failed to Send Message",
              message: errorText,
            });
          }
        } finally {
          isSubmittingRef.current = false;
        }
      });
    },
    [
      isPending,
      name,
      isId,
      senderEmail,
      isEmailValid,
      customSubject,
      message,
      selectedTopic,
      company,
      honeypot,
      formLoadedAt,
      turnstileToken,
    ]
  );

  const handleTurnstileTokenChange = useCallback((token: string | null) => {
    setTurnstileToken(token || "");
  }, []);

  return {
    name,
    setName,
    senderEmail,
    setSenderEmail,
    selectedTopic,
    setSelectedTopic,
    topics,
    company,
    setCompany,
    customSubject,
    setCustomSubject,
    message,
    setMessage,
    honeypot,
    setHoneypot,
    turnstileRef,
    handleTurnstileTokenChange,
    isPending,
    isSubmitted,
    setIsSubmitted,
    lastSubmittedName,
    errors,
    handleClearError,
    handleSubmit,
    systemAlert,
    closeSystemAlert,
    resetForm,
  };
}

export default useContactForm;

