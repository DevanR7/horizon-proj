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
    jobTitle: jobTitle || "Full-Stack Software Engineer & Systems Architect",
    description: description || "Executive Software Engineering & Systems Architecture Portfolio",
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
      "Software Architecture",
      "Full-Stack Web Development",
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Docker",
      "Kubernetes",
      "Distributed Systems",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Project Horizon",
    alternateName: "Horizon Arc",
    url: siteUrl,
    description:
      description ||
      "Executive developer portfolio and headless CMS powered by Next.js & Prisma Postgres",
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

