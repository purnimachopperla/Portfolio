import type { Metadata } from "next";
import { Section } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { ProjectCard } from "@/components/projects/project-card";
import { SplitText } from "@/components/bits/split-text";
import { ChromaGrid } from "@/components/bits/chroma-grid";
import { projects } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects built by Chopperla Purnima — web development and applied software.",
};

export default function ProjectsPage() {
  return (
    <Section className="container-page">
      <ScrollReveal>
        <p className="section-index text-accent">Portfolio — {projects.length} projects</p>
      </ScrollReveal>
      <SplitText
        as="h1"
        text="Projects"
        trigger="scroll"
        stagger={0.05}
        className="mt-3 block font-display text-6xl font-medium leading-[1] md:text-8xl"
      />
      <ScrollReveal>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          A collection of things I&apos;ve designed and built. Open any card for
          the full story — the problem, the stack, and what I shipped.
        </p>
      </ScrollReveal>

      <ChromaGrid className="mt-14">
        <ScrollReveal
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.1}
        >
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </ScrollReveal>
      </ChromaGrid>
    </Section>
  );
}
