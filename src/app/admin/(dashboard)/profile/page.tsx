import prisma from "@/lib/prisma";
import { getPageHeader } from "@/lib/page-headers";
import { ProfileOverviewClient } from "./ProfileOverviewClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil",
};

export default async function AdminProfilePage() {
  const [profile, aboutHeader] = await Promise.all([
    prisma.profile.findFirst(),
    getPageHeader("about"),
  ]);

  return (
    <ProfileOverviewClient
      profile={profile}
      initialAboutHeader={aboutHeader}
    />
  );
}
