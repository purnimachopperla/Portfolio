"use client";

import * as React from "react";
import { profile, socials } from "@/lib/data/profile";
import { siteConfig } from "@/lib/site";

/**
 * Console signature.
 *
 * Anyone who opens devtools on a portfolio is, almost by definition, a
 * developer having a look at how it was built — so the console is a real
 * audience, and leaving it empty wastes the one place they're guaranteed to
 * look. This prints the name as block type, a short note, and the links.
 *
 * Renders nothing. Guarded so React's double-invoked effects in Strict Mode
 * don't print it twice, and skipped entirely on touch devices, where there is
 * no console to read it in.
 */
const PRINTED = "__purnima_console_signature__";

// Drawn as a template string rather than generated, so what you read here is
// exactly what lands in the console.
const WORDMARK = String.raw`
  ██████╗ ██╗   ██╗██████╗ ███╗   ██╗██╗███╗   ███╗ █████╗
  ██╔══██╗██║   ██║██╔══██╗████╗  ██║██║████╗ ████║██╔══██╗
  ██████╔╝██║   ██║██████╔╝██╔██╗ ██║██║██╔████╔██║███████║
  ██╔═══╝ ██║   ██║██╔══██╗██║╚██╗██║██║██║╚██╔╝██║██╔══██║
  ██║     ╚██████╔╝██║  ██║██║ ╚████║██║██║ ╚═╝ ██║██║  ██║
  ╚═╝      ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝╚═╝     ╚═╝╚═╝  ╚═╝
`;

export function ConsoleSignature() {
  React.useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    if (w[PRINTED]) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    w[PRINTED] = true;

    const accent =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim() || "#f97316";

    const heading = `color:${accent};font-weight:700;`;
    const muted = "color:#8a8178;";
    const body = "color:inherit;";

    // %c only styles what follows it, so each styled run needs its own pair.
    console.log(`%c${WORDMARK}`, `${heading}line-height:1.1;`);
    console.log(
      `%c${profile.headline}%c · ${profile.college}`,
      "font-weight:600;",
      muted
    );
    console.log(
      `%cYou found the console. %cIf you're reading this, you're exactly the kind of person I'd like to work with.`,
      heading,
      body
    );
    console.log(
      `%cOpen to internships — ${siteConfig.url}/contact`,
      `color:${accent};font-weight:600;`
    );

    // A table beats six log lines: it's sortable, and the URLs stay clickable.
    const links = Object.fromEntries(
      socials.map((s) => [s.label, { handle: s.handle, url: s.url }])
    );
    console.groupCollapsed("%cFind me elsewhere", muted);
    console.table(links);
    console.groupEnd();

    console.log(
      `%cBuilt with Next.js, Tailwind, GSAP, Framer Motion and a lot of re-runs.`,
      muted
    );
  }, []);

  return null;
}
