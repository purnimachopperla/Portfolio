/**
 * Portfolio project data. Only the known project scope and supplied stacks are
 * shown here; the visual covers are conceptual illustrations, not screenshots.
 */

export type Project = {
  slug: string;
  title: string;
  summary: string;
  tech: string[];
  featured: boolean;
  visual: "health" | "academic" | "focus";
  github?: string;
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "ai-health-care",
    title: "AI Health Care",
    summary:
      "An AI-assisted health-care concept combining a machine-learning workflow with a web interface.",
    tech: ["Python", "Machine Learning", "Flask", "React"],
    featured: true,
    visual: "health",
    github: "https://github.com/purnimachopperla/AI-Healthcare-App",
  },
  {
    slug: "student-academic-management-system",
    title: "Student Academic Management System",
    summary:
      "An academic management project focused on organizing student, course, and performance information.",
    tech: ["Java", "MySQL", "Spring Boot"],
    featured: true,
    visual: "academic",
    github: "https://github.com/purnimachopperla/Student-Academic-Management-System",
  },
  {
    slug: "focus-management-system",
    title: "Focus Management System",
    summary:
      "A productivity project exploring how to plan focus sessions and review concentration over time.",
    tech: ["React", "TypeScript", "Node.js"],
    featured: true,
    visual: "focus",
    github: "https://github.com/purnimachopperla/Focus-Management-System",
  },
];

export const featuredProjects = projects.filter((project) => project.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
