import prisma from "@/lib/prisma";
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

export default async function AdminOverviewPage() {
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
    analyticsData,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { isFeatured: true } }),
    prisma.experience.count(),
    prisma.certification.count(),
    prisma.activity.count(),
    prisma.skill.count(),
    prisma.metric.count(),
    prisma.message.count({ where: { isRead: false } }),
    prisma.message.count(),
    prisma.project.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
    prisma.message.findMany({
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.profile.findFirst(),
    getAnalyticsData("7d"),
  ]);

  return (
    <div className="flex flex-col w-full gap-8">
      {/* 1. Executive Control Matrix Header */}
      <OverviewHeader />

      {/* 2. Portfolio Entity Overview KPIs */}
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

      {/* 3. Visitor Telemetry & Real-Time Analytics */}
      <div className="flex flex-col gap-4 font-sans">
        <OverviewTrafficHeader />
        <AdminTrafficSection initialData={analyticsData} />
      </div>

      {/* 4. Operations Workspace */}
      <div className="flex flex-col gap-4 font-sans">
        <OverviewOperationsHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <OverviewRecentProjects
              projects={recentProjects}
              totalCount={projectCount}
            />
            <OverviewRecentMessages
              messages={recentMessages}
              totalCount={totalMessagesCount}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6">
            <OverviewSidebarWidgets profile={profile} />
          </div>
        </div>
      </div>
    </div>
  );
}
