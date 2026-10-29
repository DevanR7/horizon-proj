import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { UsersClient } from "./UsersClient";
import type { Metadata } from "next";
import type { UserItem } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengelola & Keamanan 2FA | Horizon Admin",
};

export default async function AdminUsersPage() {
  const session = await requireAdmin();

  const users = await prisma.user.findMany({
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
  });

  const formattedUsers: UserItem[] = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <UsersClient
      initialUsers={formattedUsers}
      currentUserId={session.userId}
      currentUserEmail={session.email}
    />
  );
}

