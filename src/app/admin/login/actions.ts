"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";

export async function loginAdminAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const remember = formData.get("remember") === "on";

  if (!email || !password) {
    return { success: false, error: "Identifier dan Secret Key wajib diisi." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return { success: false, error: "Akses ditolak: Identifier tidak terdaftar." };
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return { success: false, error: "Akses ditolak: Secret Key tidak cocok." };
    }

    await createSession(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      remember
    );

    return { success: true };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "Terjadi kesalahan sistem saat verifikasi enklave." };
  }
}
