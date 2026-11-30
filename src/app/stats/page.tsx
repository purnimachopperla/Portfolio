import type { Metadata } from "next";
import { Section } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { StatsDashboard } from "@/components/stats/stats-dashboard";
import { SplitText } from "@/components/bits/split-text";

export const metadata: Metadata = {
  alternates: { canonical: "/stats" },
  title: "Coding Stats",
  description:
    "Live competitive-programming and coding stats for Chopperla Purnima across LeetCode, CodeChef, GeeksforGeeks, HackerRank, and GitHub.",
};

export default function StatsPage() {
  return (
    <Section className="container-page">
      <ScrollReveal>
        <p className="section-index text-accent">Live data · refreshed hourly</p>
      </ScrollReveal>
      <SplitText
        as="h1"
        text="Coding stats"
        trigger="scroll"
        stagger={0.04}
        className="mt-3 block font-display text-5xl font-medium leading-[1] md:text-7xl"
      />
      <ScrollReveal>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Real numbers, pulled live from each platform. If one service is having
          a moment, the rest still load.
        </p>
      </ScrollReveal>

      <div className="mt-14">
        <StatsDashboard />
      </div>
    </Section>
  );
}
