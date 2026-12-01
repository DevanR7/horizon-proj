import { getProfile } from "@/lib/profile";
import { getPageHeader } from "@/lib/page-headers";
import { getVerifiedSession } from "@/lib/auth";
import { ProfileOverviewClient } from "./ProfileOverviewClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil",
};

export default async function AdminProfilePage() {
  const [profile, aboutHeader, session] = await Promise.all([
    getProfile(),
    getPageHeader("about"),
    getVerifiedSession(),
  ]);

  return (
    <ProfileOverviewClient
      profile={profile}
      initialAboutHeader={aboutHeader}
      adminEmail={session?.email}
      adminName={session?.name ?? null}
      adminAvatarUrl={session?.avatarUrl ?? null}
    />
  );
}
