import { Metadata } from "next";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { BackupClient } from "./BackupClient";
import { EntityCounts } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cadangan & Pemulihan Data | Horizon Admin",
  description: "Ekspor dan impor snapshot lengkap seluruh basis data portofolio.",
};

export default async function AdminBackupPage() {
  await requireAdmin();

  const [
    projects,
    experiences,
    certifications,
    activities,
    skills,
    metrics,
    partners,
    pillars,
    processSteps,
    faqs,
    exploreCards,
    pageHeaders,
    resumes,
    messages,
    profile,
  ] = await Promise.all([
    withPrismaRetry(() => prisma.project.count()),
    withPrismaRetry(() => prisma.experience.count()),
    withPrismaRetry(() => prisma.certification.count()),
    withPrismaRetry(() => prisma.activity.count()),
    withPrismaRetry(() => prisma.skill.count()),
    withPrismaRetry(() => prisma.metric.count()),
    withPrismaRetry(() => prisma.partner.count()),
    withPrismaRetry(() => prisma.capabilityPillar.count()),
    withPrismaRetry(() => prisma.processStep.count()),
    withPrismaRetry(() => prisma.faqItem.count()),
    withPrismaRetry(() => prisma.exploreCard.count()),
    withPrismaRetry(() => prisma.pageHeader.count()),
    withPrismaRetry(() => prisma.resume.count()),
    withPrismaRetry(() => prisma.message.count()),
    withPrismaRetry(() => prisma.profile.count()),
  ]);

  const counts: EntityCounts = {
    projects,
    experiences,
    certifications,
    activities,
    skills,
    metrics,
    partners,
    pillars,
    processSteps,
    faqs,
    exploreCards,
    pageHeaders,
    resumes,
    messages,
    profile,
  };

  return <BackupClient initialCounts={counts} />;
}
