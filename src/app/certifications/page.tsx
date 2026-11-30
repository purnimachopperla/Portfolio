import type { Metadata } from "next";
import { Award } from "lucide-react";
import { Section } from "@/components/layout/section";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { CertGallery } from "@/components/certifications/cert-gallery";
import { SplitText } from "@/components/bits/split-text";
import { hasRealCertifications, certifications } from "@/lib/data/certifications";

export const metadata: Metadata = {
  alternates: { canonical: "/certifications" },
  title: "Certifications",
  description:
    "Certifications and credentials earned by Chopperla Purnima.",
};

export default function CertificationsPage() {
  return (
    <Section className="container-page">
      <ScrollReveal>
        <p className="section-index text-accent">
          Credentials — {certifications.length} certificates
        </p>
      </ScrollReveal>
      <SplitText
        as="h1"
        text="Certifications"
        trigger="scroll"
        stagger={0.04}
        className="mt-3 block font-display text-5xl font-medium leading-[1] md:text-7xl"
      />
      <ScrollReveal>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Courses and programs I&apos;ve completed. Click any card to view the
          full certificate.
        </p>
      </ScrollReveal>

      <div className="mt-12">
        {hasRealCertifications ? (
          <CertGallery />
        ) : (
          <ScrollReveal>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface/40 px-6 py-20 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent">
                <Award className="size-7" />
              </span>
              <h2 className="mt-4 text-xl font-semibold">
                Certificates coming soon
              </h2>
              <p className="mt-2 max-w-md text-muted-foreground">
                I&apos;m adding my credentials here. Check back shortly, or
                reach out and I&apos;ll be happy to share them directly.
              </p>
            </div>
          </ScrollReveal>
        )}
      </div>
    </Section>
  );
}
