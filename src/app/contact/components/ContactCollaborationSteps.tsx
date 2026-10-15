"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { CollaborationNoteItem } from "../types";

interface ContactCollaborationStepsProps {
  collaborationNotes: CollaborationNoteItem[];
  isId: boolean;
}

export function ContactCollaborationSteps({
  collaborationNotes,
  isId,
}: ContactCollaborationStepsProps) {
  return (
    <div className="pt-12 sm:pt-16 border-t border-stone-200/80 dark:border-[#2E2A27]">
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="mb-8">
          <span className="font-mono text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-widest block mb-1">
            Workflow
          </span>
          <h3 className="font-geist text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
            {isId ? "Prinsip & Alur Kerja Sama" : "Working Principles"}
          </h3>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {collaborationNotes.map((note, idx) => (
          <ScrollReveal
            key={note.step}
            direction="up"
            distance={20}
            delay={idx * 80}
          >
            <div className="p-6 rounded-2xl bg-stone-50/70 dark:bg-[#1C1917]/70 border border-stone-200/70 dark:border-[#2E2A27] space-y-2 h-full">
              <span className="font-mono text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] block">
                {note.step}
              </span>
              <h4 className="font-geist text-sm font-bold text-zinc-900 dark:text-white">
                {note.title}
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
                {note.desc}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
