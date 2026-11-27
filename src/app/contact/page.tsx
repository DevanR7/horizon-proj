import prisma, { isBuildPhase } from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ContactSection } from "./components";
import { getPageHeader } from "@/lib/page-headers";
import { stripHtml } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata() {
  try {
    const pageHeader = await getPageHeader("contact");
    return {
      title: "Contact",
      description:
        stripHtml(pageHeader.subheading) ||
        "Get in touch for technical leadership roles, systems architecture consulting, or direct engineering collaboration.",
      openGraph: {
        title: "Horizon | Contact",
        description:
          stripHtml(pageHeader.subheading) ||
          "Get in touch for technical leadership roles, systems architecture consulting, or direct engineering collaboration.",
      },
    };
  } catch {
    return {
      title: "Contact",
      description:
        "Get in touch for technical leadership roles, systems architecture consulting, or direct engineering collaboration.",
      openGraph: {
        title: "Horizon | Contact",
        description:
          "Get in touch for technical leadership roles, systems architecture consulting, or direct engineering collaboration.",
      },
    };
  }
}

export default async function ContactPage() {
  const [profile, pageHeader, dbFaqs] = await Promise.all([
    getProfile(),
    getPageHeader("contact"),
    (async () => {
      try {
        return await prisma.faqItem.findMany({
          where: { isPublished: true },
          orderBy: { order: "asc" },
        });
      } catch (error) {
        if (isBuildPhase()) {
          console.warn("[ContactPage] Database unavailable during build:", error);
          return [];
        }
        throw error;
      }
    })(),
  ]);

  return (
    <PortfolioShell showParticles={true} showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-14">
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
          phone={profile?.phone}
          discordUserId={profile?.discordUserId}
          matrixHandle={profile?.matrixHandle}
          appEnvironment={profile?.appEnvironment}
          appNode={profile?.appNode}
          pgpKey={profile?.pgpKey}
          bio={profile?.bio}
          heroDesc={profile?.heroDesc}
          dbFaqs={dbFaqs}
        />
      </div>
    </PortfolioShell>
  );
}
