import type { ExperienceItemDTO } from "./types";

export const FALLBACK_WORKS: ExperienceItemDTO[] = [
  {
    id: 101,
    type: "WORK",
    employmentType: "FULL_TIME",
    position: "Lead Distributed Systems Architect",
    institution: "Aether Financial Infrastructure",
    location: "San Francisco, CA / Remote",
    startDate: new Date("2022-01-01").toISOString(),
    endDate: null,
    isCurrent: true,
    order: 0,
    description:
      "Orchestrated cross-region L2 consensus network handling $42M daily transaction volume. Reduced P99 finality from 85ms to 11.4ms with zero state divergence.",
  },
  {
    id: 102,
    type: "WORK",
    employmentType: "FULL_TIME",
    position: "Staff Cloud Engineer",
    institution: "Vanguard Cloud Platforms",
    location: "New York, NY",
    startDate: new Date("2019-06-01").toISOString(),
    endDate: new Date("2021-12-31").toISOString(),
    isCurrent: false,
    order: 1,
    description:
      "Architected multi-cloud Kubernetes mesh with custom eBPF packet inspection and zero-trust service fabric across 24 engineering teams.",
  },
];

export const FALLBACK_EDUCATION: ExperienceItemDTO[] = [
  {
    id: 201,
    type: "EDUCATION",
    position: "B.S. in Information Systems",
    institution: "Soegijapranata Catholic University",
    location: "Semarang, Indonesia",
    startDate: new Date("2022-08-01").toISOString(),
    endDate: new Date("2026-04-30").toISOString(),
    isCurrent: false,
    order: 0,
    description:
      "Focused on Distributed Database Engineering, Enterprise Software Architecture, and Student Executive Board Leadership.",
  },
];
