import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, CheckCircle2 } from "lucide-react";
import { GithubIcon } from "@/components/icons/brand-icons";
import { projects, getProject } from "@/lib/data/projects";
import { getProjectIcon } from "@/lib/data/project-icons";
import { ProjectCover } from "@/components/projects/project-cover";
import { Section } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { Aurora } from "@/components/bits/aurora";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

  const ProjectIcon = getProjectIcon(project.slug);

  return (
    <Section className="container-page">
      <ScrollReveal>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
        >
          <ArrowLeft className="size-4" />
          Back to projects
        </Link>
      </ScrollReveal>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <ScrollReveal>
            <div className="grain relative isolate flex aspect-[16/9] max-h-80 items-center justify-center overflow-hidden rounded-3xl border border-border bg-paper">
              {project.cover ? (
                <ProjectCover
                  src={project.cover}
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
              ) : (
                <Aurora className="opacity-40 dark:opacity-55" amplitude={1.2} blend={0.6} speed={0.5} />
              )}
              <span className="relative z-10 grid size-20 place-items-center rounded-2xl border border-border bg-surface/90 text-accent shadow-lg backdrop-blur">
                <ProjectIcon className="size-9" aria-hidden />
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <h1 className="mt-8 font-display text-4xl font-medium leading-[1.05] md:text-5xl">
              {project.title}
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
              {project.summary}
            </p>
          </ScrollReveal>

          <ScrollReveal className="mt-8 space-y-4 leading-relaxed text-muted-foreground" stagger={0.08}>
            {project.longDescription.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </ScrollReveal>

          <ScrollReveal>
            <h2 className="mt-10 font-display text-2xl font-medium">Outcomes</h2>
            <ul className="mt-4 space-y-2">
              {project.outcomes.map((o, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ScrollReveal>
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="section-index">
                Tech stack
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <Badge key={t} variant="accent">
                    {t}
                  </Badge>
                ))}
              </div>

              <h2 className="mt-6 section-index">
                My role
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{project.role}</p>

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
