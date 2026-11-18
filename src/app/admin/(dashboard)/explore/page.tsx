import { Metadata } from "next";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { ExploreClient } from "./ExploreClient";
import { ExploreCardItem } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kartu Eksplorasi Modular Beranda | Horizon Admin",
  description: "Kelola kartu navigasi modular bento 3D di halaman beranda.",
};

export default async function ExploreAdminPage() {
  let cards: ExploreCardItem[] = [];
  try {
    const rawCards = await withPrismaRetry(() =>
      prisma.exploreCard.findMany({
        orderBy: { order: "asc" },
      })
    );
    cards = rawCards as unknown as ExploreCardItem[];
  } catch (err) {
    console.error("[ExploreAdminPage] Failed to fetch cards:", err);
    cards = [];
  }

  return <ExploreClient initialCards={cards} />;
}
