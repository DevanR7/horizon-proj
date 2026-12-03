import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

export interface ResumeRecord {
  id: number;
  title: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  versionTag: string | null;
  isPrimary: boolean;
  isActive: boolean;
  downloadCount: number;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicResumeSummary {
  id: number;
  title: string;
  fileName: string;
  fileSize: number;
  versionTag: string | null;
  isPrimary: boolean;
  description: string | null;
}

export interface PrimaryActiveResume {
  id: number;
  title: string;
  fileUrl: string;
  fileName: string;
  versionTag: string | null;
  isActive: boolean;
}

export function isStaleResumeSchemaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const msg = String((error as { message?: string }).message || "");
  return (
    msg.includes("Unknown argument `isActive`") ||
    msg.includes("Unknown field `isActive`") ||
    (msg.includes("isActive") && msg.includes("PrismaClientValidationError"))
  );
}

function normalizeResumeRow(row: ResumeRecord): ResumeRecord {
  return {
    id: Number(row.id),
    title: row.title,
    fileUrl: row.fileUrl,
    fileName: row.fileName,
    fileSize: Number(row.fileSize),
    versionTag: row.versionTag ?? null,
    isPrimary: Boolean(row.isPrimary),
    isActive: row.isActive === undefined ? true : Boolean(row.isActive),
    downloadCount: Number(row.downloadCount ?? 0),
    description: row.description ?? null,
    createdAt: row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt : new Date(row.updatedAt),
  };
}

export async function listAllResumesAdmin(): Promise<ResumeRecord[]> {
  try {
    const rows = await prisma.resume.findMany({
      orderBy: [{ isActive: "desc" }, { isPrimary: "desc" }, { createdAt: "desc" }],
    });
    return rows.map((r) => normalizeResumeRow(r as ResumeRecord));
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rawRows = await prisma.$queryRaw<ResumeRecord[]>`
      SELECT id, title, "fileUrl", "fileName", "fileSize", "versionTag",
             "isPrimary", "isActive", "downloadCount", description,
             "createdAt", "updatedAt"
      FROM "Resume"
      ORDER BY "isActive" DESC, "isPrimary" DESC, "createdAt" DESC
    `;
    return rawRows.map(normalizeResumeRow);
  }
}

export async function listActiveResumesPublic(): Promise<PublicResumeSummary[]> {
  try {
    const rows = await prisma.resume.findMany({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        fileName: true,
        fileSize: true,
        versionTag: true,
        isPrimary: true,
        description: true,
      },
    });
    return rows.map((r) => ({
      id: Number(r.id),
      title: r.title,
      fileName: r.fileName,
      fileSize: Number(r.fileSize),
      versionTag: r.versionTag ?? null,
      isPrimary: Boolean(r.isPrimary),
      description: r.description ?? null,
    }));
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rawRows = await prisma.$queryRaw<PublicResumeSummary[]>`
      SELECT id, title, "fileName", "fileSize", "versionTag", "isPrimary", description
      FROM "Resume"
      WHERE "isActive" = true
      ORDER BY "isPrimary" DESC, "createdAt" DESC
    `;
    return rawRows.map((r) => ({
      id: Number(r.id),
      title: r.title,
      fileName: r.fileName,
      fileSize: Number(r.fileSize),
      versionTag: r.versionTag ?? null,
      isPrimary: Boolean(r.isPrimary),
      description: r.description ?? null,
    }));
  }
}

export async function findPrimaryActiveResume(): Promise<PrimaryActiveResume | null> {
  try {
    const row = await prisma.resume.findFirst({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        fileUrl: true,
        fileName: true,
        versionTag: true,
        isActive: true,
      },
    });
    return row
      ? {
          id: Number(row.id),
          title: row.title,
          fileUrl: row.fileUrl,
          fileName: row.fileName,
          versionTag: row.versionTag ?? null,
          isActive: Boolean(row.isActive),
        }
      : null;
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rows = await prisma.$queryRaw<PrimaryActiveResume[]>`
      SELECT id, title, "fileUrl", "fileName", "versionTag", "isActive"
      FROM "Resume"
      WHERE "isActive" = true
      ORDER BY "isPrimary" DESC, "createdAt" DESC
      LIMIT 1
    `;
    const first = rows[0];
    return first
      ? {
          id: Number(first.id),
          title: first.title,
          fileUrl: first.fileUrl,
          fileName: first.fileName,
          versionTag: first.versionTag ?? null,
          isActive: Boolean(first.isActive),
        }
      : null;
  }
}

export async function findActiveResumeById(id: number): Promise<ResumeRecord | null> {
  try {
    const row = await prisma.resume.findFirst({
      where: { id, isActive: true },
    });
    return row ? normalizeResumeRow(row as ResumeRecord) : null;
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rows = await prisma.$queryRaw<ResumeRecord[]>`
      SELECT id, title, "fileUrl", "fileName", "fileSize", "versionTag",
             "isPrimary", "isActive", "downloadCount", description,
             "createdAt", "updatedAt"
      FROM "Resume"
      WHERE id = ${id} AND "isActive" = true
      LIMIT 1
    `;
    return rows[0] ? normalizeResumeRow(rows[0]) : null;
  }
}

export async function findResumeById(id: number): Promise<ResumeRecord | null> {
  const rows = await prisma.$queryRaw<ResumeRecord[]>`
    SELECT id, title, "fileUrl", "fileName", "fileSize", "versionTag",
           "isPrimary", "isActive", "downloadCount", description,
           "createdAt", "updatedAt"
    FROM "Resume"
    WHERE id = ${id}
    LIMIT 1
  `;
  return rows[0] ? normalizeResumeRow(rows[0]) : null;
}

export async function countActiveResumes(): Promise<number> {
  try {
    return await prisma.resume.count({ where: { isActive: true } });
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rows = await prisma.$queryRaw<Array<{ count: bigint | number }>>`
      SELECT COUNT(*)::int AS count FROM "Resume" WHERE "isActive" = true
    `;
    return Number(rows[0]?.count ?? 0);
  }
}

export async function createResumeRecord(input: {
  title: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  versionTag: string | null;
  description: string | null;
  isActive: boolean;
  isPrimary: boolean;
}): Promise<ResumeRecord> {
  try {
    const created = await prisma.resume.create({
      data: input,
    });
    return normalizeResumeRow(created as ResumeRecord);
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rows = await prisma.$queryRaw<ResumeRecord[]>`
      INSERT INTO "Resume" (
        title, "fileUrl", "fileName", "fileSize", "versionTag",
        description, "isActive", "isPrimary", "downloadCount", "createdAt", "updatedAt"
      )
      VALUES (
        ${input.title}, ${input.fileUrl}, ${input.fileName}, ${input.fileSize},
        ${input.versionTag}, ${input.description}, ${input.isActive}, ${input.isPrimary},
        0, NOW(), NOW()
      )
      RETURNING id, title, "fileUrl", "fileName", "fileSize", "versionTag",
                "isPrimary", "isActive", "downloadCount", description,
                "createdAt", "updatedAt"
    `;
    return normalizeResumeRow(rows[0]);
  }
}

export async function updateResumeRecord(
  id: number,
  input: {
    title: string;
    versionTag: string | null;
    description: string | null;
    isActive: boolean;
    isPrimary: boolean;
    fileUrl?: string;
    fileName?: string;
    fileSize?: number;
  }
): Promise<ResumeRecord> {
  try {
    const updated = await prisma.resume.update({
      where: { id },
      data: input,
    });
    return normalizeResumeRow(updated as ResumeRecord);
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    const rows =
      input.fileUrl !== undefined
        ? await prisma.$queryRaw<ResumeRecord[]>`
            UPDATE "Resume"
            SET title = ${input.title},
                "versionTag" = ${input.versionTag},
                description = ${input.description},
                "isActive" = ${input.isActive},
                "isPrimary" = ${input.isPrimary},
                "fileUrl" = ${input.fileUrl},
                "fileName" = ${input.fileName ?? "Resume.pdf"},
                "fileSize" = ${input.fileSize ?? 0},
                "updatedAt" = NOW()
            WHERE id = ${id}
            RETURNING id, title, "fileUrl", "fileName", "fileSize", "versionTag",
                      "isPrimary", "isActive", "downloadCount", description,
                      "createdAt", "updatedAt"
          `
        : await prisma.$queryRaw<ResumeRecord[]>`
            UPDATE "Resume"
            SET title = ${input.title},
                "versionTag" = ${input.versionTag},
                description = ${input.description},
                "isActive" = ${input.isActive},
                "isPrimary" = ${input.isPrimary},
                "updatedAt" = NOW()
            WHERE id = ${id}
            RETURNING id, title, "fileUrl", "fileName", "fileSize", "versionTag",
                      "isPrimary", "isActive", "downloadCount", description,
                      "createdAt", "updatedAt"
          `;
    return normalizeResumeRow(rows[0]);
  }
}

export async function setResumeActiveStatus(id: number, isActive: boolean): Promise<void> {
  try {
    await prisma.resume.update({
      where: { id },
      data: {
        isActive,
        ...(!isActive ? { isPrimary: false } : {}),
      },
    });
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    if (isActive) {
      await prisma.$executeRaw`
        UPDATE "Resume" SET "isActive" = true, "updatedAt" = NOW() WHERE id = ${id}
      `;
    } else {
      await prisma.$executeRaw`
        UPDATE "Resume" SET "isActive" = false, "isPrimary" = false, "updatedAt" = NOW() WHERE id = ${id}
      `;
    }
  }
}

export async function bulkSetResumesActiveStatus(
  ids: number[],
  isActive: boolean
): Promise<number> {
  if (ids.length === 0) return 0;

  try {
    const res = await prisma.resume.updateMany({
      where: { id: { in: ids } },
      data: {
        isActive,
        ...(!isActive ? { isPrimary: false } : {}),
      },
    });
    return res.count;
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    if (isActive) {
      const count = await prisma.$executeRaw`
        UPDATE "Resume"
        SET "isActive" = true, "updatedAt" = NOW()
        WHERE id IN (${Prisma.join(ids)})
      `;
      return Number(count);
    }

    const count = await prisma.$executeRaw`
      UPDATE "Resume"
      SET "isActive" = false, "isPrimary" = false, "updatedAt" = NOW()
      WHERE id IN (${Prisma.join(ids)})
    `;
    return Number(count);
  }
}

export async function promoteResumeAsPrimary(id: number): Promise<void> {
  try {
    await prisma.resume.updateMany({
      where: { id: { not: id }, isPrimary: true },
      data: { isPrimary: false },
    });
    await prisma.resume.update({
      where: { id },
      data: { isPrimary: true, isActive: true },
    });
  } catch (error) {
    if (!isStaleResumeSchemaError(error)) throw error;

    await prisma.$executeRaw`
      UPDATE "Resume" SET "isPrimary" = false, "updatedAt" = NOW() WHERE id <> ${id} AND "isPrimary" = true
    `;
    await prisma.$executeRaw`
      UPDATE "Resume" SET "isPrimary" = true, "isActive" = true, "updatedAt" = NOW() WHERE id = ${id}
    `;
  }
}

/**
 * Syncs `isPrimary` and `Profile.cvUrl` invariants against active resumes:
 * - Inactive resumes (`isActive: false`) can never remain `isPrimary: true`.
 * - Exactly one active resume is marked `isPrimary: true` when >= 1 active resume exists.
 * - `Profile.cvUrl` mirrors the active primary resume URL, or `null` when zero resumes are active.
 */
export async function syncPrimaryResumeInvariants(): Promise<void> {
  await prisma.$executeRaw`
    UPDATE "Resume" SET "isPrimary" = false, "updatedAt" = NOW()
    WHERE "isActive" = false AND "isPrimary" = true
  `;

  const activeResumes = await prisma.$queryRaw<
    Array<{ id: number; fileUrl: string; isPrimary: boolean }>
  >`
    SELECT id, "fileUrl", "isPrimary"
    FROM "Resume"
    WHERE "isActive" = true
    ORDER BY "isPrimary" DESC, "createdAt" DESC
  `;

  let primaryUrl: string | null = null;

  if (activeResumes.length > 0) {
    const chosenPrimary = activeResumes.find((r) => r.isPrimary) || activeResumes[0];
    primaryUrl = chosenPrimary.fileUrl;

    await prisma.$executeRaw`
      UPDATE "Resume" SET "isPrimary" = false, "updatedAt" = NOW()
      WHERE id <> ${chosenPrimary.id} AND "isPrimary" = true
    `;

    if (!chosenPrimary.isPrimary) {
      await prisma.$executeRaw`
        UPDATE "Resume" SET "isPrimary" = true, "updatedAt" = NOW()
        WHERE id = ${chosenPrimary.id}
      `;
    }
  }

  const profile = await prisma.profile.findFirst({ select: { id: true } });
  if (profile) {
    await prisma.profile.update({
      where: { id: profile.id },
      data: { cvUrl: primaryUrl },
    });
  }
}
