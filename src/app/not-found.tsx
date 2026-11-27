import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { NotFoundView } from "@/components/portfolio/NotFoundView";

export const metadata = {
  title: "404 Not Found",
  description: "The requested route does not exist or has been relocated.",
};

export default function NotFound() {
  return (
    <PortfolioShell showGradientWaves={false} themeScheme="monochrome">
      <NotFoundView />
    </PortfolioShell>
  );
}
