"use client";

import Link from "next/link";
import { ExternalLink, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/icons/brand-icons";
import type { Project } from "@/lib/data/projects";
import { getProjectIcon } from "@/lib/data/project-icons";
import { TiltCard } from "@/components/bits/tilt-card";
import { GlareHover } from "@/components/bits/glare-hover";
import { ProjectCover } from "@/components/projects/project-cover";
import { Badge } from "@/components/ui/badge";

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index?: number;
}) {
  const Icon = getProjectIcon(project.slug);

  return (
    <TiltCard className="h-full">
      <GlareHover className="h-full rounded-2xl">
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:border-accent hover:shadow-xl">
          {/* Editorial cover — big ghosted numeral + grain, with an SVG mark
              as the accent node. Reads as designed, not as an emoji on a
              gradient block. */}
          <Link
            href={`/projects/${project.slug}`}
            className="grain relative flex h-44 items-end overflow-hidden bg-paper p-5"
            aria-label={`${project.title} details`}
          >
            {project.cover && (
              <ProjectCover
                src={project.cover}
                className="transition-transform duration-700 group-hover:scale-[1.06]"
              />
            )}
            <span
              aria-hidden
              className="text-outline pointer-events-none absolute -right-2 -top-6 select-none font-display text-[7rem] leading-none opacity-25 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1"
            >
              {String((index ?? 0) + 1).padStart(2, "0")}
            </span>
            <span className="relative grid size-12 place-items-center rounded-xl border border-border bg-surface text-accent shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-6deg]">
              <Icon className="size-5" aria-hidden />
            </span>
          </Link>

          <div className="relative z-10 flex flex-1 flex-col bg-surface p-5">
            <h3 className="font-display text-xl font-medium tracking-tight">
              <Link
                href={`/projects/${project.slug}`}
                className="link-underline transition-colors hover:text-accent"
              >
                {project.title}
              </Link>
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              {project.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tech.slice(0, 4).map((t) => (
                <Badge key={t} variant="outline">
                  {t}
                </Badge>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-4 border-t border-border pt-4 text-sm">
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-accent"
              >
                View project
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <span className="ml-auto flex items-center gap-1">
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} on GitHub`}
                    className="grid size-11 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-accent"
                  >
                    <GithubIcon className="size-4" />
                  </a>
                )}
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} live site`}
                    className="grid size-11 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-accent"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                )}
              </span>
            </div>
          </div>
        </article>
      </GlareHover>
    </TiltCard>
  );
}
