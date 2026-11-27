"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl, validateAndSanitizeSvg } from "@/lib/sanitize";

export async function saveSkillAction(formData: FormData) {
  try {
    await requireAdmin();

    const idStr = formData.get("id") as string;
    const id = idStr ? parseInt(idStr, 10) : null;
    const name = (formData.get("name") as string)?.trim();
    const category = (formData.get("category") as string)?.trim() || null;
    const iconName = (formData.get("iconName") as string)?.trim() || "Nextjs";
    const rawImageUrl = (formData.get("imageUrl") as string)?.trim() || null;
    let imageUrl = rawImageUrl ? sanitizeUrl(rawImageUrl, { allowRelative: true }) : null;
    if (rawImageUrl && !imageUrl) {
      return { success: false, error: "URL ikon kustom tidak valid." };
    }
    const orderStr = formData.get("order") as string;
    const order = orderStr ? parseInt(orderStr, 10) : 0;
    const rawDescription = (formData.get("description") as string)?.trim() || null;
    const description = rawDescription ? sanitizeHtml(rawDescription) : null;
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
      let buffer = Buffer.from(bytes);

      if (rawExt === ".svg" || iconFile.type === "image/svg+xml") {
        const svgResult = validateAndSanitizeSvg(buffer.toString("utf-8"));
        if (!svgResult.isValid) {
          return {
            success: false,
            error: svgResult.error || "Berkas ikon SVG tidak valid atau berisiko keamanan (XSS).",
          };
        }
        buffer = Buffer.from(svgResult.sanitized, "utf-8");
      }

      await writeFile(filePath, buffer);
      imageUrl = `/uploads/skills/${fileName}`;
    }

    if (!name) {
      return { success: false, error: "Nama keahlian / teknologi wajib diisi." };
    }

    let savedId = id;
    if (id) {
      const updated = await prisma.skill.update({
        where: { id },
        data: {
          name,
          category,
          iconName,
          imageUrl,
          order,
          description,
          isFeatured,
          proficiency,
        },
      });
      savedId = updated.id;
    } else {
      const created = await prisma.skill.create({
        data: {
          name,
          category,
          iconName,
          imageUrl,
          order,
          description,
          isFeatured,
          proficiency,
        },
      });
      savedId = created.id;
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
    await prisma.skill.update({
      where: { id },
      data: { isFeatured },
    });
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
    await prisma.skill.delete({
      where: { id },
    });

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
    const original = await prisma.skill.findUnique({
      where: { id },
    });

    if (!original) {
      return { success: false, error: "Skill tidak ditemukan." };
    }

    const duplicated = await prisma.skill.create({
      data: {
        name: `${original.name} (Copy)`,
        category: original.category,
        iconName: original.iconName,
        imageUrl: original.imageUrl,
        order: (original.order || 0) + 1,
        description: original.description,
        isFeatured: original.isFeatured,
        proficiency: original.proficiency || 85,
      },
    });

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true, skill: duplicated };
  } catch (error: any) {
    console.error("Duplicate skill error:", error);
    return { success: false, error: "Gagal menduplikasi skill: " + error.message };
  }
}

export async function reorderSkillsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((skillId, index) =>
        prisma.skill.update({
          where: { id: skillId },
          data: { order: index },
        })
      )
    );

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder skills error:", error);
    return { success: false, error: "Gagal menyimpan urutan baru: " + error.message };
  }
}

export async function bulkDeleteSkillsAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada keahlian yang dipilih." };
    }

    await prisma.skill.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete skills error:", error);
    return {
      success: false,
      error: "Gagal menghapus keahlian terpilih: " + error.message,
    };
  }
}

export async function bulkToggleSkillFeaturedAction(ids: number[], isFeatured: boolean) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada keahlian yang dipilih." };
    }

    await prisma.skill.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        isFeatured,
      },
    });

    safeRevalidate(["/admin/skills", "/admin", "/"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk toggle skill featured error:", error);
    return {
      success: false,
      error: "Gagal memperbarui status keahlian terpilih: " + error.message,
    };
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
