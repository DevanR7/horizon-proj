import prisma from "@/lib/prisma";
import { SocialClient } from "./SocialClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Social Media & Presence | Horizon Admin",
  description: "Kelola seluruh kanal sosial media, profil pengembang, GitHub telemetry, dan Discord Lanyard Rich Presence.",
};

export default async function AdminSocialPage() {
  const profile = await prisma.profile.findFirst().catch(() => null);

  return <SocialClient initialProfile={profile as any} />;
}
