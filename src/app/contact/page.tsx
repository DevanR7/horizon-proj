import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ContactSection } from "./components";
import { getPageHeader } from "@/lib/page-headers";

export const revalidate = 60;

export const metadata = {
  title: "Contact & Advisory | Horizon",
  description: "Get in touch for systems architecture consulting, advisory, or direct project inquiries.",
};

export default async function ContactPage() {
  const [profile, pageHeader] = await Promise.all([
    getProfile(),
    getPageHeader("contact"),
  ]);

  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16">
        <ContactSection
          header={pageHeader}
          name={profile?.name}
          title={profile?.title}
          avatarUrl={profile?.avatarUrl}
          email={profile?.email}
          location={profile?.location}
          githubUrl={profile?.githubUrl}
          githubUsername={profile?.githubUsername}
          linkedinUrl={profile?.linkedinUrl}
          socialLinks={profile?.socialLinks}
          pgpKey={profile?.pgpKey}
          matrixHandle={profile?.matrixHandle}
          phone={profile?.phone}
          discordUserId={profile?.discordUserId}
          availability={profile?.availability}
        />
      </div>
    </PortfolioShell>
  );
}
