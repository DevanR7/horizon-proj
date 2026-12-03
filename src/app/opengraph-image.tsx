import { ImageResponse } from "next/og";
import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { getPrimaryTitle } from "@/lib/profile-titles";
import { getSiteHostname } from "@/lib/utils";

export const runtime = "nodejs";

export const alt = "Devan Ramiro Putra, Tjen | Full-Stack Web Developer & Systems Analyst Portfolio";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const FALLBACK_TECH_BADGES = [
  "Next.js",
  "TypeScript",
  "React",
  "PostgreSQL",
  "Laravel",
  "Tailwind CSS",
];

export default async function OpenGraphImage() {
  const [profile, dbSkills] = await Promise.all([
    getProfile().catch(() => null),
    prisma.skill
      .findMany({
        select: { name: true, isFeatured: true },
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }],
        take: 6,
      })
      .catch(() => []),
  ]);

  const name = profile?.name || "Devan Ramiro Putra, Tjen";
  const title =
    getPrimaryTitle(profile?.title) || "Full-Stack Web Developer & Systems Analyst";
  const siteHostname = getSiteHostname("horizon.dev");
  const techBadges =
    dbSkills.length > 0 ? dbSkills.map((s) => s.name).slice(0, 6) : FALLBACK_TECH_BADGES;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0b0f17",
          backgroundImage:
            "radial-gradient(circle at 15% 15%, rgba(2, 132, 199, 0.35) 0%, transparent 45%), radial-gradient(circle at 85% 85%, rgba(56, 189, 248, 0.15) 0%, transparent 40%)",
          padding: "60px 70px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#ffffff",
          position: "relative",
        }}
      >
        {/* Subtle grid pattern border overlay */}
        <div
          style={{
            position: "absolute",
            inset: "24px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "24px",
            pointerEvents: "none",
            display: "flex",
          }}
        />

        {/* Top Bar: Brand Mark & Status Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          {/* Brand Logo & Name */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                backgroundColor: "#0284c7",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 900,
                fontSize: "24px",
                boxShadow: "0 8px 24px rgba(2, 132, 199, 0.5)",
                border: "1px solid rgba(56, 189, 248, 0.3)",
              }}
            >
              H
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "18px",
                  fontWeight: 800,
                  letterSpacing: "0.15em",
                  color: "#ffffff",
                }}
              >
                PROJECT HORIZON
              </span>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "0.2em",
                  color: "#38bdf8",
                  textTransform: "uppercase",
                }}
              >
                Engineering & Systems Analysis
              </span>
            </div>
          </div>

          {/* Active Status Badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "999px",
              backgroundColor: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                backgroundColor: "#10b981",
              }}
            />
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#34d399",
                textTransform: "uppercase",
              }}
            >
              Systems, Web & 3D Craft
            </span>
          </div>
        </div>

        {/* Center: Hero Identity & Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            maxWidth: "960px",
            marginTop: "20px",
          }}
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: 700,
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              color: "#38bdf8",
            }}
          >
            Information Systems · Web · 3D Visuals
          </span>
          <h1
            style={{
              fontSize: "56px",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              color: "#ffffff",
              margin: 0,
            }}
          >
            {name}
          </h1>
          <p
            style={{
              fontSize: "24px",
              fontWeight: 500,
              color: "#d4d4d8",
              lineHeight: 1.35,
              margin: 0,
            }}
          >
            {title}
          </p>
        </div>

        {/* Bottom Bar: Tech Stack Ribbon & Domain Marker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            paddingTop: "24px",
          }}
        >
          {/* Tech Badges */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {techBadges.map((tech) => (
              <div
                key={tech}
                style={{
                  padding: "6px 14px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#e4e4e7",
                }}
              >
                {tech}
              </div>
            ))}
          </div>

          {/* Domain / Attribution Marker */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#a1a1aa",
              letterSpacing: "0.05em",
            }}
          >
            <span>{siteHostname}</span>
            <span style={{ color: "#0284c7" }}>&bull;</span>
            <span style={{ color: "#38bdf8" }}>Portfolio Archive</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
