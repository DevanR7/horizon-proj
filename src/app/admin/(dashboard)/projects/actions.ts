"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";

function validateOptionalUrlField(raw: string | null, label: string): { url: string | null; error?: string } {
  if (!raw) return { url: null };
  const cleaned = sanitizeUrl(raw, { allowRelative: true });
  if (!cleaned) {
    return {
      url: null,
      error: `${label} tidak valid. Gunakan protokol https://, http://, atau path internal /uploads/...`,
    };
  }
  return { url: cleaned };
}

export async function saveProjectAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const title = (formData.get("title") as string)?.trim();
  let slug = (formData.get("slug") as string)?.trim();
  const category = (formData.get("category") as string)?.trim() || null;
  const metricHighlight = (formData.get("metricHighlight") as string)?.trim() || null;
  const shortDesc = (formData.get("shortDesc") as string)?.trim();
  const rawFullDesc = (formData.get("fullDesc") as string)?.trim() || null;
  const fullDesc = rawFullDesc ? sanitizeHtml(rawFullDesc) : null;
  const techStack = (formData.get("techStack") as string)?.trim() || "";
  const rawDemoUrl = (formData.get("demoUrl") as string)?.trim() || null;
  const rawRepoUrl = (formData.get("repoUrl") as string)?.trim() || null;
  const rawVideoUrl = (formData.get("videoUrl") as string)?.trim() || null;
  const isFeatured = formData.get("isFeatured") === "on";
  const rawImageUrl = (formData.get("imageUrl") as string)?.trim() || null;

  if (!title || !shortDesc) {
    return { success: false, error: "Judul dan Deskripsi Singkat wajib diisi." };
  }

  const demoCheck = validateOptionalUrlField(rawDemoUrl, "URL Live Demo");
  if (demoCheck.error) return { success: false, error: demoCheck.error };
  const repoCheck = validateOptionalUrlField(rawRepoUrl, "URL Repositori");
  if (repoCheck.error) return { success: false, error: repoCheck.error };
  const videoCheck = validateOptionalUrlField(rawVideoUrl, "URL Video Demo");
  if (videoCheck.error) return { success: false, error: videoCheck.error };
  const imageCheck = validateOptionalUrlField(rawImageUrl, "URL Gambar Proyek");
  if (imageCheck.error) return { success: false, error: imageCheck.error };

  const demoUrl = demoCheck.url;
  const repoUrl = repoCheck.url;
  const videoUrl = videoCheck.url;
  const imageUrl = imageCheck.url;

  // Generate slug jika kosong
  if (!slug) {
    slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  try {
    await requireAdmin();
    let savedId = id;
    if (id) {
      // Update project
      await prisma.project.update({
        where: { id },
        data: {
          title,
          slug,
          category,
          metricHighlight,
          shortDesc,
          fullDesc,
          techStack,
          demoUrl,
          repoUrl,
          videoUrl,
          isFeatured,
        },
      });

      if (imageUrl) {
        // Cek apakah sudah ada image
        const existingImg = await prisma.projectImage.findFirst({ where: { projectId: id } });
        if (existingImg) {
          await prisma.projectImage.update({
            where: { id: existingImg.id },
            data: { imageUrl, isPrimary: true },
          });
        } else {
          await prisma.projectImage.create({
            data: { projectId: id, imageUrl, isPrimary: true },
          });
        }
      } else {
        // Hapus primary image jika user mengosongkan gambar
        await prisma.projectImage.deleteMany({
          where: { projectId: id, isPrimary: true },
        });
      }
    } else {
      // Create project baru
      const created = await prisma.project.create({
        data: {
          title,
          slug,
          category,
          metricHighlight,
          shortDesc,
          fullDesc,
          techStack,
          demoUrl,
          repoUrl,
          videoUrl,
          isFeatured,
        },
      });
      savedId = created.id;

      if (imageUrl) {
        await prisma.projectImage.create({
          data: {
            projectId: created.id,
            imageUrl,
            isPrimary: true,
          },
        });
      }
    }

    safeRevalidate([
      "/admin/projects",
      `/admin/projects/${savedId}`,
      "/admin",
      "/",
      "/projects",
    ]);
    return { success: true, id: savedId };
  } catch (error: any) {
    console.error("Save project error:", error);
    if (error.code === "P2002") {
      return { success: false, error: "Slug sudah digunakan oleh proyek lain. Gunakan slug yang unik." };
    }
    return { success: false, error: "Gagal menyimpan proyek: " + error.message };
  }
}

export async function deleteProjectAction(id: number) {
  try {
    await requireAdmin();
    const project = await prisma.project.findUnique({
      where: { id },
      include: { images: true },
    });

    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads") + path.sep;

    if (project?.images && project.images.length > 0) {
      for (const img of project.images) {
        if (img.imageUrl && img.imageUrl.startsWith("/uploads/")) {
          const resolvedPath = path.resolve(process.cwd(), "public", img.imageUrl.replace(/^\//, ""));
          // Prevent directory traversal & sibling prefix collision during file deletion
          if (resolvedPath.startsWith(uploadsRoot)) {
            try {
              if (fs.existsSync(resolvedPath)) {
                fs.unlinkSync(resolvedPath);
              }
            } catch (err) {
              console.error("Failed to delete project image file:", resolvedPath, err);
            }
          }
        }
      }
    }

    // Clean up uploaded demo video if stored locally
    if (project?.videoUrl && project.videoUrl.startsWith("/uploads/")) {
      const resolvedVideoPath = path.resolve(process.cwd(), "public", project.videoUrl.replace(/^\//, ""));
      if (resolvedVideoPath.startsWith(uploadsRoot)) {
        try {
          if (fs.existsSync(resolvedVideoPath)) {
            fs.unlinkSync(resolvedVideoPath);
          }
        } catch (err) {
          console.error("Failed to delete project video file:", resolvedVideoPath, err);
        }
      }
    }

    await prisma.project.delete({
      where: { id },
    });
    safeRevalidate(["/admin/projects", "/admin", "/", "/projects"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete project error:", error);
    return { success: false, error: "Gagal menghapus proyek: " + error.message };
  }
}

export async function bulkDeleteProjectsAction(ids: number[]) {
  if (!ids || ids.length === 0) {
    return { success: false, error: "Tidak ada proyek yang dipilih." };
  }

  try {
    await requireAdmin();
    const projects = await prisma.project.findMany({
      where: { id: { in: ids } },
      include: { images: true },
    });

    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads") + path.sep;

    for (const project of projects) {
      if (project.images && project.images.length > 0) {
        for (const img of project.images) {
          if (img.imageUrl && img.imageUrl.startsWith("/uploads/")) {
            const resolvedPath = path.resolve(process.cwd(), "public", img.imageUrl.replace(/^\//, ""));
            if (resolvedPath.startsWith(uploadsRoot)) {
              try {
                if (fs.existsSync(resolvedPath)) {
                  fs.unlinkSync(resolvedPath);
                }
              } catch (err) {
                console.error("Failed to delete project image file:", resolvedPath, err);
              }
            }
          }
        }
      }

      if (project.videoUrl && project.videoUrl.startsWith("/uploads/")) {
        const resolvedVideoPath = path.resolve(process.cwd(), "public", project.videoUrl.replace(/^\//, ""));
        if (resolvedVideoPath.startsWith(uploadsRoot)) {
          try {
            if (fs.existsSync(resolvedVideoPath)) {
              fs.unlinkSync(resolvedVideoPath);
            }
          } catch (err) {
            console.error("Failed to delete project video file:", resolvedVideoPath, err);
          }
        }
      }
    }

    // Delete associated images first to guarantee integrity
    await prisma.projectImage.deleteMany({
      where: { projectId: { in: ids } },
    });

    await prisma.project.deleteMany({
      where: { id: { in: ids } },
    });

    safeRevalidate(["/admin/projects", "/admin", "/", "/projects"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete projects error:", error);
    return { success: false, error: "Gagal menghapus beberapa proyek: " + error.message };
  }
}

export async function bulkToggleProjectFeaturedAction(ids: number[], isFeatured: boolean) {
  if (!ids || ids.length === 0) {
    return { success: false, error: "Tidak ada proyek yang dipilih." };
  }

  try {
    await requireAdmin();
    await prisma.project.updateMany({
      where: { id: { in: ids } },
      data: { isFeatured },
    });
    safeRevalidate(["/admin/projects", "/admin", "/", "/projects"]);
    return { success: true };
  } catch (error: any) {
    console.error("Bulk toggle featured projects error:", error);
    return { success: false, error: "Gagal mengubah status unggulan: " + error.message };
  }
}

export async function toggleProjectFeaturedAction(id: number, isFeatured: boolean) {
  try {
    await requireAdmin();
    await prisma.project.update({
      where: { id },
      data: { isFeatured },
    });
    safeRevalidate(["/admin/projects", "/admin", "/", "/projects"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle featured project error:", error);
    return { success: false, error: "Gagal mengubah status unggulan: " + error.message };
  }
}

export async function duplicateProjectAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.project.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!original) {
      return { success: false, error: "Proyek asli tidak ditemukan." };
    }

    const timestamp = Date.now().toString().slice(-4);
    const newTitle = `${original.title} (Salinan)`;
    const newSlug = `${original.slug}-copy-${timestamp}`;

    const duplicated = await prisma.project.create({
      data: {
        title: newTitle,
        slug: newSlug,
        category: original.category,
        metricHighlight: original.metricHighlight,
        shortDesc: original.shortDesc,
        fullDesc: original.fullDesc,
        techStack: original.techStack,
        demoUrl: original.demoUrl,
        repoUrl: original.repoUrl,
        videoUrl: original.videoUrl,
        isFeatured: false, // Default unfeatured
        order: original.order + 1,
      },
    });

    if (original.images.length > 0) {
      for (const img of original.images) {
        await prisma.projectImage.create({
          data: {
            projectId: duplicated.id,
            imageUrl: img.imageUrl,
            caption: img.caption,
            isPrimary: img.isPrimary,
          },
        });
      }
    }

    safeRevalidate(["/admin/projects", "/admin", "/", "/projects"]);
    return { success: true, project: duplicated };
  } catch (error: any) {
    console.error("Duplicate project error:", error);
    return { success: false, error: "Gagal menduplikasi proyek: " + error.message };
  }
}

export async function reorderProjectsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.project.update({
          where: { id },
          data: { order: index },
        })
      )
    );
    safeRevalidate(["/admin/projects", "/admin", "/", "/projects"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder projects error:", error);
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

