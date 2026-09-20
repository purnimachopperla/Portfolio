import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { StatsStrip } from "@/components/home/stats-strip";
import { ProjectCard } from "@/components/projects/project-card";
import { Section, SectionHeading } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { Button } from "@/components/ui/button";
import { ScrollVelocity } from "@/components/bits/scroll-velocity";
import { ScrollFloat } from "@/components/bits/scroll-float";
import { ChromaGrid } from "@/components/bits/chroma-grid";
import { ScrollStack } from "@/components/bits/scroll-stack";
import { LogoLoop } from "@/components/bits/logo-loop";
import { Aurora } from "@/components/bits/aurora";
import { Particles } from "@/components/bits/particles";
import { StarBorder } from "@/components/bits/star-border";
import { Magnetic } from "@/components/bits/magnetic";
import { featuredProjects } from "@/lib/data/projects";
import { skillGroups } from "@/lib/data/profile";

const allSkills = skillGroups.flatMap((g) => g.items);

/** Three beats of the same story: what she studies, builds, and practises. */
const chapters = [
  {
    index: "01",
    title: "Learning the fundamentals properly",
    body: "Third year of B.Tech IT, and the parts that stuck were the ones I had to fight for — data structures, databases, operating systems. A CGPA of 8.96 is the receipt, not the point.",
  },
  {
    index: "02",
    title: "Building things people can actually use",
    body: "Health care triage, academic management, focus tracking. Each project started from a real annoyance and ended with something I had to make work on someone else's machine.",
  },
  {
    index: "03",
    title: "Practising until the pattern is obvious",
    body: "LeetCode, CodeChef, GeeksforGeeks, HackerRank. The stats page is live — pulled straight from each platform, because a number I have to update by hand is a number I would quietly stop updating.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Kinetic type band — speed and direction follow scroll velocity. */}
      <div className="relative overflow-hidden border-y border-border bg-foreground py-5 text-background">
        <ScrollVelocity baseVelocity={30}>
          {allSkills.map((skill) => (
            <span
              key={skill}
              className="mx-5 font-display text-xl font-medium tracking-tight md:text-2xl"
            >
              {skill}
              <span className="ml-10 text-accent">&#10022;</span>
            </span>
          ))}
        </ScrollVelocity>
      </div>

      {/* Live stats snapshot */}
      <Section className="container-page">
        <ScrollReveal>
          <StatsStrip />
        </ScrollReveal>
      </Section>

      {/* The story, as a deck of cards that stack as you scroll */}
      <Section className="container-page pt-0">
        <SectionHeading
          index="01"
          eyebrow="The short version"
          title="Three things I'm working on"
          description="Not a timeline — just the three threads that everything else on this site hangs off."
        />

        <ScrollStack className="mt-12 space-y-8">
          {chapters.map((c) => (
            <article
              key={c.index}
              className="grain relative overflow-hidden rounded-3xl border border-border bg-surface p-8 shadow-lg md:p-12"
            >
              <p className="section-index text-accent">{c.index}</p>
              <h3 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-4xl">
                {c.title}
              </h3>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {c.body}
              </p>
            </article>
          ))}
        </ScrollStack>
      </Section>

      {/* Featured projects — colour returns under the cursor */}
      <Section className="container-page pt-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-3">
              <span className="section-index text-accent">02</span>
              <span className="h-px w-8 bg-border-strong" aria-hidden />
              <span className="section-index">Selected work</span>
            </div>
            <ScrollFloat
              as="h2"
              text="Things I've built"
              className="font-display text-4xl font-medium leading-[1.05] md:text-5xl"
            />
            <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
              A few projects that taught me the most — each one a new problem to
              design around.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/projects">
              All projects
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <ChromaGrid className="mt-12">
          <ScrollReveal
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            stagger={0.12}
          >
            {featuredProjects.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} />
            ))}
          </ScrollReveal>
        </ChromaGrid>
      </Section>

      {/* Toolbelt belt */}
      <div className="border-y border-border bg-surface/50 py-6">
        <LogoLoop speed={40} gap="3rem">
          {allSkills.map((skill) => (
            <span
              key={skill}
              className="font-mono text-sm uppercase tracking-[0.2em] text-muted-foreground"
            >
              {skill}
            </span>
          ))}
        </LogoLoop>
      </div>

      {/* CTA */}
      <Section className="container-page">
        <ScrollReveal>
          <div className="grain relative isolate overflow-hidden rounded-3xl border border-border bg-paper px-6 py-16 text-center md:py-24">
            <Aurora className="opacity-35 dark:opacity-50" amplitude={1.1} blend={0.6} speed={0.6} />
            <Particles count={220} size={3} />
            <p className="section-index relative z-10 mb-4 text-accent">
              Let&apos;s talk
            </p>
            <h2 className="relative z-10 mx-auto max-w-3xl font-display text-4xl font-medium leading-[1.05] md:text-6xl">
              Let&apos;s build something worth shipping
            </h2>
            <p className="relative z-10 mx-auto mt-5 max-w-xl text-muted-foreground md:text-lg">
              Whether it&apos;s an internship, a collaboration, or a quick
              question — my inbox is open.
            </p>
            <div className="relative z-10 mt-9 flex flex-wrap justify-center gap-3">
              <Magnetic>
                <StarBorder>
                  <Button asChild size="lg" className="rounded-full">
                    <Link href="/contact">
                      Say hello
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </StarBorder>
              </Magnetic>
              <Magnetic strength={0.25}>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full"
                >
                  <Link href="/about">More about me</Link>
                </Button>
              </Magnetic>
            </div>
          </div>
        </ScrollReveal>
      </Section>
    </>
  );
}
