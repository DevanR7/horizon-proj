import prisma, { withPrismaRetry } from "@/lib/prisma";
import { getPageHeader } from "@/lib/page-headers";
import { MessagesClient } from "./MessagesClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesan & Kontak",
};

export default async function AdminMessagesPage() {
  let messages: any[] = [];
  let contactHeader: any = null;

  try {
    const [fetchedMessages, header] = await Promise.all([
      withPrismaRetry(() =>
        prisma.message.findMany({
          orderBy: { createdAt: "desc" },
        })
      ),
      getPageHeader("contact"),
    ]);
    messages = fetchedMessages;
    contactHeader = header;
  } catch (err) {
    console.error("[AdminMessagesPage] Failed to fetch messages:", err);
  }

  return (
    <MessagesClient
      initialMessages={messages}
      initialContactHeader={contactHeader}
    />
  );
}
