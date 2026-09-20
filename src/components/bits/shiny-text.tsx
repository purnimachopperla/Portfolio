"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Subtle shimmer sweeping across muted text (reactbits-style). */
export function ShinyText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "bg-clip-text text-transparent [background-size:200%_100%] animate-[shine_3.5s_linear_infinite]",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(110deg, var(--muted-foreground) 40%, var(--foreground) 50%, var(--muted-foreground) 60%)",
      }}
    >
      {children}
    </span>
  );
}
