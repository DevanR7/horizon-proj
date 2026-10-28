"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function sendMessageAction(
  data: FormData | { name: string; email: string; subject?: string | null; message: string }
) {
  let name = "";
  let email = "";
  let subject: string | null = null;
  let message = "";

  if (data instanceof FormData) {
    name = (data.get("name") as string)?.trim() || "";
    email = (data.get("email") as string)?.trim() || "";
    subject = (data.get("subject") as string)?.trim() || null;
    message = (data.get("message") as string)?.trim() || "";
  } else {
    name = data.name?.trim() || "";
    email = data.email?.trim() || "";
    subject = data.subject?.trim() || null;
    message = data.message?.trim() || "";
  }

  if (!name || !email || !message) {
    return { success: false, error: "Nama, email, dan pesan wajib diisi." };
  }

  // Validasi format email sederhana
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: "Format alamat email tidak valid." };
  }

  try {
    await prisma.message.create({
      data: {
        name,
        email,
        subject,
        message,
      },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Send message error:", error);
    return { success: false, error: "Gagal mengirim pesan: " + error.message };
  }
}

export async function markAsReadAction(id: number, isRead: boolean) {
  try {
    await requireAdmin();
    await prisma.message.update({
      where: { id },
      data: { isRead },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark read error:", error);
    return { success: false, error: "Gagal memperbarui status: " + error.message };
  }
}

export async function deleteMessageAction(id: number) {
  try {
    await requireAdmin();
    await prisma.message.delete({
      where: { id },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete message error:", error);
    return { success: false, error: "Gagal menghapus pesan: " + error.message };
  }
}

export async function markAllAsReadAction() {
  try {
    await requireAdmin();
    await prisma.message.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark all as read error:", error);
    return { success: false, error: "Gagal menandai semua pesan: " + error.message };
  }
}

export async function deleteMultipleMessagesAction(ids: number[]) {
  if (!ids || ids.length === 0) return { success: true };
  try {
    await requireAdmin();
    await prisma.message.deleteMany({
      where: { id: { in: ids } },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete multiple messages error:", error);
    return { success: false, error: "Gagal menghapus pesan: " + error.message };
  }
}

export async function markMultipleAsReadAction(ids: number[]) {
  if (!ids || ids.length === 0) return { success: true };
  try {
    await requireAdmin();
    await prisma.message.updateMany({
      where: { id: { in: ids } },
      data: { isRead: true },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark multiple as read error:", error);
    return { success: false, error: "Gagal memperbarui status pesan: " + error.message };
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

