import { permanentRedirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function ActivitiesRedirectPage() {
  permanentRedirect("/experience?tab=organization");
}
