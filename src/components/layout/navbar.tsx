"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { motion } from "framer-motion";
import { EASE, DUR, SPRING } from "@/lib/motion";
import { navItems, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/bits/magnetic";
import { Wordmark } from "@/components/brand/logo";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [hovered, setHovered] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /*
   * Closing is driven by the route change, never by an onClick on the links.
   *
   * Setting open=false in a link's own click handler flips this panel's
   * `inert` attribute in the same tick, and an element that becomes inert
   * mid-click has its default action cancelled — the menu closed and the
   * navigation silently never happened. Letting the pathname effect do it
   * means inert flips after the route has already changed.
   */
  React.useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all",
        scrolled
          ? "border-b border-border bg-background/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <nav
        className="container-page flex h-16 items-center justify-between"
        aria-label="Primary"
      >
        <Magnetic strength={0.3}>
          <Link href="/" className="group flex items-center">
            {/* The name is shown at every width. It used to be
                `hidden sm:inline`, which left a phone header carrying a bare
                moon and nothing to say whose site this is — the one place a
                wordmark actually earns its keep. */}
            <Wordmark>{siteConfig.shortName}</Wordmark>
          </Link>
        </Magnetic>

        {/* Desktop nav — PillNav (reactbits.dev): the active pill travels
            between items via a shared layoutId instead of cutting, and a
            softer hover pill previews where it would land. */}
        <ul
          className="hidden items-center gap-1 md:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href} className="relative">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={() => setHovered(item.href)}
                  className={cn(
                    "relative block rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-accent"
                      transition={{ type: "spring", ...SPRING.snappy }}
                    />
                  )}
                  {!active && hovered === item.href && (
                    <motion.span
                      layoutId="nav-pill-hover"
                      className="absolute inset-0 -z-10 rounded-full bg-surface-muted"
                      transition={{ type: "spring", ...SPRING.snappy }}
                    />
                  )}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <div className="hidden md:block">
            <Button asChild size="sm" variant="primary" className="rounded-full">
              <Link href="/contact">Get in touch</Link>
            </Button>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-surface-muted md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/*
        Mobile menu.

        Height is animated with CSS grid-template-rows (0fr -> 1fr), not with
        Framer Motion, and the element is always mounted.

        It used to be an AnimatePresence child animating height auto -> 0 on
        exit. Tapping a link navigates *and* sets open=false in the same tick,
        and the route change interrupted that exit animation before it
        finished — leaving the panel mounted at its full height. The menu
        stayed visibly open on the new page even though aria-expanded had
        already flipped to false.

        A pure CSS transition driven by a class cannot be orphaned that way:
        whatever happens to React, the closed state is one class name away.
        `inert` keeps the collapsed links out of the tab order and away from
        screen readers, so having them permanently in the DOM costs nothing.
      */}
      <div
        id="mobile-menu"
        inert={!open}
        aria-hidden={!open}
        /*
          The row track is set inline rather than through a Tailwind
          `grid-rows-[1fr]` utility: that arbitrary value was not emitted into
          the stylesheet, so the class applied but computed to 0 and the menu
          never opened. An inline style needs nothing generated and cannot be
          purged.
        */
        style={{
          gridTemplateRows: open ? "1fr" : "0fr",
          transition: "grid-template-rows 280ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className={cn(
          "grid overflow-hidden bg-background md:hidden",
          open ? "border-t border-border" : "border-t-0"
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="container-page flex flex-col py-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center rounded-md px-3 text-base font-medium",
                    isActive(item.href)
                      ? "bg-accent-soft text-accent"
                      : "text-foreground hover:bg-surface-muted"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="px-3 py-2">
              <Button asChild size="md" variant="primary" className="w-full rounded-full">
                <Link href="/contact">Get in touch</Link>
              </Button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
