import { Suspense } from "react";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getProfile } from "@/lib/profile";
import { getAnalyticsData } from "@/lib/analytics-service";
import { AdminTrafficSection } from "@/components/admin/analytics";
import { OverviewHeader } from "./components/OverviewHeader";
import { OverviewEntityKpis } from "./components/OverviewEntityKpis";
import { OverviewRecentProjects } from "./components/OverviewRecentProjects";
import { OverviewRecentMessages } from "./components/OverviewRecentMessages";
import { OverviewSidebarWidgets } from "./components/OverviewSidebarWidgets";
import { OverviewTrafficHeader } from "./components/OverviewTrafficHeader";
import { OverviewOperationsHeader } from "./components/OverviewOperationsHeader";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Overview",
};

interface AdminOverviewPageProps {
  searchParams?: Promise<{ range?: string }>;
}

async function AsyncTrafficSection({
  range = "7d",
}: {
  range?: "24h" | "7d" | "30d" | "all";
}) {
  const analyticsData = await getAnalyticsData(range);
  return <AdminTrafficSection initialData={analyticsData} initialRange={range} />;
}

function AdminTrafficSkeleton() {
  return (
    <div className="flex flex-col gap-6 w-full animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a]"
          />
        ))}
      </div>
      <div className="w-full h-80 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a]" />
    </div>
  );
}

export default async function AdminOverviewPage({
  searchParams,
}: AdminOverviewPageProps) {
  await requireAdmin();
  const resolvedParams = searchParams ? await searchParams : undefined;
  const rawRange = resolvedParams?.range;
  const validRange: "24h" | "7d" | "30d" | "all" =
    rawRange && ["24h", "7d", "30d", "all"].includes(rawRange)
      ? (rawRange as "24h" | "7d" | "30d" | "all")
      : "7d";
  const [
    projectCount,
    featuredCount,
    experienceCount,
    certificationCount,
    activityCount,
    skillsCount,
    metricsCount,
    unreadMessagesCount,
    totalMessagesCount,
    recentProjects,
    recentMessages,
    profile,
  ] = await Promise.all([
    withPrismaRetry(() => prisma.project.count()),
    withPrismaRetry(() => prisma.project.count({ where: { isFeatured: true } })),
    withPrismaRetry(() => prisma.experience.count()),
    withPrismaRetry(() => prisma.certification.count()),
    withPrismaRetry(() => prisma.activity.count()),
    withPrismaRetry(() => prisma.skill.count()),
    withPrismaRetry(() => prisma.metric.count()),
    withPrismaRetry(() => prisma.message.count({ where: { isRead: false } })),
    withPrismaRetry(() => prisma.message.count()),
    withPrismaRetry(() =>
      prisma.project.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      })
    ),
    withPrismaRetry(() =>
      prisma.message.findMany({
        take: 4,
        orderBy: { createdAt: "desc" },
      })
    ),
    getProfile(),
  ]);

  return (
    <div className="flex flex-col w-full gap-8">
      {/* 1. Admin Overview Header */}
      <OverviewHeader />

      {/* 2. Portfolio Entity Overview KPIs (Symmetrical 6-Entity Grid) */}
      <OverviewEntityKpis
        projectCount={projectCount}
        featuredCount={featuredCount}
        experienceCount={experienceCount}
        certificationCount={certificationCount}
        activityCount={activityCount}
        skillsCount={skillsCount}
        metricsCount={metricsCount}
        unreadMessagesCount={unreadMessagesCount}
        totalMessagesCount={totalMessagesCount}
      />

      {/* 3. Operations Workspace (Recent Projects, Client Inquiries & Profile) */}
      <div className="flex flex-col gap-4 font-sans">
        <OverviewOperationsHeader
          unreadMessagesCount={unreadMessagesCount}
          totalMessagesCount={totalMessagesCount}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <OverviewRecentMessages
              messages={recentMessages}
              totalCount={totalMessagesCount}
            />
            <OverviewRecentProjects
              projects={recentProjects}
              totalCount={projectCount}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6">
            <OverviewSidebarWidgets profile={profile} />
          </div>
        </div>
      </div>

      {/* 4. Visitor Traffic & Analytics (Streamed via React Suspense) */}
      <div className="flex flex-col gap-4 font-sans">
        <OverviewTrafficHeader activeRange={validRange} />
        <Suspense key={validRange} fallback={<AdminTrafficSkeleton />}>
          <AsyncTrafficSection range={validRange} />
        </Suspense>
      </div>
    </div>
  );
}
