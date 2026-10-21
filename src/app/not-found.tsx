import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";

export const metadata = {
  title: "404 - Page Not Found | Horizon",
  description: "The requested route does not exist or has been relocated.",
};

export default function NotFound() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <PortfolioErrorState type="404" />
    </PortfolioShell>
  );
}
