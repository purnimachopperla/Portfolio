import { cn } from "@/lib/utils";

/**
 * Brand mark — a full moon.
 *
 * "Purnima" is the Sanskrit word for the full-moon day, so the mark is the
 * thing her name actually means rather than a pair of initials in a rounded
 * square. It gives the site something ownable: initials in a box are the
 * default every portfolio template ships with, and they say nothing.
 *
 * Deliberately built from plain shapes with `currentColor`/CSS-variable fills
 * and **no `<defs>`, gradients or ids**. The logo renders several times per
 * page (header, footer, chat), and duplicated SVG ids collide across
 * instances — the second copy silently inherits the first one's gradient.
 * Flat fills also mean it recolours itself for dark mode for free.
 */
export function Logo({
  className,
  /** Draw the surrounding halo ring. Drop it below ~24px, where it muddies. */
  ring = true,
}: {
  className?: string;
  ring?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-label="Full moon mark"
      className={cn("text-accent", className)}
      fill="none"
    >
      {ring && (
        <circle
          cx="16"
          cy="16"
          r="14.4"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.32"
        />
      )}

      {/* The moon itself. */}
      <circle cx="16" cy="16" r="11" fill="currentColor" />

      {/*
        Lit limb. Sits entirely inside the disc (offset 2.5 + r 7 < 11), so it
        needs no clip path — another id avoided.
      */}
      <circle cx="18.5" cy="13.5" r="7" fill="#fff" opacity="0.18" />

      {/* Two maria, just enough to read as a moon rather than a dot. */}
      <circle cx="12.6" cy="19.4" r="2" fill="#000" opacity="0.12" />
      <circle cx="18.8" cy="20.6" r="1.2" fill="#000" opacity="0.1" />
    </svg>
  );
}

/**
 * Mark plus wordmark, as used in the header and footer.
 */
export function Wordmark({
  className,
  markClassName,
  children,
}: {
  className?: string;
  markClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo
        className={cn(
          "size-8 shrink-0 transition-transform duration-500 group-hover:rotate-[18deg]",
          markClassName
        )}
      />
      <span className="font-display text-[1.05rem] font-medium tracking-tight">
        {children}
      </span>
    </span>
  );
}
