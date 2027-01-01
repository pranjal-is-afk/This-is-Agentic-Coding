import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskPortfolio } from "@/components/desk-portfolio";
import { PROJECTS, getProjectBySlug } from "@/data/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Pranjal Thakur" };
  return {
    title: `${project.title} — Pranjal Thakur`,
    description: project.tagline,
  };
}

export default async function WorkProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  return <DeskPortfolio initialPanel={project.slug} />;
}
