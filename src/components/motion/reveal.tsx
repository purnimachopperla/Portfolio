"use client";

import { motion, type Variants } from "framer-motion";
import { EASE, DUR } from "@/lib/motion";
import * as React from "react";

const variants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DUR.slow, delay, ease: EASE.out },
  }),
};

type RevealProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** Render as a different element if needed. Defaults to div. */
  as?: "div" | "li" | "section" | "article";
};

/** Fade + rise into view once, when scrolled into the viewport. */
export function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      variants={variants}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      {children}
    </MotionTag>
  );
}

/** Staggered container — direct <Reveal> children animate in sequence. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: stagger }}
    >
      {children}
    </motion.div>
  );
}
