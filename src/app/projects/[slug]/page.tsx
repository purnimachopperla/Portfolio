import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/icons/brand-icons";
import { projects, getProject } from "@/lib/data/projects";
import { siteConfig } from "@/lib/site";
import { Section } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectArtwork } from "@/components/projects/project-artwork";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} · ${siteConfig.name}`,
      description: project.summary,
      url: `/projects/${project.slug}`,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <Section className="container-page">
      <ScrollReveal>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
        >
          <ArrowLeft className="size-4" />
          Back to projects
        </Link>
      </ScrollReveal>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.5fr_0.8fr]">
        <div>
          <ScrollReveal>
            <div className="overflow-hidden rounded-2xl border border-border bg-paper">
              <ProjectArtwork visual={project.visual} className="block h-auto w-full" />
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <h1 className="mt-8 font-display text-4xl font-medium leading-[1.05] md:text-5xl">
              {project.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {project.summary}
            </p>
          </ScrollReveal>

        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ScrollReveal>
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="section-index">Technology</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <Badge key={t} variant="accent">
                    {t}
                  </Badge>
                ))}
              </div>

              {(project.github || project.live) && (
                <div className="mt-6 flex flex-col gap-2">
                  {project.github && (
                    <Button asChild variant="outline" className="w-full">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <GithubIcon className="size-4" />
                        View source
                      </a>
                    </Button>
                  )}
                  {project.live && (
                    <Button asChild className="w-full">
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="size-4" />
                        Live demo
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </ScrollReveal>
        </aside>
      </div>
    </Section>
  );
}
