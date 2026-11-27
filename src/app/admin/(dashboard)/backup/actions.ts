"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";
import { getClientIp } from "@/lib/rate-limit";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";
import { BackupDataPayload, RestoreMode } from "./types";

function cleanOptHtml(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  return sanitizeHtml(val.trim());
}

function cleanReqHtml(val: unknown): string {
  if (typeof val !== "string") return "";
  return sanitizeHtml(val.trim());
}

function cleanOptUrl(val: unknown, allowRelative = true, allowHash = false): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  return sanitizeUrl(val.trim(), { allowRelative, allowHash, allowMailto: false });
}

/**
 * Ekspor Snapshot Data Portofolio ke JSON.
 */
export async function exportPortfolioDataAction(selectedEntities?: string[]) {
  const session = await requireAdmin();
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);

  const shouldExport = (entity: string) =>
    !selectedEntities || selectedEntities.length === 0 || selectedEntities.includes(entity);

  try {
    const [
      profile,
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
    ] = await Promise.all([
      shouldExport("profile") ? prisma.profile.findFirst() : null,
      shouldExport("projects")
        ? prisma.project.findMany({
            include: { images: true },
            orderBy: { order: "asc" },
          })
        : [],
      shouldExport("experiences")
        ? prisma.experience.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("certifications")
        ? prisma.certification.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("activities")
        ? prisma.activity.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("skills")
        ? prisma.skill.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("metrics")
        ? prisma.metric.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("partners")
        ? prisma.partner.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("pillars")
        ? prisma.capabilityPillar.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("processSteps")
        ? prisma.processStep.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("faqs")
        ? prisma.faqItem.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("exploreCards")
        ? prisma.exploreCard.findMany({ orderBy: { order: "asc" } })
        : [],
      shouldExport("pageHeaders")
        ? prisma.pageHeader.findMany()
        : [],
      shouldExport("resumes")
        ? prisma.resume.findMany({ orderBy: { isPrimary: "desc" } })
        : [],
      shouldExport("messages")
        ? prisma.message.findMany({ orderBy: { createdAt: "desc" } })
        : [],
    ]);

    const backupPayload: BackupDataPayload = {
      version: "1.0",
      system: "Horizon CMS Portfolio",
      exportedAt: new Date().toISOString(),
      exportedBy: session.email,
      summary: {
        profile: profile ? 1 : 0,
        projects: projects.length,
        experiences: experiences.length,
        certifications: certifications.length,
        activities: activities.length,
        skills: skills.length,
        metrics: metrics.length,
        partners: partners.length,
        pillars: pillars.length,
        processSteps: processSteps.length,
        faqs: faqs.length,
        exploreCards: exploreCards.length,
        pageHeaders: pageHeaders.length,
        resumes: resumes.length,
        messages: messages.length,
      },
      data: {
        ...(profile && { profile }),
        ...(projects.length > 0 && { projects }),
        ...(experiences.length > 0 && { experiences }),
        ...(certifications.length > 0 && { certifications }),
        ...(activities.length > 0 && { activities }),
        ...(skills.length > 0 && { skills }),
        ...(metrics.length > 0 && { metrics }),
        ...(partners.length > 0 && { partners }),
        ...(pillars.length > 0 && { pillars }),
        ...(processSteps.length > 0 && { processSteps }),
        ...(faqs.length > 0 && { faqs }),
        ...(exploreCards.length > 0 && { exploreCards }),
        ...(pageHeaders.length > 0 && { pageHeaders }),
        ...(resumes.length > 0 && { resumes }),
        ...(messages.length > 0 && { messages }),
      },
    };

    const totalRecords = Object.values(backupPayload.summary).reduce((a, b) => (a || 0) + (b || 0), 0);

    await recordAuditLog({
      action: "BACKUP_EXPORTED",
      email: session.email,
      userId: session.userId,
      ipAddress: clientIp,
      details: `Full JSON portfolio snapshot exported (${totalRecords} total records across ${Object.keys(backupPayload.data).length} entities)`,
    });

    return {
      success: true,
      backupPayload,
      filename: `horizon-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`,
    };
  } catch (err: any) {
    console.error("[exportPortfolioDataAction] Error:", err);
    return { success: false, error: "Gagal membuat berkas cadangan data: " + err.message };
  }
}

/**
 * Pulihkan / Import Snapshot Data Portofolio dari JSON.
 */
export async function restorePortfolioDataAction({
  payload,
  mode = "merge",
  selectedEntities,
}: {
  payload: BackupDataPayload;
  mode?: RestoreMode;
  selectedEntities?: string[];
}) {
  const session = await requireAdmin();
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);

  if (!payload || !payload.data) {
    return { success: false, error: "Berkas cadangan tidak valid atau data kosong." };
  }

  const shouldRestore = (entity: string) =>
    (!selectedEntities || selectedEntities.length === 0 || selectedEntities.includes(entity)) &&
    Boolean(payload.data[entity as keyof typeof payload.data]);

  let totalRestored = 0;

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Profile
      if (shouldRestore("profile") && payload.data.profile) {
        const p = payload.data.profile;
        const existing = await tx.profile.findFirst();
        let safeSocialLinks: string | null = null;
        if (typeof p.socialLinks === "string" && p.socialLinks.trim()) {
          try {
            const parsedLinks = JSON.parse(p.socialLinks);
            if (Array.isArray(parsedLinks)) {
              safeSocialLinks = JSON.stringify(
                parsedLinks.map((item: any) => ({
                  ...item,
                  url: item?.url
                    ? sanitizeUrl(String(item.url), { allowRelative: false, allowMailto: true }) || ""
                    : "",
                }))
              );
            }
          } catch {
            safeSocialLinks = null;
          }
        }

        const profileData = {
          name: String(p.name || ""),
          title: String(p.title || ""),
          bio: cleanReqHtml(p.bio),
          heroDesc: cleanOptHtml(p.heroDesc),
          ethosQuote: cleanOptHtml(p.ethosQuote),
          ethosQuoteId: cleanOptHtml(p.ethosQuoteId),
          experienceHeading: p.experienceHeading,
          experienceHeadingId: p.experienceHeadingId,
          experienceDesc: cleanOptHtml(p.experienceDesc),
          experienceDescId: cleanOptHtml(p.experienceDescId),
          avatarUrl: cleanOptUrl(p.avatarUrl, true),
          cvUrl: cleanOptUrl(p.cvUrl, true),
          email: p.email,
          phone: p.phone,
          location: p.location,
          githubUrl: cleanOptUrl(p.githubUrl, false),
          githubUsername: p.githubUsername,
          discordUserId: p.discordUserId,
          wakatimeUser: p.wakatimeUser,
          matrixHandle: p.matrixHandle,
          linkedinUrl: cleanOptUrl(p.linkedinUrl, false),
          socialLinks: safeSocialLinks,
          availability: p.availability,
          socialProof: p.socialProof,
          appVersion: p.appVersion,
          appEnvironment: p.appEnvironment,
        };

        if (existing) {
          await tx.profile.update({
            where: { id: existing.id },
            data: profileData,
          });
        } else {
          await tx.profile.create({ data: profileData });
        }
        totalRestored++;
      }

      // 2. Projects
      if (shouldRestore("projects") && Array.isArray(payload.data.projects)) {
        if (mode === "replace") {
          await tx.projectImage.deleteMany();
          await tx.project.deleteMany();
        }

        for (const proj of payload.data.projects) {
          const { id, images, createdAt, updatedAt, ...cleanProj } = proj;
          const created = await tx.project.create({
            data: {
              ...cleanProj,
              fullDesc: cleanOptHtml(cleanProj.fullDesc),
              demoUrl: cleanOptUrl(cleanProj.demoUrl, true),
              repoUrl: cleanOptUrl(cleanProj.repoUrl, true),
              videoUrl: cleanOptUrl(cleanProj.videoUrl, true),
            },
          });

          if (Array.isArray(images) && images.length > 0) {
            for (const img of images) {
              const { id: imgId, projectId, ...cleanImg } = img;
              const safeImgUrl = cleanOptUrl(cleanImg.imageUrl, true);
              if (!safeImgUrl) continue;
              await tx.projectImage.create({
                data: {
                  ...cleanImg,
                  imageUrl: safeImgUrl,
                  projectId: created.id,
                },
              });
            }
          }
          totalRestored++;
        }
      }

      // 3. Experiences
      if (shouldRestore("experiences") && Array.isArray(payload.data.experiences)) {
        if (mode === "replace") {
          await tx.experience.deleteMany();
        }
        for (const exp of payload.data.experiences) {
          const { id, createdAt, updatedAt, ...cleanExp } = exp;
          await tx.experience.create({
            data: {
              ...cleanExp,
              description: cleanOptHtml(cleanExp.description),
            },
          });
          totalRestored++;
        }
      }

      // 4. Certifications
      if (shouldRestore("certifications") && Array.isArray(payload.data.certifications)) {
        if (mode === "replace") {
          await tx.certification.deleteMany();
        }
        for (const cert of payload.data.certifications) {
          const { id, createdAt, updatedAt, ...cleanCert } = cert;
          await tx.certification.create({
            data: {
              ...cleanCert,
              description: cleanOptHtml(cleanCert.description),
              credentialUrl: cleanOptUrl(cleanCert.credentialUrl, false),
              fileUrl: cleanOptUrl(cleanCert.fileUrl, true),
            },
          });
          totalRestored++;
        }
      }

      // 5. Activities
      if (shouldRestore("activities") && Array.isArray(payload.data.activities)) {
        if (mode === "replace") {
          await tx.activity.deleteMany();
        }
        for (const act of payload.data.activities) {
          const { id, createdAt, updatedAt, ...cleanAct } = act;
          await tx.activity.create({
            data: {
              ...cleanAct,
              description: cleanOptHtml(cleanAct.description),
              attachmentUrl: cleanOptUrl(cleanAct.attachmentUrl, true),
              linkUrl: cleanOptUrl(cleanAct.linkUrl, false),
            },
          });
          totalRestored++;
        }
      }

      // 6. Skills
      if (shouldRestore("skills") && Array.isArray(payload.data.skills)) {
        if (mode === "replace") {
          await tx.skill.deleteMany();
        }
        for (const skl of payload.data.skills) {
          const { id, createdAt, updatedAt, ...cleanSkl } = skl;
          await tx.skill.create({
            data: {
              ...cleanSkl,
              description: cleanOptHtml(cleanSkl.description),
              imageUrl: cleanOptUrl(cleanSkl.imageUrl, true),
            },
          });
          totalRestored++;
        }
      }

      // 7. Metrics
      if (shouldRestore("metrics") && Array.isArray(payload.data.metrics)) {
        if (mode === "replace") {
          await tx.metric.deleteMany();
        }
        for (const mtr of payload.data.metrics) {
          const { id, createdAt, updatedAt, ...cleanMtr } = mtr;
          await tx.metric.create({
            data: {
              ...cleanMtr,
              description: cleanOptHtml(cleanMtr.description),
            },
          });
          totalRestored++;
        }
      }

      // 8. Partners
      if (shouldRestore("partners") && Array.isArray(payload.data.partners)) {
        if (mode === "replace") {
          await tx.partner.deleteMany();
        }
        for (const prt of payload.data.partners) {
          const { id, createdAt, updatedAt, ...cleanPrt } = prt;
          await tx.partner.create({
            data: {
              ...cleanPrt,
              description: cleanOptHtml(cleanPrt.description),
              logoUrl: cleanOptUrl(cleanPrt.logoUrl, true),
              websiteUrl: cleanOptUrl(cleanPrt.websiteUrl, false),
            },
          });
          totalRestored++;
        }
      }

      // 9. Capability Pillars
      if (shouldRestore("pillars") && Array.isArray(payload.data.pillars)) {
        if (mode === "replace") {
          await tx.capabilityPillar.deleteMany();
        }
        for (const pil of payload.data.pillars) {
          const { id, createdAt, updatedAt, ...cleanPil } = pil;
          await tx.capabilityPillar.create({
            data: {
              ...cleanPil,
              description: cleanReqHtml(cleanPil.description),
            },
          });
          totalRestored++;
        }
      }

      // 10. Process Steps
      if (shouldRestore("processSteps") && Array.isArray(payload.data.processSteps)) {
        if (mode === "replace") {
          await tx.processStep.deleteMany();
        }
        for (const stp of payload.data.processSteps) {
          const { id, createdAt, updatedAt, ...cleanStp } = stp;
          await tx.processStep.create({
            data: {
              ...cleanStp,
              description: cleanReqHtml(cleanStp.description),
              descriptionId: cleanOptHtml(cleanStp.descriptionId),
            },
          });
          totalRestored++;
        }
      }

      // 11. FAQ Items
      if (shouldRestore("faqs") && Array.isArray(payload.data.faqs)) {
        if (mode === "replace") {
          await tx.faqItem.deleteMany();
        }
        for (const faq of payload.data.faqs) {
          const { id, createdAt, updatedAt, ...cleanFaq } = faq;
          await tx.faqItem.create({
            data: {
              ...cleanFaq,
              answer: cleanReqHtml(cleanFaq.answer),
              answerId: cleanOptHtml(cleanFaq.answerId),
            },
          });
          totalRestored++;
        }
      }

      // 12. Explore Cards
      if (shouldRestore("exploreCards") && Array.isArray(payload.data.exploreCards)) {
        if (mode === "replace") {
          await tx.exploreCard.deleteMany();
        }
        for (const crd of payload.data.exploreCards) {
          const { id, createdAt, updatedAt, ...cleanCrd } = crd;
          const safeHref = cleanOptUrl(cleanCrd.href, true, true);
          if (!safeHref) continue;
          await tx.exploreCard.create({
            data: {
              ...cleanCrd,
              href: safeHref,
              description: cleanReqHtml(cleanCrd.description),
              descriptionId: cleanOptHtml(cleanCrd.descriptionId),
            },
          });
          totalRestored++;
        }
      }

      // 13. Page Headers
      if (shouldRestore("pageHeaders") && Array.isArray(payload.data.pageHeaders)) {
        for (const ph of payload.data.pageHeaders) {
          const { id, createdAt, updatedAt, ...cleanPh } = ph;
          await tx.pageHeader.upsert({
            where: { pageKey: cleanPh.pageKey },
            update: cleanPh,
            create: cleanPh,
          });
          totalRestored++;
        }
      }

      // 14. Resumes
      if (shouldRestore("resumes") && Array.isArray(payload.data.resumes)) {
        if (mode === "replace") {
          await tx.resume.deleteMany();
        }
        for (const res of payload.data.resumes) {
          const { id, createdAt, updatedAt, ...cleanRes } = res;
          const safeFileUrl = cleanOptUrl(cleanRes.fileUrl, true);
          if (!safeFileUrl) continue;
          await tx.resume.create({
            data: {
              ...cleanRes,
              fileUrl: safeFileUrl,
              description: cleanOptHtml(cleanRes.description),
            },
          });
          totalRestored++;
        }
      }
    });

    await recordAuditLog({
      action: "BACKUP_RESTORED",
      email: session.email,
      userId: session.userId,
      ipAddress: clientIp,
      details: `Portfolio database restored via JSON snapshot (${totalRestored} records restored, mode: ${mode})`,
    });

    // Revalidate public & admin pages
    const pathsToRevalidate = [
      "/",
      "/about",
      "/projects",
      "/activities",
      "/contact",
      "/process",
      "/admin",
      "/admin/projects",
      "/admin/experience",
      "/admin/certifications",
      "/admin/activities",
      "/admin/skills",
      "/admin/metrics",
      "/admin/clients",
      "/admin/pillars-process",
      "/admin/faq",
      "/admin/explore",
      "/admin/profile",
      "/admin/resumes",
      "/admin/backup",
    ];

    for (const p of pathsToRevalidate) {
      try {
        revalidatePath(p);
      } catch {
        // Safe skip in background execution
      }
    }

    return {
      success: true,
      totalRestored,
      message: `Berhasil memulihkan ${totalRestored} rekor data ke database.`,
    };
  } catch (err: any) {
    console.error("[restorePortfolioDataAction] Error:", err);
    return { success: false, error: "Gagal memulihkan data: " + err.message };
  }
}
