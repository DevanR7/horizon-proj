import type { Metadata } from "next";
import { redirect } from "next/navigation";
import prisma, { isTransientPrismaError } from "@/lib/prisma";
import { getSession, getVerifiedSession, type SessionPayload } from "@/lib/auth";
import { getProfile } from "@/lib/profile";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { AdminErrorState } from "@/components/admin/AdminErrorState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    template: "%s | Horizon Admin",
    default: "Dashboard | Horizon Admin",
  },
  description: "Project Horizon CMS & Portfolio Management Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. Verifikasi sesi administrator dan tokenVersion di database.
  // Jika database sedang putus sesaat, jangan hapus cookie sesi: tampilkan kartu pemulihan di dalam shell admin.
  let session: SessionPayload | null = null;
  let dbUnavailableError: (Error & { digest?: string }) | null = null;

  try {
    session = await getVerifiedSession();
  } catch (err) {
    if (isTransientPrismaError(err)) {
      const jwtFallback = await getSession();
      if (!jwtFallback || jwtFallback.role !== "ADMIN") {
        redirect("/admin/login?session_expired=1");
      }
      session = jwtFallback;
      dbUnavailableError =
        err instanceof Error
          ? err
          : new Error("Koneksi ke server database sedang tidak tersedia.");
    } else {
      throw err;
    }
  }

  if (!session || session.role !== "ADMIN") {
    redirect("/admin/login?session_expired=1");
  }

  if (dbUnavailableError) {
    return (
      <AdminLayoutShell
        adminEmail={session.email || "admin@portfolio.com"}
        adminName="Principal Admin"
        avatarUrl={null}
        unreadCount={0}
        appVersion="v1.0.0"
        recentNotifications={[]}
      >
        <AdminErrorState type="database" error={dbUnavailableError} />
      </AdminLayoutShell>
    );
  }

  let unreadMessagesCount = 0;
  let profile: Awaited<ReturnType<typeof getProfile>> = null;
  let recentMessages: Array<{
    id: number;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    isRead: boolean;
    createdAt: Date;
  }> = [];

  try {
    const [unread, prof, messages] = await Promise.all([
      prisma.message.count({ where: { isRead: false } }),
      getProfile(),
      prisma.message.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
    ]);
    unreadMessagesCount = unread;
    profile = prof;
    recentMessages = messages;
  } catch (dbErr) {
    console.warn(
      "[AdminDashboardLayout] Gangguan koneksi DB pada metadata header, memakai info profil default:",
      dbErr
    );
  }

  return (
    <AdminLayoutShell
      adminEmail={session.email || profile?.email || "admin@portfolio.com"}
      adminName={session.name || profile?.name || "Principal Admin"}
      avatarUrl={session.avatarUrl ?? null}
      unreadCount={unreadMessagesCount}
      appVersion={profile?.appVersion || "v1.0.0"}
      recentNotifications={recentMessages.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        isRead: m.isRead,
        createdAt: m.createdAt.toISOString(),
      }))}
    >
      {children}
    </AdminLayoutShell>
  );
}
