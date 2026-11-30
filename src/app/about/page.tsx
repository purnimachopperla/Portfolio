import type { Metadata } from "next";
import { ProtectedPortrait } from "@/components/protected-portrait";
import { GraduationCap, MapPin } from "lucide-react";
import { Section, SectionHeading } from "@/components/layout/section";
import { ScrollReveal, Parallax } from "@/components/motion/gsap-reveal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { VariableProximity } from "@/components/bits/variable-proximity";
import {
  profile,
  education,
  interests,
  skillGroups,
} from "@/lib/data/profile";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "Education timeline, interests, and skills of Chopperla Purnima — B.Tech IT student and web developer.",
};

export default function AboutPage() {
  return (
    <>
      {/* Intro — editorial two-column with portrait */}
      <Section className="relative overflow-hidden bg-paper pb-10">
        <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <ScrollReveal>
              <p className="section-index text-accent">About me</p>
            </ScrollReveal>
            {/* The display face is a real variable font, so the headline can
                respond to the pointer per letter instead of per element. */}
            <VariableProximity
              as="h1"
              text={`${profile.headline}, focused on the craft.`}
              className="mt-4 block max-w-3xl text-4xl leading-[1.05] md:text-6xl"
              radius={200}
              fromWeight={400}
              toWeight={900}
            />
            <ScrollReveal className="mt-7 max-w-2xl space-y-4 text-lg leading-relaxed text-muted-foreground" stagger={0.08}>
              {profile.bio.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </ScrollReveal>
            <ScrollReveal className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-accent" /> {profile.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="size-4 text-accent" /> CGPA{" "}
                <span className="text-foreground">{profile.cgpa} / 10</span>
              </span>
            </ScrollReveal>
          </div>

          {/* Portrait */}
          <ScrollReveal className="mx-auto w-full max-w-[14rem] sm:max-w-xs">
            <Parallax speed={-0.08}>
              <div className="aspect-[1140/1380] overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
                <ProtectedPortrait alt={`Portrait of ${profile.name}`} />
              </div>
            </Parallax>
          </ScrollReveal>
        </div>
      </Section>

      {/* Education timeline */}
      <Section className="container-page pt-16">
        <SectionHeading index="01" eyebrow="Education" title="My academic journey" />
        <div className="mt-12 max-w-3xl">
          <ScrollReveal as="ul" className="relative border-l border-border-strong pl-8" stagger={0.1}>
            {education.map((edu) => (
              <li key={edu.level} className="relative mb-10 last:mb-0">
                <span
                  className={`absolute -left-[41px] mt-1.5 flex size-4 items-center justify-center rounded-full border-2 ${
                    edu.current
                      ? "border-accent bg-accent"
                      : "border-border-strong bg-surface"
                  }`}
                  aria-hidden
                />
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-medium">{edu.level}</h3>
                  {edu.current && <Badge variant="accent">Current</Badge>}
                </div>
                <p className="mt-1 font-medium text-foreground">
                  {edu.institution}
                </p>
                <p className="text-sm text-muted-foreground">{edu.place}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="font-mono text-accent">{edu.period}</span>
                  <span className="text-muted-foreground">{edu.detail}</span>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </Section>

      {/* Interests */}
      <Section className="container-page pt-0">
        <SectionHeading index="02" eyebrow="What I enjoy" title="Interests & focus areas" />
        <ScrollReveal className="mt-12 grid gap-6 sm:grid-cols-2" stagger={0.1}>
          {interests.map((it) => {
            const Icon = it.icon;
            return (
              <Card key={it.title} className="h-full p-6">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-medium">
                    {it.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {it.description}
                  </p>
              </Card>
            );
          })}
        </ScrollReveal>
      </Section>

      {/* Skills */}
      <Section className="container-page pt-0">
        <SectionHeading index="03" eyebrow="Toolbox" title="Skills & technologies" />
        <ScrollReveal className="mt-12 grid gap-6 sm:grid-cols-2" stagger={0.1}>
          {skillGroups.map((group) => (
            <Card key={group.category} className="p-6">
              <h3 className="section-index">{group.category}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((s) => (
                  <Badge key={s} variant="default">
                    {s}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </ScrollReveal>
      </Section>
    </>
  );
}
