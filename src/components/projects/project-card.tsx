"use client";

import Link from "next/link";
import { ExternalLink, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/icons/brand-icons";
import type { Project } from "@/lib/data/projects";
import { TiltCard } from "@/components/bits/tilt-card";
import { Badge } from "@/components/ui/badge";
import { ProjectArtwork } from "@/components/projects/project-artwork";

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index?: number;
}) {
  return (
    <TiltCard className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-xl">
        <Link
          href={`/projects/${project.slug}`}
          className="relative block aspect-[18/11] overflow-hidden bg-paper"
          aria-label={`${project.title} details`}
        >
          <ProjectArtwork
            visual={project.visual}
            className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-[1.025]"
          />
          <span className="absolute left-4 top-4 rounded-sm bg-surface px-4 py-2 font-mono text-xs tabular-nums text-foreground">
            {String((index ?? 0) + 1).padStart(2, "0")}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-display text-xl font-medium tracking-tight">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors hover:text-accent"
            >
              {project.title}
            </Link>
          </h3>
          <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
            {project.summary}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.tech.slice(0, 4).map((t) => (
              <Badge key={t} variant="outline">
                {t}
              </Badge>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-4 border-t border-border pt-4 text-sm">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-accent"
            >
              View project
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <span className="ml-auto flex items-center gap-4">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} on GitHub`}
                  className="text-muted-foreground transition-colors hover:text-accent"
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
                  className="text-muted-foreground transition-colors hover:text-accent"
                >
                  <ExternalLink className="size-4" />
                </a>
              )}
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
