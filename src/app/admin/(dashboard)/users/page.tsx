import prisma, { withPrismaRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { UsersClient } from "./UsersClient";
import type { Metadata } from "next";
import type { UserItem, AuditLogItem } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengelola & Keamanan 2FA | Horizon Admin",
};

export default async function AdminUsersPage() {
  const session = await requireAdmin();

  const [users, auditLogs, auditLogsTotal] = await Promise.all([
    withPrismaRetry(() =>
      prisma.user.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          tokenVersion: true,
          twoFactorEnabled: true,
          createdAt: true,
        },
      })
    ),
    withPrismaRetry(() =>
      prisma.adminAuditLog.findMany({
        take: 25,
        orderBy: { createdAt: "desc" },
      })
    ),
    withPrismaRetry(() => prisma.adminAuditLog.count()),
  ]);

  const formattedUsers: UserItem[] = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  const formattedAuditLogs: AuditLogItem[] = auditLogs.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  }));

  const isRecoveryEnabled =
    process.env.ADMIN_RECOVERY_ENABLED === "true" ||
    process.env.ENABLE_ADMIN_RECOVERY === "true";

  return (
    <UsersClient
      initialUsers={formattedUsers}
      currentUserId={session.userId}
      currentUserEmail={session.email}
      hasMasterRecoveryKey={Boolean(
        process.env.RECOVERY_MASTER_KEY &&
          process.env.RECOVERY_MASTER_KEY.trim().length > 0
      )}
      isRecoveryEnabled={isRecoveryEnabled}
      initialAuditLogs={formattedAuditLogs}
      totalAuditLogsCount={auditLogsTotal}
    />
  );
}

