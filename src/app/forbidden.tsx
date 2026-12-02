import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";

export const metadata = {
  title: "403: Akses Dibatasi | Horizon",
  description: "Arsip ini dilindungi oleh otorisasi khusus atau kebijakan keamanan.",
};

export default function Forbidden() {
  return (
    <PortfolioShell showGradientWaves={false} showNoise={true} themeScheme="monochrome">
      <PortfolioErrorState type="403" statusCode="403" />
    </PortfolioShell>
  );
}
