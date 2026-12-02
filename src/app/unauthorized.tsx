import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";

export const metadata = {
  title: "401: Autentikasi Diperlukan | Horizon",
  description: "Otorisasi identitas diperlukan untuk membuka sumber daya ini.",
};

export default function Unauthorized() {
  return (
    <PortfolioShell showGradientWaves={false} showNoise={true} themeScheme="monochrome">
      <PortfolioErrorState type="401" statusCode="401" />
    </PortfolioShell>
  );
}
