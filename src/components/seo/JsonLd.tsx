import React from "react";
import { serializeSafeJsonLd } from "@/lib/sanitize";

interface JsonLdProps {
  name: string;
  jobTitle?: string | null;
  description?: string | null;
  avatarUrl?: string | null;
  siteUrl?: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  email?: string | null;
  location?: string | null;
}

export function JsonLd({
  name,
  jobTitle,
  description,
  avatarUrl,
  siteUrl = "https://horizon.dev",
  githubUrl,
  linkedinUrl,
  email,
  location,
}: JsonLdProps) {
  const sameAs = [githubUrl, linkedinUrl].filter(Boolean) as string[];

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: jobTitle || "Full-Stack Web Developer & Systems Analyst",
    description:
      description ||
      "Information Systems graduate (Cum Laude, GPA 3.93) specializing in ERP architecture, full-stack web engineering, and 3D multimedia craft.",
    url: siteUrl,
    image: avatarUrl || undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    ...(email ? { email: `mailto:${email}` } : {}),
    ...(location
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: location,
          },
        }
      : {}),
    knowsAbout: [
      "Information Systems Analysis",
      "ERP Architecture",
      "Full-Stack Web Development",
      "Laravel",
      "Vue.js",
      "Inertia.js",
      "Next.js",
      "React",
      "TypeScript",
      "MySQL",
      "PostgreSQL",
      "Prisma",
      "UI/UX & 3D Multimedia",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Project Horizon",
    alternateName: "Devan Ramiro Putra Portfolio",
    url: siteUrl,
    description:
      description ||
      "Portfolio of Devan Ramiro Putra, Tjen, S.Kom.: ERP architecture, full-stack web applications, and verified credentials.",
    publisher: {
      "@type": "Person",
      name,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(websiteSchema) }}
      />
    </>
  );
}

export interface ProjectJsonLdProps {
  title: string;
  slug: string;
  description: string;
  category?: string | null;
  techStack?: string[];
  imageUrl?: string | null;
  demoUrl?: string | null;
  repoUrl?: string | null;
  authorName?: string | null;
  siteUrl?: string;
  updatedAt?: Date | string | null;
}

export function ProjectJsonLd({
  title,
  slug,
  description,
  category,
  techStack = [],
  imageUrl,
  demoUrl,
  repoUrl,
  authorName = "Devan Ramiro Putra, Tjen",
  siteUrl = "https://horizon.dev",
  updatedAt,
}: ProjectJsonLdProps) {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const canonicalUrl = `${baseUrl}/projects/${encodeURIComponent(slug)}`;
  const resolvedImage = imageUrl
    ? imageUrl.startsWith("http")
      ? imageUrl
      : `${baseUrl}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`
    : undefined;

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": repoUrl ? "SoftwareSourceCode" : "CreativeWork",
    name: title,
    headline: title,
    description,
    url: canonicalUrl,
    ...(resolvedImage ? { image: resolvedImage } : {}),
    ...(category ? { genre: category } : {}),
    ...(techStack.length > 0 ? { keywords: techStack.join(", ") } : {}),
    ...(repoUrl ? { codeRepository: repoUrl } : {}),
    ...(demoUrl ? { targetProduct: { "@type": "WebApplication", name: title, url: demoUrl } } : {}),
    ...(updatedAt
      ? {
          dateModified:
            updatedAt instanceof Date ? updatedAt.toISOString() : new Date(updatedAt).toISOString(),
        }
      : {}),
    author: {
      "@type": "Person",
      name: authorName || "Devan Ramiro Putra, Tjen",
      url: baseUrl,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Projects",
        item: `${baseUrl}/projects`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(projectSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(breadcrumbSchema) }}
      />
    </>
  );
}

