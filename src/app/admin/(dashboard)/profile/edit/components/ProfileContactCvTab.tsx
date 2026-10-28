"use client";

import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui";
import { ProfileContactCV } from "./ProfileContactCV";
import { ProfileData } from "../types";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileContactCvTabProps {
  email: string;
  setEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  location: string;
  setLocation: (val: string) => void;
  availability: string;
  setAvailability: (val: string) => void;
  profile: ProfileData | null;
  onPrevTab: () => void;
  onNextTab: () => void;
}

export function ProfileContactCvTab({
  email,
  setEmail,
  phone,
  setPhone,
  location,
  setLocation,
  availability,
  setAvailability,
  profile,
  onPrevTab,
  onNextTab,
}: ProfileContactCvTabProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in-50 duration-200">
      <ProfileContactCV
        email={email}
        onEmailChange={setEmail}
        phone={phone}
        onPhoneChange={setPhone}
        location={location}
        onLocationChange={setLocation}
        availability={availability}
        onAvailabilityChange={setAvailability}
        defaultEmail={profile?.email}
        defaultPhone={profile?.phone}
        defaultLocation={profile?.location}
        defaultAvailability={profile?.availability}
      />

      {/* Tab Actions */}
      <div className="pt-4 border-t border-zinc-200/90 dark:border-[#27272a] flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPrevTab}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          {pDict.btnBackToIdentity}
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onNextTab}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Lanjut ke Header Linimasa
        </Button>
      </div>
    </div>
  );
}

export default ProfileContactCvTab;
