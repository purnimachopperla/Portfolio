"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { ProtectedPortrait } from "@/components/protected-portrait";
import { GlowCursorLayer } from "@/components/motion/glow-cursor-layer";
import { Magnetic } from "@/components/bits/magnetic";
import { RotatingText } from "@/components/bits/rotating-text";
import { SplitText } from "@/components/bits/split-text";
import { Button } from "@/components/ui/button";
import { openResume } from "@/components/resume-modal";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { profile } from "@/lib/data/profile";
import { siteConfig } from "@/lib/site";

const ROLES = ["web developer", "problem solver", "DSA enthusiast"];

export function Hero() {
  const rootRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    registerGsap();
    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll("[data-hero]"), { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-hero]", {
        opacity: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "all",
      });
      gsap.from("[data-hero-portrait]", {
        opacity: 0,
        y: 16,
        duration: 0.9,
        delay: 0.12,
        ease: "power3.out",
        clearProps: "all",
      });
      gsap.to("[data-hero-portrait]", {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const [first, ...rest] = profile.name.split(" ");
  const surname = rest.join(" ");

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-paper"
      aria-label="Introduction"
    >
      <GlowCursorLayer />
      <div className="container-wide relative z-10 grid min-h-[calc(100dvh-4rem)] items-center gap-10 py-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-8">
        <div className="relative z-10 max-w-3xl">
          <div data-hero className="mb-8 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="rounded-sm border border-border bg-surface px-4 py-2 text-xs font-medium text-foreground">
              Open to internships
            </span>
            <span className="section-index hidden sm:inline">{profile.location}</span>
          </div>

          <h1 className="font-display text-[clamp(2.75rem,8vw,6.5rem)] font-medium leading-[0.95] tracking-tight">
            <SplitText as="span" text={`Hi, I'm ${first}`} className="block" delay={0.1} />
            <SplitText as="span" text={`${surname}.`} className="block text-accent" delay={0.28} />
          </h1>

          <p data-hero className="mt-8 flex flex-wrap items-baseline gap-x-2 font-display text-xl text-muted-foreground md:text-2xl">
            <span>A</span>
            <RotatingText words={ROLES} className="font-medium text-foreground" />
            <span>in the making.</span>
          </p>
          <p data-hero className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            {siteConfig.tagline}
          </p>

          <div data-hero className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-sm text-muted-foreground">
            <span>{profile.currentStudy}</span>
            <span className="text-border-strong" aria-hidden>/</span>
            <span>CGPA <span className="text-foreground">{profile.cgpa}</span></span>
          </div>

          <div data-hero className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Button asChild size="lg">
                <Link href="/projects">View my work <ArrowRight className="size-4" /></Link>
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">Get in touch</Link>
              </Button>
            </Magnetic>
            <Button size="lg" variant="ghost" onClick={openResume}>
              <FileText className="size-4" /> Resume
            </Button>
          </div>
        </div>

        <div data-hero-portrait className="relative order-first mx-auto w-full max-w-[13rem] sm:max-w-[15rem] lg:order-none lg:max-w-xs">
          <div aria-hidden className="absolute -right-4 -top-4 size-20 rounded-sm bg-accent" />
          <div className="relative aspect-[1140/1380] overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
            <ProtectedPortrait alt={`Portrait of ${profile.name}`} priority />
          </div>
          <div className="absolute -bottom-6 -left-6 rounded-2xl border border-border bg-surface px-4 py-3 shadow-xl">
            <p className="font-display text-2xl font-semibold text-accent">{profile.cgpa}</p>
            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">CGPA / 10</p>
          </div>
        </div>
      </div>
    </section>
  );
}
