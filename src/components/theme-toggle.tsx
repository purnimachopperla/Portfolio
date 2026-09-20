"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { EASE, DUR } from "@/lib/motion";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // The active theme is only known on the client, so everything that depends
  // on it — icon *and* accessible name — has to wait for mount, or the server
  // HTML and the first client render disagree and React logs a hydration
  // mismatch. Until then the button carries a theme-neutral label.
  React.useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={
        mounted
          ? isDark
            ? "Switch to light theme"
            : "Switch to dark theme"
          : "Toggle theme"
      }
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full text-foreground transition-colors hover:bg-surface-muted"
    >
      <AnimatePresence mode="wait" initial={false}>
        {mounted ? (
          <motion.span
            key={isDark ? "sun" : "moon"}
            initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ duration: DUR.fast, ease: EASE.out }}
            className="grid place-items-center"
          >
            {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </motion.span>
        ) : (
          <span key="placeholder" className="size-5" />
        )}
      </AnimatePresence>
    </button>
  );
}
