import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { socials } from "@/lib/data/profile";
import { navItems, siteConfig } from "@/lib/site";
import { LogoLoop } from "@/components/bits/logo-loop";
import { Magnetic } from "@/components/bits/magnetic";
import { Wordmark } from "@/components/brand/logo";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface/40">
      {/* Oversized outlined signature — the closing graphic note. Decorative:
          the real name is in the column below and in the page metadata. */}
      <div className="border-b border-border py-6">
        <LogoLoop speed={48} gap="4rem">
          <span className="text-outline select-none whitespace-nowrap font-display text-[12vw] leading-none opacity-60 md:text-[7vw]">
            {siteConfig.name}
          </span>
        </LogoLoop>
      </div>

      <div className="container-page py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="group flex items-center">
              <Wordmark>{siteConfig.name}</Wordmark>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              {siteConfig.role}
            </p>
            <Link
              href="/contact"
              className="link-underline mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent"
            >
              Start a conversation
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-1 text-sm">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center gap-6 border-t border-border pt-6 sm:flex-row sm:justify-between">
          <p className="text-sm text-muted-foreground">
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-1">
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.key}>
                  <Magnetic strength={0.3}>
                    {/* 44×44 minimum — these are the smallest tap targets on
                        the site and they sit right at the bottom edge. */}
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface-muted hover:text-accent"
                    >
                      <Icon className="size-5" />
                    </a>
                  </Magnetic>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
