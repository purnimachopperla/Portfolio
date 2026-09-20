/**
 * Shared motion tokens.
 *
 * The thing that separates a site that feels *designed* from one that feels
 * assembled is that everything eases the same way. Before this, each component
 * picked its own curve — power3, power4, back.out, a hand-written cubic — and
 * the page read as a pile of separate animations. These are the only curves
 * and durations anything should use.
 *
 * `EASE.out` is the house curve: a strong decelerating ease that arrives fast
 * and settles softly. `EASE.inOut` is for things that travel (curtains,
 * panels). `EASE.spring` is for anything the pointer drives directly, where a
 * duration would feel detached from the input.
 */

/** GSAP easing strings. */
export const GSAP_EASE = {
  out: "expo.out",
  inOut: "expo.inOut",
  soft: "power3.out",
} as const;

/** Framer Motion cubic-bezier arrays (same curves as above). */
export const EASE = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.76, 0, 0.24, 1],
  soft: [0.22, 1, 0.36, 1],
} as const;

/**
 * Durations in seconds, scaled to distance travelled: the further a thing
 * moves, the longer it may take. An exit is always quicker than its entrance —
 * leaving should feel decisive, arriving should feel considered.
 */
export const DUR = {
  micro: 0.18,
  fast: 0.28,
  base: 0.45,
  slow: 0.7,
  reveal: 0.9,
  exit: 0.22,
} as const;

/** Pointer-driven springs. */
export const SPRING = {
  /** Tight follow — magnetic buttons, cursor-tracked highlights. */
  snappy: { stiffness: 340, damping: 30, mass: 0.6 },
  /** Heavier, for larger surfaces like a tilting card. */
  soft: { stiffness: 180, damping: 22, mass: 0.8 },
} as const;

/** Per-item stagger, kept small so long lists never feel sluggish. */
export const STAGGER = {
  tight: 0.03,
  base: 0.06,
  loose: 0.1,
} as const;
