import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { StatsStrip } from "@/components/home/stats-strip";
import { ProjectCard } from "@/components/projects/project-card";
import { Section, SectionHeading } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { Button } from "@/components/ui/button";
import TextLoop from "@/components/bits/text-loop";
import type { ComponentType } from "react";
import { featuredProjects } from "@/lib/data/projects";
import { skillGroups } from "@/lib/data/profile";

const allSkills = skillGroups.flatMap((g) => g.items);
const AnimatedTextLoop = TextLoop as unknown as ComponentType<
  Record<string, unknown>
>;

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Scroll-reactive React Bits type ribbon; the still text serves crawlers. */}
      <div className="overflow-hidden border-y border-border bg-foreground text-background">
        <p className="sr-only">
          {allSkills.join(" · ")} · Designing for the web
        </p>
        <AnimatedTextLoop
          text="Designing for the web"
          shape="wave"
          curviness={22}
          speed={34}
          scrollBoost={0.18}
          fontSize={30}
          fontWeight={700}
          letterSpacing={3}
          separator="✦"
          ribbon={false}
          pauseOnHover={false}
          className="text-loop--editorial"
        />
      </div>

      {/* Live stats snapshot */}
      <Section className="container-page">
        <ScrollReveal>
          <StatsStrip />
        </ScrollReveal>
      </Section>

      {/* Featured projects */}
      <Section className="container-page pt-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            index="01"
            eyebrow="Selected work"
            title="Things I've built"
            description="A few projects that taught me the most — each one a new problem to design around."
          />
          <Button asChild variant="outline">
            <Link href="/projects">
              All projects
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <ScrollReveal
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.12}
        >
          {featuredProjects.map((p, index) => (
            <ProjectCard key={p.slug} project={p} index={index} />
          ))}
        </ScrollReveal>
      </Section>

      {/* CTA */}
      <Section className="container-page pt-0">
        <ScrollReveal>
          <div className="grain relative overflow-hidden rounded-3xl border border-border bg-paper px-6 py-16 text-center md:py-24">
            <p className="section-index relative z-10 mb-4 text-accent">
              Let&apos;s talk
            </p>
            <h2 className="relative z-10 mx-auto max-w-3xl font-display text-4xl font-medium leading-[1.05] md:text-6xl">
              Let&apos;s build something worth shipping
            </h2>
            <p className="relative z-10 mx-auto mt-6 max-w-xl text-muted-foreground md:text-lg">
              Whether it&apos;s an internship, a collaboration, or a quick
              question — my inbox is open.
            </p>
            <div className="relative z-10 mt-8 flex justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/contact">
                  Say hello
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">More about me</Link>
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </Section>
    </>
  );
}
