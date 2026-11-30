import type { Metadata } from "next";
import { Section } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { ContactForm } from "@/components/contact/contact-form";
import { SplitText } from "@/components/bits/split-text";
import { socials } from "@/lib/data/profile";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description:
    "Get in touch with Chopperla Purnima about internships, collaborations, or questions.",
};

export default function ContactPage() {
  return (
    <Section className="container-page">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        {/* Left: intro + socials */}
        <div>
          <ScrollReveal>
            <p className="section-index text-accent">Contact</p>
          </ScrollReveal>
          <SplitText
            as="h1"
            text="Let's talk"
            trigger="scroll"
            stagger={0.05}
            className="mt-3 block font-display text-5xl font-medium leading-[1] md:text-7xl"
          />
          <ScrollReveal>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              Have an internship, a project, or just a question? Send a note and
              I&apos;ll reply personally — usually within a day or two. You can
              also find me here.
            </p>
          </ScrollReveal>

          <ScrollReveal className="mt-8 grid gap-2 sm:grid-cols-2" as="ul" stagger={0.08}>
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[3.25rem] items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-surface-muted text-foreground">
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {s.label}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        @{s.handle}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ScrollReveal>
        </div>

        {/* Right: form */}
        <ScrollReveal>
          <ContactForm />
        </ScrollReveal>
      </div>
    </Section>
  );
}
