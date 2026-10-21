import prisma from "@/lib/prisma";
import { getPageHeader } from "@/lib/page-headers";
import { MessagesClient } from "./MessagesClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesan & Kontak",
};

export default async function AdminMessagesPage() {
  const [messages, contactHeader] = await Promise.all([
    prisma.message.findMany({
      orderBy: { createdAt: "desc" },
    }),
    getPageHeader("contact"),
  ]);

  return (
    <MessagesClient
      initialMessages={messages}
      initialContactHeader={contactHeader}
    />
  );
}
