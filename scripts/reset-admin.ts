import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function resetAdmin() {
  const args = process.argv.slice(2);
  const newEmail = args[0]?.trim().toLowerCase() || "admin@portfolio.com";
  const providedPassword = args[1]?.trim();
  const newPassword = providedPassword || crypto.randomBytes(12).toString("base64url");

  if (newPassword.length < 8) {
    console.error("❌ Kata sandi baru minimal harus 8 karakter.");
    process.exit(1);
  }

  console.log("\n🔐 Mengatur Ulang Kredensial Admin...");
  console.log(`📧 Target Email: ${newEmail}`);
  console.log(
    providedPassword
      ? "🔑 Menggunakan kata sandi dari argumen CLI."
      : "🔑 Menghasilkan kata sandi acak kriptografis baru."
  );

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Cari user admin yang ada terlebih dahulu
    const existingAdmin = await prisma.user.findFirst({
      where: { role: "ADMIN" },
    });

    if (existingAdmin) {
      const updated = await prisma.user.update({
        where: { id: existingAdmin.id },
        data: {
          email: newEmail,
          password: hashedPassword,
          tokenVersion: { increment: 1 },
        },
      });
      console.log("\n✅ BERHASIL: Kredensial admin berhasil diperbarui!");
      console.log(`   ID: ${updated.id}`);
      console.log(`   Email Login: ${updated.email}`);
    } else {
      const created = await prisma.user.create({
        data: {
          name: "Administrator",
          email: newEmail,
          password: hashedPassword,
          role: "ADMIN",
        },
      });
      console.log("\n✅ BERHASIL: Akun admin baru berhasil dibuat!");
      console.log(`   ID: ${created.id}`);
      console.log(`   Email Login: ${created.email}`);
    }

    console.log("\n💡 Anda sekarang dapat login di http://localhost:3000/admin/login dengan:");
    console.log(`   - Email   : ${newEmail}`);
    console.log(`   - Password: ${newPassword}\n`);
  } catch (error) {
    console.error("❌ Gagal memperbarui kredensial:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

resetAdmin();
