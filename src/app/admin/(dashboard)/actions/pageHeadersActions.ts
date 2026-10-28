"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { requireAdmin } from "@/lib/auth";

export async function updatePageHeaderAction(data: PageHeaderItem) {
  try {
    await requireAdmin();
    const pageKey = data.pageKey;
    if (!pageKey) throw new Error("pageKey is required");

    const payload = {
      tag: data.tag?.trim() || null,
      tagId: data.tagId?.trim() || null,
      heading: data.heading?.trim() || null,
      headingId: data.headingId?.trim() || null,
      subheading: data.subheading?.trim() || null,
      subheadingId: data.subheadingId?.trim() || null,
      badge: data.badge?.trim() || null,
      badgeId: data.badgeId?.trim() || null,
    };

    const updated = await prisma.pageHeader.upsert({
      where: { pageKey },
      update: payload,
      create: {
        pageKey,
        ...payload,
      },
    });

    // Revalidate relevant public and admin paths
    const publicPath = pageKey === "case-studies" || pageKey === "projects" ? "/projects" : `/${pageKey}`;
    try {
      revalidatePath(publicPath);
      revalidatePath("/projects");
      revalidatePath("/case-studies");
      revalidatePath("/");
      revalidatePath("/admin/pillars-process");
      revalidatePath("/admin/projects");
      revalidatePath("/admin/experience");
      revalidatePath("/admin/profile");
    } catch {}

    return { success: true, data: updated };
  } catch (error: any) {
    console.error("updatePageHeaderAction error:", error);
    return { success: false, error: error.message || "Gagal memperbarui header halaman." };
  }
}
