"use client";

import React from "react";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Calendar,
  MapPin,
  FileText,
  Edit2,
  Clock,
  Building,
} from "lucide-react";
import { Modal, Button, Badge } from "@/components/ui";
import { calculateDuration, formatExperienceDate } from "../utils";

interface ExperienceItem {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
}

interface ExperiencePreviewModalProps {
  experience: ExperienceItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (exp: ExperienceItem) => void;
}

export function ExperiencePreviewModal({
  experience,
  isOpen,
  onClose,
  onEdit,
}: ExperiencePreviewModalProps) {
  if (!experience) return null;

  const duration = calculateDuration(
    experience.startDate,
    experience.endDate,
    experience.isCurrent
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "EDUCATION":
        return <GraduationCap className="w-5 h-5 text-sky-400" />;
      case "ORGANIZATION":
        return <Users className="w-5 h-5 text-amber-400" />;
      default:
        return <BriefcaseBusiness className="w-5 h-5 text-rose-400" />;
    }
  };

  const getTypeBadge = (item: ExperienceItem) => {
    switch (item.type) {
      case "EDUCATION":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-sky-500/10 text-sky-500 border border-sky-500/20">
            PENDIDIKAN / DEGREE
          </span>
        );
      case "ORGANIZATION":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
            ORGANISASI / VOLUNTER
          </span>
        );
      default:
        if (item.employmentType === "INTERNSHIP") {
          return (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
              MAGANG / PKL (INTERNSHIP)
            </span>
          );
        }
        if (item.employmentType === "CONTRACT") {
          return (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-purple-500/10 text-purple-500 border border-purple-500/20">
              KONTRAK (CONTRACT)
            </span>
          );
        }
        if (item.employmentType === "FREELANCE") {
          return (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-teal-500/10 text-teal-500 border border-teal-500/20">
              FREELANCE / PROYEK
            </span>
          );
        }
        if (item.employmentType === "PART_TIME") {
          return (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20">
              PARUH WAKTU (PART-TIME)
            </span>
          );
        }
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-geist font-semibold bg-rose-500/10 text-rose-500 border border-rose-500/20">
            PEKERJAAN (FULL-TIME)
          </span>
        );
    }
  };

  const startFormatted = formatExperienceDate(experience.startDate);
  const endFormatted = experience.isCurrent
    ? "Sekarang"
    : formatExperienceDate(experience.endDate);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-[#181820] border border-zinc-200 dark:border-[#27272a] shrink-0">
            {getTypeIcon(experience.type)}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-bold text-zinc-900 dark:text-white">
                {experience.position}
              </span>
              {experience.isCurrent && (
                <Badge variant="emerald" size="sm" pulseDot>
                  Aktif Saat Ini
                </Badge>
              )}
            </div>
            <div className="text-xs text-[#800020] dark:text-[#ffb2b6] font-semibold mt-0.5">
              {experience.institution}
            </div>
          </div>
        </div>
      }
      description="Pratinjau detail posisi, masa kerja, institusi, dan lingkup tanggung jawab."
      maxWidth="xl"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="text-[11px] text-zinc-400">
            Durasi Total: <strong className="text-zinc-200">{duration || "-"}</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                onEdit(experience);
              }}
            >
              Edit Pengalaman
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-xs">
        {/* Info Header Card */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {getTypeBadge(experience)}
            {duration && (
              <span className="inline-flex items-center gap-1 text-[11px] font-sans px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-medium">
                <Clock className="w-3 h-3" />
                {duration}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-zinc-200/60 dark:border-[#27272a]/60">
            <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
              <span>
                <strong>Periode:</strong> {startFormatted} — {endFormatted}
              </span>
            </div>

            {experience.location && (
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  <strong>Lokasi:</strong> {experience.location}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Description Section */}
        <div>
          <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            Deskripsi Peran &amp; Tanggung Jawab
          </h4>

          {experience.description ? (
            <div
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] text-zinc-700 dark:text-zinc-200 leading-relaxed font-sans text-xs rich-text-content"
              dangerouslySetInnerHTML={{ __html: experience.description }}
            />
          ) : (
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] text-zinc-400 italic">
              Tidak ada keterangan deskripsi atau tanggung jawab yang dicatat.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
