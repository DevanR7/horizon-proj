import React from "react";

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
    </>
  );
}
