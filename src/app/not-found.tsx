import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { PublicErrorFrame } from "@/components/portfolio/PublicErrorFrame";
import { NotFoundView } from "@/components/portfolio/NotFoundView";
import { getProfile } from "@/lib/profile";

export const metadata = {
  title: "404: Halaman Tidak Ditemukan",
  description: "Rute yang Anda tuju tidak ditemukan atau telah dipindahkan.",
};

export default async function NotFound() {
  // Verify DB availability via cached getProfile so 404 stays resilient even during DB outages
  let hasShellData = true;
  try {
    await getProfile();
  } catch {
    hasShellData = false;
  }

  if (!hasShellData) {
    return (
      <PublicErrorFrame>
        <NotFoundView />
      </PublicErrorFrame>
    );
  }

  return (
    <PortfolioShell showGradientWaves={false} themeScheme="monochrome">
      <NotFoundView />
    </PortfolioShell>
  );
}
