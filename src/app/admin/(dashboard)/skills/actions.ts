"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";

export async function saveSkillAction(formData: FormData) {
  try {
    await requireAdmin();

    const idStr = formData.get("id") as string;
    const id = idStr ? parseInt(idStr, 10) : null;
    const name = (formData.get("name") as string)?.trim();
    const category = (formData.get("category") as string)?.trim() || null;
    const iconName = (formData.get("iconName") as string)?.trim() || "Nextjs";
    let imageUrl = (formData.get("imageUrl") as string)?.trim() || null;
    const orderStr = formData.get("order") as string;
    const order = orderStr ? parseInt(orderStr, 10) : 0;
    const description = (formData.get("description") as string)?.trim() || null;
    const isFeatured =
      formData.get("isFeatured") === "true" || formData.get("isFeatured") === "on";
    const proficiencyStr = formData.get("proficiency") as string;
    const proficiency = proficiencyStr ? parseInt(proficiencyStr, 10) : 85;

    // Handle uploaded icon file safely with strict size & MIME validation
    const iconFile = formData.get("iconFile") as File | null;
    if (iconFile && iconFile.size > 0 && iconFile.name) {
      const allowedIconExtensions = [".svg", ".png", ".webp", ".jpg", ".jpeg", ".avif"];
      const allowedMimes = ["image/svg+xml", "image/png", "image/webp", "image/jpeg", "image/avif"];
      const rawExt = path.extname(iconFile.name).toLowerCase();

      if (!allowedIconExtensions.includes(rawExt) || !allowedMimes.includes(iconFile.type)) {
        return {
          success: false,
          error: "Format berkas ikon tidak didukung. Harap unggah format SVG, PNG, WebP, atau JPG.",
        };
      }

      if (iconFile.size > 2 * 1024 * 1024) {
        return {
          success: false,
          error: "Ukuran berkas ikon melebihi batas maksimal 2 MB.",
        };
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads", "skills");
      await mkdir(uploadDir, { recursive: true });
      const fileName = `skill-${Date.now()}-${Math.random().toString(36).substring(2, 7)}${rawExt}`;
      const filePath = path.join(uploadDir, fileName);
      const bytes = await iconFile.arrayBuffer();
      await writeFile(filePath, Buffer.from(bytes));
      imageUrl = `/uploads/skills/${fileName}`;
    }

    if (!name) {
      return { success: false, error: "Nama keahlian / teknologi wajib diisi." };
    }

    let savedId = id;
    if (id) {
      await prisma.$executeRawUnsafe(
        `UPDATE "Skill" 
         SET "name" = $1, "category" = $2, "iconName" = $3, "imageUrl" = $4, "order" = $5, "description" = $6, "isFeatured" = $7, "proficiency" = $8, "updatedAt" = NOW() 
         WHERE id = $9`,
        name,
        category,
        iconName,
        imageUrl,
        order,
        description,
        isFeatured,
        proficiency,
        savedId
      );
    } else {
      const rows = await prisma.$queryRawUnsafe<any[]>(
        `INSERT INTO "Skill" ("name", "category", "iconName", "imageUrl", "order", "description", "isFeatured", "proficiency", "createdAt", "updatedAt") 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING id`,
        name,
        category,
        iconName,
        imageUrl,
        order,
        description,
        isFeatured,
        proficiency
      );
      if (rows && rows[0]) {
        savedId = rows[0].id;
      }
    }

    safeRevalidate(["/admin/skills", savedId ? `/admin/skills/${savedId}` : "", "/admin", "/"].filter(Boolean));
    return { success: true, id: savedId };
  } catch (error: any) {
    console.error("Save skill error:", error);
    return { success: false, error: "Gagal menyimpan skill: " + error.message };
  }
}

export async function toggleSkillFeaturedAction(id: number, isFeatured: boolean) {
  try {
    await requireAdmin();
    await prisma.$executeRawUnsafe(
      `UPDATE "Skill" SET "isFeatured" = $1, "updatedAt" = NOW() WHERE id = $2`,
      isFeatured,
      id
    );
    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle skill featured error:", error);
    return { success: false, error: "Gagal memperbarui status unggulan." };
  }
}

export async function deleteSkillAction(id: number) {
  try {
    await requireAdmin();
    await prisma.$executeRawUnsafe(`DELETE FROM "Skill" WHERE id = $1`, id);

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete skill error:", error);
    return { success: false, error: "Gagal menghapus skill: " + error.message };
  }
}

export async function duplicateSkillAction(id: number) {
  try {
    await requireAdmin();
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM "Skill" WHERE id = $1`,
      id
    );
    const original = rows[0];

    if (!original) {
      return { success: false, error: "Skill tidak ditemukan." };
    }

    const newRows = await prisma.$queryRawUnsafe<any[]>(
      `INSERT INTO "Skill" ("name", "category", "iconName", "imageUrl", "order", "description", "isFeatured", "proficiency", "createdAt", "updatedAt") 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING *`,
      `${original.name} (Copy)`,
      original.category,
      original.iconName,
      original.imageUrl,
      (original.order || 0) + 1,
      original.description,
      original.isFeatured,
      original.proficiency || 85
    );

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true, skill: newRows[0] };
  } catch (error: any) {
    console.error("Duplicate skill error:", error);
    return { success: false, error: "Gagal menduplikasi skill: " + error.message };
  }
}

export async function reorderSkillsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    const updates = orderedIds.map((id, index) =>
      prisma.$executeRawUnsafe(
        `UPDATE "Skill" SET "order" = $1, "updatedAt" = NOW() WHERE id = $2`,
        index,
        id
      )
    );
    await prisma.$transaction(updates);

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder skills error:", error);
    return { success: false, error: "Gagal menyimpan urutan baru: " + error.message };
  }
}

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // ignore outside request context
    }
  }
}
