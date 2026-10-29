"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { sendMessageAction } from "@/app/admin/(dashboard)/messages/actions";
import { PublicAlertModal } from "@/components/ui/PublicAlertModal";
import { useLanguage } from "@/context/LanguageContext";
import { parseSocialLinks } from "@/types/social";
import type { ContactSectionProps } from "../types";
import {
  PROJECT_TYPES_EN,
  PROJECT_TYPES_ID,
  COLLABORATION_NOTES_EN,
  COLLABORATION_NOTES_ID,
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
  discordUserId = "388961975494770689",
  availability,
  header,
}: ContactSectionProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  const defaultTag = isId ? "Saluran Komunikasi & Kolaborasi" : "Direct Channels & Collaboration";
  const defaultBadge = isId ? "Inquiry Terbuka" : "Active Inquiries";
  const defaultHeading = isId
    ? "Mari bangun sistem andal yang mendorong pertumbuhan nyata."
    : "Let's build scalable systems that drive real growth.";
  const defaultDesc = isId
    ? "Hubungi untuk konsultasi arsitektur sistem, saran teknis, pengembangan web full-stack, atau kolaborasi proyek langsung."
    : "Get in touch for systems architecture consulting, technical advisory, full-stack web engineering, or direct project collaboration.";

  const activeTag = isId ? (header?.tagId || header?.tag || defaultTag) : (header?.tag || defaultTag);
  const activeBadge = isId ? (header?.badgeId || header?.badge || defaultBadge) : (header?.badge || defaultBadge);
  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = isId ? (header?.subheadingId || header?.subheading || defaultDesc) : (header?.subheading || defaultDesc);

  const parsedSocialLinks = Array.isArray(socialLinks)
    ? socialLinks
    : parseSocialLinks(socialLinks, { githubUrl, githubUsername, linkedinUrl });
  const activeSocialLinks = parsedSocialLinks.filter((i) => i.isEnabled && i.url);

  // Form States
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [selectedType, setSelectedType] = useState<string>("Web Application");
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

  // Copy States
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);

  // Real-time Clock
  const [currentTime, setCurrentTime] = useState("");
  const [isPending, startTransition] = useTransition();
  const isSubmittingRef = useRef(false);

  const projectTypes = isId ? PROJECT_TYPES_ID : PROJECT_TYPES_EN;
  const collaborationNotes = isId ? COLLABORATION_NOTES_ID : COLLABORATION_NOTES_EN;

  useEffect(() => {
    setSelectedType(isId ? PROJECT_TYPES_ID[0] : PROJECT_TYPES_EN[0]);
  }, [isId]);

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now);
        setCurrentTime(formatted);
      } catch {
        setCurrentTime("Active");
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isEmailValid =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(senderEmail.trim());

  const handleCopyEmail = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyDiscord = () => {
    if (!discordUserId) return;
    navigator.clipboard.writeText(discordUserId);
    setCopiedDiscord(true);
    setTimeout(() => setCopiedDiscord(false), 2000);
  };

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

    // Double-submit protection: cegah spam klik ganda sebelum state selesai diproses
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

    // 3. Validate Subject (Mandatory)
    const trimmedSubject = customSubject.trim();
    if (!trimmedSubject) {
      newErrors.subject = isId ? "Subjek pesan wajib diisi." : "Subject is required.";
    } else if (trimmedSubject.length < 3) {
      newErrors.subject = isId
        ? "Subjek terlalu singkat (minimal 3 karakter)."
        : "Subject is too short (min 3 characters).";
    } else if (trimmedSubject.length > 120) {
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

    // If client validation failed, show field-level errors & auto-scroll
    if (Object.keys(newErrors).length > 0) {
      isSubmittingRef.current = false;
      newErrors.general = isId
        ? "Terdapat kolom formulir yang belum sesuai. Silakan periksa kolom yang ditandai merah."
        : "Some fields require your attention. Please review the highlighted fields below.";
      setErrors(newErrors);

      const formElement = document.getElementById("contact-public-form");
      if (formElement) {
        formElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // Clear previous errors before submission
    setErrors({});

    const fullSubject = [
      selectedType,
      customSubject.trim() ? `— ${customSubject.trim()}` : "",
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
          setCustomSubject("");
          setMessage("");
          setHoneypot("");
          setFormLoadedAt(Date.now());
          setErrors({});
        } else {
          const errorText = res.error || t.contactPage.errorGeneric;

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
    <div className="w-full max-w-6xl mx-auto font-sans relative">
      <ContactHeroHeader
        activeTag={activeTag}
        activeBadge={activeBadge}
        activeHeading={activeHeading}
        activeDesc={activeDesc}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pb-16">
        <ContactProfileCard
          profileName={profileName}
          profileTitle={profileTitle}
          avatarUrl={avatarUrl}
          email={email}
          location={location}
          discordUserId={discordUserId}
          availability={availability}
          activeSocialLinks={activeSocialLinks}
          currentTime={currentTime}
          copiedEmail={copiedEmail}
          copiedDiscord={copiedDiscord}
          onCopyEmail={handleCopyEmail}
          onCopyDiscord={handleCopyDiscord}
        />

        <ContactForm
          name={name}
          setName={setName}
          senderEmail={senderEmail}
          setSenderEmail={setSenderEmail}
          selectedType={selectedType}
          setSelectedType={setSelectedType}
          projectTypes={projectTypes}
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
