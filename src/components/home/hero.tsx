"use client";

import * as React from "react";
import Link from "next/link";
import { ProtectedImage } from "@/components/protected-image";
import { ArrowRight, FileText } from "lucide-react";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { GSAP_EASE } from "@/lib/motion";
import { Aurora } from "@/components/bits/aurora";
import { DotGrid } from "@/components/bits/dot-grid";
import { SplitText } from "@/components/bits/split-text";
import { RotatingText } from "@/components/bits/rotating-text";
import { ProfileCard } from "@/components/bits/profile-card";
import { StarBorder } from "@/components/bits/star-border";
import { Magnetic } from "@/components/bits/magnetic";
import { openResume } from "@/components/resume-modal";
import { Button } from "@/components/ui/button";
import { profile, profileImage } from "@/lib/data/profile";
import { siteConfig } from "@/lib/site";

const ROLES = [
  "web developer",
  "problem solver",
  "DSA enthusiast",
  "IT undergraduate",
];

export function Hero() {
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    registerGsap();

    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll("[data-hero]"), { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: GSAP_EASE.out }, delay: 0.55 })
        .from("[data-hero]", { opacity: 0, y: 24, duration: 0.8, stagger: 0.09 })
        .from(
          "[data-hero-portrait]",
          { opacity: 0, scale: 0.92, duration: 1, ease: GSAP_EASE.soft },
          "-=0.9"
        );

      // Depth: the portrait and the watermark drift at different rates as the
      // hero scrolls away. Decorative layers only — never the body copy.
      gsap.to("[data-hero-portrait]", {
        yPercent: -14,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      gsap.to("[data-hero-watermark]", {
        yPercent: -30,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
      // Fade only the decorative backdrop as the hero leaves — never the copy.
      // A scroll-linked opacity tween over text is one stale measurement away
      // from leaving the headline permanently at 25% and unreadable, and it
      // can't be justified on contrast grounds either way.
      gsap.to("[data-hero-backdrop]", {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "center top",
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
      className="grain relative isolate overflow-hidden bg-paper"
      aria-label="Introduction"
    >
      {/* Motion backdrop: aurora ribbon behind an interactive dot lattice.
          Both are decorative, GPU-composited, and skipped under reduced
          motion — all copy below sits on the solid paper background. */}
      <div data-hero-backdrop aria-hidden className="absolute inset-0">
        <Aurora className="opacity-45 dark:opacity-60" amplitude={0.9} blend={0.55} speed={0.8} />
        <DotGrid className="opacity-70" spacing={30} proximity={140} />
      </div>

      <div
        className="container-wide relative z-10 grid min-h-[calc(100dvh-4rem)] items-center gap-10 py-16 lg:grid-cols-[1.25fr_0.75fr] lg:gap-8"
      >
        {/* Left: type-led column */}
        <div className="relative z-10 max-w-3xl">
          <div
            data-hero
            className="mb-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 backdrop-blur">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-success" />
              </span>
              Open to internships
            </span>
            <span className="section-index hidden sm:inline">{profile.location}</span>
          </div>

          {/* Name: character-level entrance. The accessible string lives in a
              single sr-only node inside SplitText, so this still reads as one
              sentence to a screen reader. */}
          <h1 className="font-display text-[clamp(2.75rem,8vw,6.5rem)] font-medium leading-[0.95] tracking-tight">
            <SplitText
              as="span"
              text={`Hi, I'm ${first}`}
              className="block"
              delay={0.25}
              stagger={0.022}
            />
            <SplitText
              as="span"
              text={`${surname}.`}
              className="block text-accent"
              delay={0.5}
              stagger={0.022}
            />
          </h1>

          <p
            data-hero
            className="mt-6 flex flex-wrap items-baseline gap-x-2 font-display text-xl text-muted-foreground md:text-2xl"
          >
            <span>A</span>
            <RotatingText words={ROLES} className="font-medium text-foreground" />
            <span>in the making.</span>
          </p>

          <p
            data-hero
            className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            {siteConfig.tagline}
          </p>

          <div
            data-hero
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-sm text-muted-foreground"
          >
            <span>{profile.currentStudy}</span>
            <span className="text-border-strong" aria-hidden>
              /
            </span>
            <span>
              CGPA <span className="text-foreground">{profile.cgpa}</span>
            </span>
          </div>

          <div data-hero className="mt-10 flex flex-wrap items-center gap-3">
            {/* One StarBorder, on the one primary action — the orbiting light
                is the page's strongest motion cue, so it has to mean click. */}
            <Magnetic>
              <StarBorder>
                <Button asChild size="lg" className="rounded-full">
                  <Link href="/projects">
                    View my work
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </StarBorder>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link href="/contact">Get in touch</Link>
              </Button>
            </Magnetic>
            {/* Opens in a modal — a recruiter skimming the site shouldn't
                lose it to a PDF tab. The modal still offers download and
                open-in-new-tab. */}
            <Button
              size="lg"
              variant="ghost"
              className="rounded-full"
              onClick={openResume}
            >
              <FileText className="size-4" />
              Resume
            </Button>
          </div>
        </div>

        {/* Right: holographic portrait card */}
        {/*
          Shown on every size. It used to be `hidden lg:block`, so the one
          thing a recruiter most wants to see was absent on phones — which is
          where most of this site's traffic will land. `order-first` puts her
          face above the headline on mobile and leaves the desktop two-column
          layout untouched.
        */}
        <div
          data-hero-portrait
          className="relative order-first mx-auto w-full max-w-[13rem] sm:max-w-[15rem] lg:order-none lg:max-w-xs"
        >
          <ProfileCard className="relative rounded-[2rem]">
            {/* Rotating ring */}
            <div
              aria-hidden
              className="conic-ring absolute -inset-3 rounded-[2.4rem] opacity-70 blur-[2px] motion-safe:animate-[spin-slow_14s_linear_infinite]"
            />
            <div className="relative aspect-[1140/1380] overflow-hidden rounded-[2rem] border border-border bg-surface shadow-2xl">
              <ProtectedImage
                src={profileImage}
                alt={`Portrait of ${profile.name}`}
                fill
                priority
                wrapperClassName="absolute inset-0"
                /* `(max-width: 1024px) 0px` told the browser the image was
                   zero pixels wide on mobile, so it picked the smallest
                   candidate in the srcset. Real widths, per breakpoint. */
                sizes="(max-width: 640px) 208px, (max-width: 1024px) 240px, 320px"
                className="object-cover"
              />
            </div>
          </ProfileCard>

          {/* CGPA marker — outside the tilt layer so it stays legible. */}
          <div className="absolute -bottom-4 -left-2 z-30 rounded-2xl border border-border bg-surface px-3.5 py-2.5 shadow-xl lg:-bottom-5 lg:-left-5 lg:px-4 lg:py-3">
            <p className="font-display text-2xl font-semibold text-accent">
              {profile.cgpa}
            </p>
            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
              CGPA / 10
            </p>
          </div>
        </div>
      </div>

      {/* Oversized watermark surname — graphic accent, decorative only */}
      <span
        aria-hidden
        data-hero-watermark
        className="text-outline pointer-events-none absolute -bottom-6 left-0 select-none font-display text-[22vw] leading-none opacity-[0.06] lg:hidden"
      >
        {surname}
      </span>

      {/* Scroll affordance */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-6 z-10 hidden justify-center md:flex"
      >
        <span className="section-index flex items-center gap-2">
          Scroll
          <span className="block h-8 w-px bg-border-strong motion-safe:animate-[float-slow_2.2s_ease-in-out_infinite]" />
        </span>
      </div>
    </section>
  );
}
