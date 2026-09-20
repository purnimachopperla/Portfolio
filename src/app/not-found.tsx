import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FolderGit2, Mail } from "lucide-react";
import { MoonCatcher } from "@/components/games/moon-catcher";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "Page not found",
  // A 404 must never be indexed — otherwise it competes with real pages.
  robots: { index: false, follow: true },
};

/**
 * 404.
 *
 * A dead link is a small failure, and the two things that matter are getting
 * the visitor somewhere useful and not making them feel stupid. The ways out
 * come first and are real buttons; the game is a bonus underneath, never
 * something you have to get past.
 */
export default function NotFound() {
  return (
    <div className="container-page flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center py-16">
      <div className="w-full max-w-lg text-center">
        <Logo className="mx-auto size-12" />

        <p className="section-index mt-6 text-accent">Error 404</p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-[1.05] md:text-5xl">
          This page went dark
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          The link is broken or the page has moved. Here&apos;s the way back —
          or stay a minute and catch some moons.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back home
          </Link>
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
          >
            <FolderGit2 className="size-4" aria-hidden />
            Projects
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
          >
            <Mail className="size-4" aria-hidden />
            Get in touch
          </Link>
        </div>

        <div className="mt-12">
          <MoonCatcher />
        </div>
      </div>
    </div>
  );
}
