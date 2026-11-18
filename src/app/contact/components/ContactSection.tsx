"use client";

import React, { useMemo } from "react";
import { PublicAlertModal } from "@/components/ui/PublicAlertModal";
import { useLanguage } from "@/context/LanguageContext";
import { parseSocialLinks } from "@/types/social";
import type { ContactSectionProps } from "../types";
import {
  COLLABORATION_POLICY_EN,
  COLLABORATION_POLICY_ID,
  CONTACT_ACCORDION_FAQ_EN,
  CONTACT_ACCORDION_FAQ_ID,
} from "../constants";
import { useContactForm } from "../hooks";
import { ContactHeroHeader } from "./ContactHeroHeader";
import { ContactProfileCard } from "./ContactProfileCard";
import { ContactForm } from "./ContactForm";
import { ContactCollaborationSteps } from "./ContactCollaborationSteps";
import { ContactFaqAccordion } from "./ContactFaqAccordion";

export function ContactSection({
  email = "devtjen@gmail.com",
  githubUrl,
  githubUsername = "DevanR7",
  linkedinUrl,
  socialLinks,
  phone,
  discordUserId,
  matrixHandle,
  appEnvironment,
  appNode,
  availability,
  appSla,
  location,
  header,
  dbFaqs = [],
}: ContactSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const defaultHeading = isId
    ? "Mari bangun sistem andal yang mendorong pertumbuhan nyata."
    : "Let's build reliable systems that drive tangible growth.";
  const defaultDesc = isId
    ? "Terbuka untuk diskusi peluang karier, perancangan arsitektur sistem, pengembangan aplikasi web, atau konsultasi digitalisasi alur bisnis."
    : "Open for discussions on career opportunities, systems architecture, web application development, or business workflow digitalization consulting.";

  const activeHeading = isId
    ? header?.headingId || header?.heading || defaultHeading
    : header?.heading || defaultHeading;
  const activeDesc = isId
    ? header?.subheadingId || header?.subheading || defaultDesc
    : header?.subheading || defaultDesc;

  const parsedSocialLinks = useMemo(
    () =>
      Array.isArray(socialLinks)
        ? socialLinks
        : parseSocialLinks(socialLinks, { githubUrl, githubUsername, linkedinUrl }),
    [socialLinks, githubUrl, githubUsername, linkedinUrl]
  );
  const activeSocialLinks = useMemo(
    () => parsedSocialLinks.filter((i) => i.isEnabled && i.url),
    [parsedSocialLinks]
  );

  const formState = useContactForm({ isId });

  const { policyItems, accordionFaqItems } = useMemo(() => {
    const dbPolicies = (dbFaqs || []).filter(
      (f) => (f.category || "").toLowerCase() === "policy" && f.isPublished !== false
    );
    const dbAccordions = (dbFaqs || []).filter(
      (f) => (f.category || "").toLowerCase() !== "policy" && f.isPublished !== false
    );

    const ICONS: ("timer" | "video" | "lock" | "brief")[] = ["timer", "video", "lock", "brief"];

    const policies =
      dbPolicies.length > 0
        ? dbPolicies.map((p, idx) => ({
            step: String(idx + 1).padStart(2, "0"),
            title: isId ? p.questionId || p.question : p.question,
            desc: isId ? p.answerId || p.answer : p.answer,
            icon: ICONS[idx % ICONS.length],
          }))
        : isId
        ? COLLABORATION_POLICY_ID
        : COLLABORATION_POLICY_EN;

    const accordions =
      dbAccordions.length > 0
        ? dbAccordions.map((faq) => ({
            id: String(faq.id),
            question: isId ? faq.questionId || faq.question : faq.question,
            answer: isId ? faq.answerId || faq.answer : faq.answer,
          }))
        : isId
        ? CONTACT_ACCORDION_FAQ_ID
        : CONTACT_ACCORDION_FAQ_EN;

    return { policyItems: policies, accordionFaqItems: accordions };
  }, [dbFaqs, isId]);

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
          phone={phone}
          discordUserId={discordUserId}
          matrixHandle={matrixHandle}
          appEnvironment={appEnvironment}
          appNode={appNode}
          availability={availability}
          appSla={appSla}
          location={location}
        />

        <ContactForm
          name={formState.name}
          setName={formState.setName}
          senderEmail={formState.senderEmail}
          setSenderEmail={formState.setSenderEmail}
          selectedTopic={formState.selectedTopic}
          setSelectedTopic={formState.setSelectedTopic}
          topics={formState.topics}
          company={formState.company}
          setCompany={formState.setCompany}
          customSubject={formState.customSubject}
          setCustomSubject={formState.setCustomSubject}
          message={formState.message}
          setMessage={formState.setMessage}
          honeypot={formState.honeypot}
          setHoneypot={formState.setHoneypot}
          isPending={formState.isPending}
          isSubmitted={formState.isSubmitted}
          setIsSubmitted={formState.setIsSubmitted}
          lastSubmittedName={formState.lastSubmittedName}
          onSubmit={formState.handleSubmit}
          isId={isId}
          errors={formState.errors}
          onClearError={formState.handleClearError}
        />
      </div>

      <ContactCollaborationSteps faqItems={policyItems} isId={isId} />

      <ContactFaqAccordion items={accordionFaqItems} isId={isId} />

      {/* Prominent Modal Dialog for System / Rate-Limit / Connection Errors */}
      <PublicAlertModal
        isOpen={formState.systemAlert.isOpen}
        onClose={formState.closeSystemAlert}
        type={formState.systemAlert.type}
        title={formState.systemAlert.title}
        message={formState.systemAlert.message}
        actionText={isId ? "Saya Mengerti" : "Got It"}
      />
    </div>
  );
}

export default ContactSection;
