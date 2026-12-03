"use client";

import React, { useMemo } from "react";
import type { ContactProfileCardProps } from "../types";
import { ProfessionalChannels } from "./ProfessionalChannels";
import { CommunityChannels } from "./CommunityChannels";

export function ContactProfileCard({
  email = "devanramiroputratjen@gmail.com",
  phone = "+62 856-4761-5042",
  githubUrl,
  githubUsername = "DevanR7",
  linkedinUrl,
  discordUserId,
  matrixHandle,
  pgpKey,
  activeSocialLinks,
  isId,
}: ContactProfileCardProps) {
  const communityLinks = useMemo(
    () =>
      activeSocialLinks.filter((item) => {
        const p = item.platform?.toLowerCase() || "";
        return (
          item.url &&
          p !== "email" &&
          p !== "linkedin" &&
          p !== "github" &&
          p !== "whatsapp"
        );
      }),
    [activeSocialLinks]
  );

  return (
    <aside
      aria-label={isId ? "Direktori Kanal Kontak" : "Contact Channel Directory"}
      className="lg:col-span-5 flex flex-col gap-9 w-full"
    >
      <ProfessionalChannels
        email={email}
        phone={phone}
        githubUrl={githubUrl}
        githubUsername={githubUsername}
        linkedinUrl={linkedinUrl}
        pgpKey={pgpKey}
        activeSocialLinks={activeSocialLinks}
        isId={isId}
      />

      <CommunityChannels
        discordUserId={discordUserId}
        matrixHandle={matrixHandle}
        communityLinks={communityLinks}
        isId={isId}
      />
    </aside>
  );
}

export default ContactProfileCard;
