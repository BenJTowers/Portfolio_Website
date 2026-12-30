import { experience } from "./experience";
import type { Film } from "./movies";
import { projects } from "./projects";

type Photo = { src: string; alt: string };

export type Keepsake = {
  id: string;
  kind: "keepsake";
  title: string;
  summary: string;
  image: Photo;
  awards?: readonly string[];
};

export type Volume = {
  id: string;
  kind: "job" | "project";
  title: string;
  spine?: string;
  imprint: string;
  detail: string;
  preview: string;
  description: string;
  notes?: string;
  demo?: string;
  topics: readonly string[];
  color: string;
};

export type ShelfItem = Keepsake | Volume | Film;

export const email = "benjtowers@gmail.com";
export const contacts = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/ben-towers/" },
  { name: "GitHub", href: "https://github.com/BenJTowers" },
  { name: "Gmail", href: `mailto:${email}` },
];

export const portrait: Keepsake = {
  id: "portrait",
  kind: "keepsake",
  title: "Ben Towers",
  summary: "I’m Ben, a software engineer based in Vancouver, BC. I work on backend systems and data, from searching documents to mapping shorelines and tracking objects underwater.",
  image: { src: "/portrait.webp", alt: "Ben Towers" },
};

export const degree: Keepsake = {
  id: "degree",
  kind: "keepsake",
  title: "Software Engineering",
  summary: "University of Victoria · Bachelor of Software Engineering (Co-op)",
  image: {
    src: "/degree-illustration.webp",
    alt: "Portfolio illustration of Ben Towers’ Bachelor of Software Engineering at the University of Victoria, not an official document.",
  },
};

export const honors: Keepsake = {
  id: "honors",
  kind: "keepsake",
  title: "Scholarships & Awards",
  summary: "University of Victoria",
  image: { src: "/cup.webp", alt: "Brass trophy" },
  awards: ["UVic Excellence Scholarship", "Excellence in Math Scholarship"],
};

export const jobs: Volume[] = experience.map((job) => ({
  id: job.id,
  kind: "job",
  title: job.role,
  spine: job.spine,
  imprint: job.company,
  detail: [job.period, job.location].filter(Boolean).join(" · "),
  preview: job.preview,
  description: job.description,
  notes: job.notes,
  topics: job.technologies,
  color: job.color,
}));

export const projectBooks: Volume[] = projects.map((project) => ({
  id: project.slug,
  kind: "project",
  title: project.title,
  spine: project.spine,
  imprint: project.imprint,
  detail: project.context,
  preview: project.preview,
  description: project.description,
  notes: project.notes,
  demo: project.demo,
  topics: project.technologies,
  color: project.color,
}));
