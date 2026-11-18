"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireAdmin, revokeUserSessions, createSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";
import { getClientIp, checkRateLimit, recordFailedAttempt, resetRateLimit } from "@/lib/rate-limit";
import {
  generateTwoFactorSetup,
  verifyTwoFactorCode,
} from "@/lib/two-factor";

/**
 * Tambah Akun Administrator Baru.
 */
export async function createAdminUserAction(formData: FormData) {
  const currentSession = await requireAdmin();
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = (formData.get("password") as string)?.trim();
  const role = (formData.get("role") as string) || "ADMIN";

  if (!email || !password) {
    return { success: false, error: "Email dan kata sandi wajib diisi." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: "Format email tidak valid." };
  }

  if (password.length < 8) {
    return { success: false, error: "Kata sandi minimal harus 8 karakter." };
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return { success: false, error: "Pengguna dengan email ini sudah terdaftar." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name: name || null,
        email,
        password: hashedPassword,
        role,
        tokenVersion: 1,
        twoFactorEnabled: false,
      },
    });

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);
    const userAgent = headerStore.get("user-agent") || "Unknown";

    await recordAuditLog({
      action: "USER_CREATED",
      email: currentSession.email,
      userId: currentSession.userId,
      ipAddress: clientIp,
      userAgent,
      details: `Created new admin user: ${email} (${name || "No name"})`,
    });

    revalidatePath("/admin/users");
    return { success: true, user: { id: newUser.id, email: newUser.email, name: newUser.name } };
  } catch (error: any) {
    console.error("Create user error:", error);
    return { success: false, error: "Gagal membuat pengguna baru: " + error.message };
  }
}

/**
 * Perbarui Data Akun Administrator (Nama, Email, dan/atau Password).
 */
export async function updateAdminUserAction(formData: FormData) {
  const currentSession = await requireAdmin();
  const targetIdStr = formData.get("id") as string;
  const targetUserId = parseInt(targetIdStr, 10);
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = (formData.get("password") as string)?.trim();

  if (isNaN(targetUserId)) {
    return { success: false, error: "ID pengguna tidak valid." };
  }

  if (!email) {
    return { success: false, error: "Alamat email wajib diisi." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: "Format email tidak valid." };
  }

  if (password && password.length < 8) {
    return { success: false, error: "Kata sandi baru minimal harus 8 karakter." };
  }

  try {
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return { success: false, error: "Pengguna tidak ditemukan." };
    }

    // Check if email is already taken by another user
    if (email !== targetUser.email.toLowerCase()) {
      const existing = await prisma.user.findUnique({
        where: { email },
      });
      if (existing && existing.id !== targetUserId) {
        return { success: false, error: "Alamat email ini sudah digunakan oleh akun lain." };
      }
    }

    const updateData: {
      name: string | null;
      email: string;
      password?: string;
    } = {
      name: name || null,
      email,
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: {
        ...updateData,
        ...(password ? { tokenVersion: { increment: 1 } } : {}),
      },
    });

    // Jika yang diubah adalah akun admin yang sedang login saat ini, perbarui sesi aktifnya
    if (password && targetUserId === currentSession.userId) {
      await createSession({
        userId: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        tokenVersion: updatedUser.tokenVersion,
      });
    }

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);
    const userAgent = headerStore.get("user-agent") || "Unknown";

    await recordAuditLog({
      action: password ? "PASSWORD_CHANGE" : "USER_UPDATED",
      email: currentSession.email,
      userId: currentSession.userId,
      ipAddress: clientIp,
      userAgent,
      details: `Updated admin user #${targetUserId}: ${email} (${name || "No name"})${password ? " [Password updated]" : ""}`,
    });

    revalidatePath("/admin/users");
    return {
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        twoFactorEnabled: updatedUser.twoFactorEnabled,
        tokenVersion: updatedUser.tokenVersion,
        createdAt: updatedUser.createdAt.toISOString(),
      },
    };
  } catch (error: any) {
    console.error("Update user error:", error);
    return { success: false, error: "Gagal memperbarui pengguna: " + error.message };
  }
}

/**
 * Hapus Akun Administrator.
 */
export async function deleteAdminUserAction(targetUserId: number) {
  const currentSession = await requireAdmin();

  if (currentSession.userId === targetUserId) {
    return { success: false, error: "Anda tidak dapat menghapus akun Anda sendiri." };
  }

  try {
    const adminCount = await prisma.user.count({
      where: { role: "ADMIN" },
    });

    if (adminCount <= 1) {
      return { success: false, error: "Tidak dapat menghapus admin terakhir pada sistem." };
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return { success: false, error: "Pengguna tidak ditemukan." };
    }

    await prisma.user.delete({
      where: { id: targetUserId },
    });

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);
    const userAgent = headerStore.get("user-agent") || "Unknown";

    await recordAuditLog({
      action: "USER_DELETED",
      email: currentSession.email,
      userId: currentSession.userId,
      ipAddress: clientIp,
      userAgent,
      details: `Deleted admin account: ${targetUser.email}`,
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    console.error("Delete user error:", error);
    return { success: false, error: "Gagal menghapus pengguna: " + error.message };
  }
}

/**
 * Cabut Seluruh Sesi Aktif Akun Tertentu.
 */
export async function revokeUserSessionsAction(targetUserId: number) {
  const currentSession = await requireAdmin();

  try {
    await revokeUserSessions(targetUserId);

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);

    await recordAuditLog({
      action: "SESSION_REVOKED",
      email: currentSession.email,
      userId: currentSession.userId,
      ipAddress: clientIp,
      details: `Revoked all active sessions for User ID #${targetUserId}`,
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: "Gagal mencabut sesi: " + error.message };
  }
}

/**
 * Mulai Inisialisasi Setup 2FA untuk Admin Saat Ini.
 */
export async function setupMy2FAAction() {
  const currentSession = await requireAdmin();

  try {
    const user = await prisma.user.findUnique({
      where: { id: currentSession.userId },
      select: { email: true, name: true, twoFactorEnabled: true },
    });

    if (!user) {
      return { success: false, error: "Pengguna tidak ditemukan." };
    }

    const displayName =
      user.name && user.name !== "Administrator" ? user.name : "Devan";

    const setupData = await generateTwoFactorSetup(
      user.email,
      displayName
    );
    return {
      success: true,
      setupData,
      alreadyEnabled: user.twoFactorEnabled,
    };
  } catch (error: any) {
    console.error("Setup 2FA error:", error);
    return { success: false, error: "Gagal menyiapkan 2FA: " + error.message };
  }
}

/**
 * Konfirmasi dan Aktifkan 2FA dengan Kode Verifikasi 6 Digit.
 */
export async function confirmMy2FAAction(secret: string, token: string) {
  const currentSession = await requireAdmin();

  if (!secret || !token || token.length !== 6) {
    return { success: false, error: "Secret atau token verifikasi 6-digit tidak valid." };
  }

  const isValid = verifyTwoFactorCode(secret, token);
  if (!isValid) {
    return {
      success: false,
      error: "Kode autentikasi 6-digit tidak sesuai. Pastikan jam perangkat Anda akurat.",
    };
  }

  try {
    await prisma.user.update({
      where: { id: currentSession.userId },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      },
    });

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);

    await recordAuditLog({
      action: "TWO_FACTOR_ENABLED",
      email: currentSession.email,
      userId: currentSession.userId,
      ipAddress: clientIp,
      details: "Two-Factor Authentication (2FA) successfully activated",
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: "Gagal mengaktifkan 2FA: " + error.message };
  }
}

/**
 * Nonaktifkan 2FA untuk Admin Saat Ini (Wajib Konfirmasi Password).
 */
export async function disableMy2FAAction(password: string) {
  const currentSession = await requireAdmin();

  if (!password) {
    return { success: false, error: "Kata sandi wajib diisi untuk menonaktifkan 2FA." };
  }

  // Rate Limiting: Maksimal 5 percobaan verifikasi kata sandi per 15 menit
  const rateLimitKey = `disable_2fa:${currentSession.userId}`;
  const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
  if (!rateCheck.allowed) {
    const minutesLeft = Math.ceil(rateCheck.retryAfterSeconds / 60);
    return {
      success: false,
      error: `Terlalu banyak percobaan kata sandi salah. Penonaktifan 2FA ditangguhkan selama ${minutesLeft} menit.`,
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: currentSession.userId },
    });

    if (!user) {
      return { success: false, error: "Pengguna tidak ditemukan." };
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      recordFailedAttempt(rateLimitKey);
      const remaining = rateCheck.remainingAttempts - 1;
      const warningText = remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";
      return { success: false, error: `Kata sandi yang Anda masukkan salah.${warningText}` };
    }

    resetRateLimit(rateLimitKey);

    await prisma.user.update({
      where: { id: currentSession.userId },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      },
    });

    const headerStore = await headers();
    const clientIp = getClientIp(headerStore);

    await recordAuditLog({
      action: "TWO_FACTOR_DISABLED",
      email: currentSession.email,
      userId: currentSession.userId,
      ipAddress: clientIp,
      details: "Two-Factor Authentication (2FA) disabled",
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: "Gagal menonaktifkan 2FA: " + error.message };
  }
}

