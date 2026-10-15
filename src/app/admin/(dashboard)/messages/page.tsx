import prisma from "@/lib/prisma";
import { MessagesClient } from "./MessagesClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesan",
};

export default async function AdminMessagesPage() {
  const messages = await prisma.message.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <MessagesClient initialMessages={messages} />;
}
