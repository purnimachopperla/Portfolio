import type * as React from "react";
import { cn } from "@/lib/utils";

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  as?: "section" | "div";
};

/** Vertical rhythm wrapper for page sections. */
export function Section({ className, as = "section", ...props }: SectionProps) {
  const Tag = as;
  return <Tag className={cn("py-16 md:py-28", className)} {...props} />;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  index,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional editorial section number, e.g. "01". */
  index?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {(eyebrow || index) && (
        <div className="mb-3 flex items-center gap-3">
          {index && (
            <span className="section-index text-accent">{index}</span>
          )}
          {index && eyebrow && (
            <span className="h-px w-8 bg-border-strong" aria-hidden />
          )}
          {eyebrow && <span className="section-index">{eyebrow}</span>}
        </div>
      )}
      <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
