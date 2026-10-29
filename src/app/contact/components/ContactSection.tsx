"use client";

import { useState, useTransition, useEffect } from "react";
import { sendMessageAction } from "@/app/admin/(dashboard)/messages/actions";
import { toast } from "@/components/ui/Toast";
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
import { ContactForm } from "./ContactForm";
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

  // Copy States
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);

  // Real-time Clock
  const [currentTime, setCurrentTime] = useState("");
  const [isPending, startTransition] = useTransition();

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
    toast.success(isId ? "Alamat email berhasil disalin" : "Email copied to clipboard");
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyDiscord = () => {
    if (!discordUserId) return;
    navigator.clipboard.writeText(discordUserId);
    setCopiedDiscord(true);
    toast.success(isId ? "Discord ID disalin" : "Discord ID copied");
    setTimeout(() => setCopiedDiscord(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      toast.error(t.contactPage.errorRequired);
      return;
    }

    const nameWordCount = name.trim().split(/\s+/).filter(Boolean).length;
    if (nameWordCount > 6) {
      toast.error(isId ? "Nama pengirim terlalu panjang (maksimal 6 kata)." : "Name is too long (max 6 words).");
      return;
    }

    if (!isEmailValid) {
      toast.error(t.contactPage.errorEmail);
      return;
    }

    const messageWordCount = message.trim().split(/\s+/).filter(Boolean).length;
    if (message.trim().length < 15 || messageWordCount < 3) {
      toast.error(
        isId
          ? "Pesan terlalu singkat (minimal 3 kata & 15 karakter)."
          : "Message is too short (min 3 words & 15 characters)."
      );
      return;
    }

    const fullSubject = [
      selectedType,
      customSubject.trim() ? `— ${customSubject.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    startTransition(async () => {
      const res = await sendMessageAction({
        name,
        email: senderEmail,
        subject: fullSubject,
        message,
        honeypot,
        formLoadedAt,
      });

      if (res.success) {
        toast.success(t.contactPage.successDesc, {
          title: t.contactPage.successTitle,
          duration: 4500,
        });
        setLastSubmittedName(name);
        setIsSubmitted(true);
        setName("");
        setSenderEmail("");
        setCustomSubject("");
        setMessage("");
        setHoneypot("");
        setFormLoadedAt(Date.now());
      } else {
        toast.error(res.error || t.contactPage.errorGeneric, {
          title: isId ? "Gagal mengirim" : "Failed to send",
        });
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
        />
      </div>
    </div>
  );
}
