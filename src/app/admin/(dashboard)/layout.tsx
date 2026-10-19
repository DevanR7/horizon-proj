import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";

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
  let session = null;
  let unreadMessagesCount = 0;
  let profile: any = null;
  let recentMessages: any[] = [];

  try {
    session = await getSession();
  } catch (err) {
    console.warn("[AdminDashboardLayout] Failed to read admin session:", err);
  }

  try {
    const [unread, prof, messages] = await Promise.all([
      prisma.message.count({ where: { isRead: false } }),
      prisma.profile.findFirst(),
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
      "[AdminDashboardLayout] Transient DB connection issue, using default profile info:",
      dbErr
    );
  }

  return (
    <AdminLayoutShell
      adminEmail={session?.email || profile?.email || "admin@portfolio.com"}
      adminName={profile?.name || "Principal Admin"}
      avatarUrl={profile?.avatarUrl || null}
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
