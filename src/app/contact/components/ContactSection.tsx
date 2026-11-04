"use client";

import React, { useState, useTransition, useEffect, useRef } from "react";
import { sendMessageAction } from "@/app/admin/(dashboard)/messages/actions";
import { PublicAlertModal } from "@/components/ui/PublicAlertModal";
import { useLanguage } from "@/context/LanguageContext";
import { parseSocialLinks } from "@/types/social";
import type { ContactSectionProps } from "../types";
import {
  CONTACT_TOPICS_EN,
  CONTACT_TOPICS_ID,
  COLLABORATION_FAQ_EN,
  COLLABORATION_FAQ_ID,
} from "../constants";
import { ContactHeroHeader } from "./ContactHeroHeader";
import { ContactProfileCard } from "./ContactProfileCard";
import { ContactForm, type ContactFormErrors } from "./ContactForm";
import { ContactCollaborationSteps } from "./ContactCollaborationSteps";

export function ContactSection({
  name: profileName = "Devan Ramiro Putra, Tjen",
  title: profileTitle = "Full-Stack Web Developer & Systems Architect",
  avatarUrl = "/uploads/avatars/avatars-1790406516824-ut8t5s.png",
  email = "contact@portfolio.com",
  location = "Indonesia",
  githubUrl,
  githubUsername = "DevanR7",
  linkedinUrl,
  socialLinks,
  phone,
  discordUserId,
  availability,
  pgpKey,
  appSla,
  bio,
  heroDesc,
  header,
}: ContactSectionProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  const defaultHeading = isId ? "Hubungi & Kolaborasi" : "Contact & Collaboration";
  const defaultDesc = isId
    ? "Saya terbuka untuk berdiskusi bersama perekrut eksekutif, rekayasawan senior, dan pendiri teknologi mengenai posisi kepemimpinan teknis (Staff/Principal Engineer), konsultasi arsitektur sistem skala besar, ulasan kode independen, maupun peran penasihat strategis (Technical Advisor). Silakan hubungi melalui saluran prioritas di bawah ini atau kirimkan pesan langsung untuk menjadwalkan penelaahan teknis."
    : "Open for discussions with executive recruiters, engineering leads, and technical founders regarding principal engineering roles, high-scale distributed systems advisory, code audits, or strategic technology consultation. Reach out directly below.";

  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = isId ? (header?.subheadingId || header?.subheading || defaultDesc) : (header?.subheading || defaultDesc);

  const parsedSocialLinks = Array.isArray(socialLinks)
    ? socialLinks
    : parseSocialLinks(socialLinks, { githubUrl, githubUsername, linkedinUrl });
  const activeSocialLinks = parsedSocialLinks.filter((i) => i.isEnabled && i.url);

  // Form States
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const topics = isId ? CONTACT_TOPICS_ID : CONTACT_TOPICS_EN;
  const [selectedTopic, setSelectedTopic] = useState<string>(topics[0].label);
  const [company, setCompany] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [formLoadedAt, setFormLoadedAt] = useState<number>(() => Date.now());
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [lastSubmittedName, setLastSubmittedName] = useState("");

  // Field-level Validation Errors
  const [errors, setErrors] = useState<ContactFormErrors>({});

  // System Modal Alert State (for rate limit, server connection, or fatal issues)
  const [systemAlert, setSystemAlert] = useState<{
    isOpen: boolean;
    type: "error" | "warning" | "info";
    title: string;
    message: React.ReactNode;
  }>({
    isOpen: false,
    type: "error",
    title: "",
    message: "",
  });

  const [isPending, startTransition] = useTransition();
  const isSubmittingRef = useRef(false);

  const faqItems = isId ? COLLABORATION_FAQ_ID : COLLABORATION_FAQ_EN;

  useEffect(() => {
    setSelectedTopic(isId ? CONTACT_TOPICS_ID[0].label : CONTACT_TOPICS_EN[0].label);
  }, [isId]);

  const isEmailValid =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(senderEmail.trim());

  const handleClearError = (field: keyof ContactFormErrors) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      if (field !== "general") {
        delete next.general;
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Double-submit protection
    if (isPending || isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    const newErrors: ContactFormErrors = {};

    // 1. Validate Name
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

    // 2. Validate Email
    const trimmedEmail = senderEmail.trim();
    if (!trimmedEmail) {
      newErrors.email = isId ? "Alamat email wajib diisi." : "Please enter your email.";
    } else if (!isEmailValid) {
      newErrors.email = isId
        ? "Format alamat email tidak valid (contoh: nama@domain.com)."
        : "Please enter a valid email address (e.g. name@domain.com).";
    }

    // 3. Validate Subject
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

    // 4. Validate Message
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

    // If client validation failed, show field-level errors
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

    // Clear previous errors before submission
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
          setFormLoadedAt(Date.now());
          setErrors({});
        } else {
          const errorText = res.error || (isId ? "Gagal mengirim pesan. Silakan coba kembali." : "Failed to send message. Please try again.");

          // Differentiate rate-limit / spam protection vs general server error
          const isRateLimit =
            errorText.includes("Terlalu banyak permintaan") ||
            errorText.includes("baru saja mengirimkan") ||
            errorText.toLowerCase().includes("rate limit");

          setSystemAlert({
            isOpen: true,
            type: isRateLimit ? "warning" : "error",
            title: isRateLimit
              ? (isId ? "Batas Pengiriman Tercapai" : "Submission Limit Reached")
              : (isId ? "Gagal Mengirim Pesan" : "Failed to Send Message"),
            message: errorText,
          });
        }
      } finally {
        isSubmittingRef.current = false;
      }
    });
  };

  return (
    <div className="w-full flex flex-col">
      <ContactHeroHeader
        activeHeading={activeHeading}
        activeDesc={activeDesc}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start w-full">
        <ContactProfileCard
          email={email}
          githubUrl={githubUrl}
          githubUsername={githubUsername}
          linkedinUrl={linkedinUrl}
          activeSocialLinks={activeSocialLinks}
          isId={isId}
        />

        <ContactForm
          name={name}
          setName={setName}
          senderEmail={senderEmail}
          setSenderEmail={setSenderEmail}
          selectedTopic={selectedTopic}
          setSelectedTopic={setSelectedTopic}
          topics={topics}
          company={company}
          setCompany={setCompany}
          customSubject={customSubject}
          setCustomSubject={setCustomSubject}
          message={message}
          setMessage={setMessage}
          honeypot={honeypot}
          setHoneypot={setHoneypot}
          isPending={isPending}
          isSubmitted={isSubmitted}
          setIsSubmitted={setIsSubmitted}
          lastSubmittedName={lastSubmittedName}
          onSubmit={handleSubmit}
          isId={isId}
          errors={errors}
          onClearError={handleClearError}
        />
      </div>

      <ContactCollaborationSteps faqItems={faqItems} isId={isId} />

      {/* Prominent Modal Dialog for System / Rate-Limit / Connection Errors */}
      <PublicAlertModal
        isOpen={systemAlert.isOpen}
        onClose={() => setSystemAlert((prev) => ({ ...prev, isOpen: false }))}
        type={systemAlert.type}
        title={systemAlert.title}
        message={systemAlert.message}
        actionText={isId ? "Saya Mengerti" : "Got It"}
      />
    </div>
  );
}

export default ContactSection;
