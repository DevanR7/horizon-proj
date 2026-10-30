import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { ProfileEditClient } from "./ProfileEditClient";
import { LoadingSpinner } from "@/components/ui/Loading";

export const dynamic = "force-dynamic";

export default async function AdminProfileEditPage() {
  const profile = await getProfile();

  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex items-center justify-center">
          <LoadingSpinner size="lg" label="Memuat editor profil..." />
        </div>
      }
    >
      <ProfileEditClient profile={profile} />
    </Suspense>
  );
}
