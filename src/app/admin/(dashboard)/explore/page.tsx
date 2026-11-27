import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ExploreClient } from "./ExploreClient";
import { ExploreCardItem } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kartu Eksplorasi Modular Beranda | Horizon Admin",
  description: "Kelola kartu navigasi modular bento 3D di halaman beranda.",
};

export default async function ExploreAdminPage() {
  const rawCards = await prisma.exploreCard.findMany({
    orderBy: { order: "asc" },
  });
  const cards = rawCards as unknown as ExploreCardItem[];

  return <ExploreClient initialCards={cards} />;
}
