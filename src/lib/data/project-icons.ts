import type { LucideIcon } from "lucide-react";
import { HeartPulse, GraduationCap, Target, FolderGit2 } from "lucide-react";

/**
 * Cover mark per project, keyed by slug.
 *
 * Kept out of `projects.ts` on purpose: a React component is a function, and
 * functions can't cross the server/client component boundary as props. Both
 * the server detail page and the client card import this map directly instead.
 *
 * SVG rather than emoji — emoji render differently on every platform and are
 * announced by their unicode name by screen readers.
 */
export const projectIcons: Record<string, LucideIcon> = {
  "ai-health-care": HeartPulse,
  "student-academic-management-system": GraduationCap,
  "focus-management-system": Target,
};

export function getProjectIcon(slug: string): LucideIcon {
  return projectIcons[slug] ?? FolderGit2;
}
