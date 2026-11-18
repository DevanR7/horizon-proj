import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { ProfileEditClient } from "./ProfileEditClient";
import { LoadingSkeleton } from "@/components/ui/Loading";

export const dynamic = "force-dynamic";

function ProfileEditSkeleton() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto select-none animate-fadeIn pb-16">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-24 rounded-xl" />
          <div className="h-4 w-px bg-zinc-200 dark:bg-[#27272a]" />
          <div className="space-y-1">
            <LoadingSkeleton className="h-6 w-44 rounded-lg" />
            <LoadingSkeleton className="h-3.5 w-64 rounded-md" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LoadingSkeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      {/* Main Grid: Left Tabs + Form & Right Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Tabs & Form Card */}
        <div className="lg:col-span-8 space-y-6">
          <LoadingSkeleton className="h-10 w-72 rounded-xl" />

          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-5">
            {/* Avatar Uploader Shimmer */}
            <div className="flex items-center gap-4 pb-4 border-b border-zinc-100 dark:border-[#27272a]">
              <LoadingSkeleton className="w-20 h-20 rounded-full shrink-0" />
              <div className="space-y-2 flex-1">
                <LoadingSkeleton className="h-4 w-32 rounded-md" />
                <LoadingSkeleton className="h-3.5 w-52 rounded-md" />
              </div>
            </div>

            {/* Inputs */}
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-28 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-36 rounded-md" />
                <LoadingSkeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-24 rounded-md" />
                <LoadingSkeleton className="h-28 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Live Preview Placeholder */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4">
            <LoadingSkeleton className="h-5 w-32 rounded-md" />
            <div className="flex flex-col items-center text-center space-y-3 pt-2">
              <LoadingSkeleton className="w-16 h-16 rounded-full" />
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <LoadingSkeleton className="h-3 w-44 rounded-md" />
              <LoadingSkeleton className="h-16 w-full rounded-xl mt-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

async function AsyncProfileEditor() {
  const profile = await getProfile();
  return <ProfileEditClient profile={profile} />;
}

export default function AdminProfileEditPage() {
  return (
    <Suspense fallback={<ProfileEditSkeleton />}>
      <AsyncProfileEditor />
    </Suspense>
  );
}
