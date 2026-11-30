import React from "react";
import type { Metadata } from "next";
import { getProjects } from "@/lib/data";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProjectDirectory } from "@/components/projects/ProjectDirectory";

export const metadata: Metadata = {
  title: "Project Lab: Production-Grade Developer Project Blueprints",
  description:
    "Curated software project ideas organized by technology and difficulty with core features, phased milestones, architecture notes, and documentation references.",
  openGraph: {
    title: "Project Lab | PrepForge",
    description: "Portfolio project blueprints with features, milestones and reference docs.",
    type: "website",
  },
};

export default function ProjectsPage() {
  const projects = getProjects();
  const categoryCount = new Set(projects.map((p) => p.labCategory)).size;

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        eyebrow="Practical portfolio blueprints"
        title="Project Lab"
        description="Build projects that solve real architectural problems and show engineering depth on your resume, instead of repeating toy tutorials."
        actions={
          <Button href="/roadmaps" variant="secondary" size="sm">
            See roadmaps
          </Button>
        }
      />

      <ul className="flex flex-wrap gap-2" aria-label="Project summary">
        <li>
          <Badge tone="accent">{projects.length} blueprints</Badge>
        </li>
        <li>
          <Badge>{categoryCount} categories</Badge>
        </li>
      </ul>

      <ProjectDirectory projects={projects} />
    </Container>
  );
}
