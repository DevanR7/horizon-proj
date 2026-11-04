"use client";

import React from "react";
import { Clock, Video, Lock } from "lucide-react";
import type { ContactPolicyItem } from "../constants";

interface ContactCollaborationStepsProps {
  faqItems: ContactPolicyItem[];
  isId: boolean;
}

export function ContactCollaborationSteps({
  faqItems,
  isId,
}: ContactCollaborationStepsProps) {
  const getIcon = (type: "timer" | "video" | "lock") => {
    switch (type) {
      case "timer":
        return <Clock className="w-4 h-4 text-mono-text-primary" />;
      case "video":
        return <Video className="w-4 h-4 text-mono-text-primary" />;
      case "lock":
        return <Lock className="w-4 h-4 text-mono-text-primary" />;
      default:
        return <Clock className="w-4 h-4 text-mono-text-primary" />;
    }
  };

  return (
    <div className="mt-12 sm:mt-16 pt-8 sm:pt-12 border-t border-mono-border-subtle flex flex-col gap-6 sm:gap-8 w-full">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-xs text-mono-text-muted uppercase tracking-wider">
          {isId ? "Panduan & Kebijakan Komunikasi" : "Communication Protocol & Policy"}
        </span>
        <h2 className="text-xl sm:text-2xl font-bold font-sans tracking-tight text-mono-text-primary">
          {isId ? "Panduan Kolaborasi & FAQ Singkat" : "Collaboration Guidelines & Brief FAQ"}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {faqItems.map((item) => (
          <div
            key={item.step}
            className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-6 rounded-xl flex flex-col gap-3.5 hover:border-mono-border-hover transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-center text-mono-text-primary shrink-0">
              {getIcon(item.icon)}
            </div>

            <h3 className="text-sm sm:text-base font-bold font-sans text-mono-text-primary">
              {item.title}
            </h3>

            <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ContactCollaborationSteps;
