import { PrismaClient, ExperienceType, EmploymentType } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Memulai seeding database...");

  // 1. Buat Akun Admin Awal dengan kata sandi aman (tanpa sandi lemah default di produksi)
  const seedEmail = process.env.SEED_ADMIN_EMAIL?.trim() || "admin@portfolio.com";
  const configuredSeedPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (process.env.NODE_ENV === "production" && (!configuredSeedPassword || configuredSeedPassword.length < 12)) {
    throw new Error(
      "SECURITY BLOCK: Di mode produksi, SEED_ADMIN_PASSWORD minimal 12 karakter wajib dikonfigurasi sebelum menjalankan seed!"
    );
  }

  const generatedRandomPassword = crypto.randomBytes(12).toString("base64url");
  const initialPassword = configuredSeedPassword || generatedRandomPassword;
  const hashedPassword = await bcrypt.hash(initialPassword, 10);

  const existingAdmin = await prisma.user.findUnique({
    where: { email: seedEmail },
  });

  if (!existingAdmin) {
    const admin = await prisma.user.create({
      data: {
        email: seedEmail,
        password: hashedPassword,
        name: "Administrator",
        role: "ADMIN",
      },
    });
    console.log("✅ Admin user created:", admin.email);
    if (!configuredSeedPassword) {
      console.log(`🔑 Generated one-time initial password: ${initialPassword}`);
    }
  } else {
    console.log("✅ Admin user already exists (password preserved):", existingAdmin.email);
  }

  // 2. Buat Profil Default
  const profileCount = await prisma.profile.count();
  if (profileCount === 0) {
    await prisma.profile.create({
      data: {
        name: "Project Horizon Arc",
        title: "Full-Stack Web Developer",
        bio: "Full-stack developer spesialis Laravel, Vue, Inertia, dan Next.js dengan pengalaman membangun aplikasi bisnis dan web modern.",
        heroDesc: "Membangun sistem web yang elegan, cepat, dan teruji.",
        email: "contact@portfolio.com",
        location: "Indonesia",
        githubUrl: "https://github.com",
        linkedinUrl: "https://linkedin.com",
      },
    });
    console.log("✅ Default profile created");
  }

  // 3. Buat Contoh Experience (CV)
  const expCount = await prisma.experience.count();
  if (expCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          type: ExperienceType.WORK,
          employmentType: EmploymentType.FULL_TIME,
          position: "Full-Stack Developer",
          institution: "UD. Trois Dinamika",
          location: "Indonesia",
          startDate: new Date("2023-01-01"),
          isCurrent: true,
          description: "Mengembangkan sistem ERP berbasis Laravel, Vue.js, dan Inertia untuk operasional manufaktur.",
          order: 1,
        },
        {
          type: ExperienceType.EDUCATION,
          position: "S1 Teknik Informatika",
          institution: "Universitas",
          startDate: new Date("2019-09-01"),
          endDate: new Date("2023-08-01"),
          isCurrent: false,
          description: "Fokus pada Rekayasa Perangkat Lunak dan Arsitektur Web.",
          order: 2,
        },
      ],
    });
    console.log("✅ Default experiences created");
  }

  // 4. Buat Contoh Project
  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    await prisma.project.create({
      data: {
        slug: "erp-trois-dinamika",
        title: "ERP System - UD. Trois Dinamika",
        shortDesc: "Sistem Enterprise Resource Planning berbasis Laravel, Vue.js, dan Inertia.",
        fullDesc: "Sistem ERP terintegrasi untuk mengelola inventory, pengadaan, dan pelaporan keuangan perusahaan.",
        demoUrl: "https://example.com/demo",
        techStack: "Laravel, Vue, Inertia, Tailwind CSS, MySQL",
        isFeatured: true,
        order: 1,
      },
    });
    console.log("✅ Default sample project created");
  }

  console.log("🎉 Seeding selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding gagal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
