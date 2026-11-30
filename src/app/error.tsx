"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { MoonCatcher } from "@/components/games/moon-catcher";
import { Logo } from "@/components/brand/logo";

/**
 * Runtime error boundary.
 *
 * Unlike the 404, something here actually broke, so the first control is
 * **Try again** — `reset()` re-renders the failed segment, and a transient
 * failure (a dropped fetch, a cold API) usually clears on the second attempt.
 * Only then the way home, and the game last.
 *
 * The raw error is never shown. A stack trace means nothing to a recruiter and
 * can leak internals; React's `digest` is the server-side correlation id and
 * is the only safe thing to surface.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Goes to the browser console in development and to the host's logs in
    // production, where it can actually be read.
    console.error("[app] unhandled error:", error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center py-16">
      <div className="w-full max-w-lg text-center">
        <Logo className="mx-auto size-12" />

        <p className="section-index mt-6 text-accent">Something broke</p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-[1.05] md:text-5xl">
          That didn&apos;t work
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          An unexpected error stopped this page from loading. Trying again
          usually fixes it — most of these are a request that timed out.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            <RotateCcw className="size-4" aria-hidden />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back home
          </Link>
        </div>

        {error.digest && (
          <p className="mt-6 font-mono text-xs text-faint">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-12">
          <MoonCatcher />
        </div>
      </div>
    </div>
  );
}
