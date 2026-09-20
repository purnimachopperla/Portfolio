/**
 * Projects (PRD §4.2, §6.3).
 *
 * These are scaffolded with placeholder copy where the PRD marks details as TBD.
 * Fill in `description`, `longDescription`, `tech`, `role`, `outcomes`, and links.
 * Set `github`/`live` to a real URL to reveal the corresponding button.
 * Drop a screenshot at /public/projects/<slug>.png to show a real image.
 */

export type Project = {
  slug: string;
  title: string;
  summary: string;
  longDescription: string[];
  tech: string[];
  role: string;
  outcomes: string[];
  github?: string;
  live?: string;
  featured: boolean;
  /**
   * Cover image. A site-relative path is served from /public; swap in a full
   * https URL once the file lives on R2 and it keeps working — the bucket is
   * already in next.config's image allowlist.
   */
  cover?: string;

};

export const projects: Project[] = [
  {
    slug: "ai-health-care",
    title: "AI Health Care",
    summary:
      "An AI-assisted health application that helps users understand symptoms and get guidance. (Details to be finalized.)",
    longDescription: [
      "AI Health Care is a project exploring how machine learning can make preliminary health guidance more accessible. Replace this paragraph with the real problem statement, your approach, and what you built.",
      "Add details on the model or dataset used, the core user flow, and any results or feedback you gathered.",
    ],
    tech: ["Python", "Machine Learning", "Flask", "React"],
    role: "Add your role — e.g. built the model pipeline and the frontend.",
    outcomes: [
      "Describe a measurable outcome (accuracy, users, demo result).",
      "Describe what you learned or would improve next.",
    ],
    github: "https://github.com/purnimachopperla/AI-Healthcare-App",
    cover:
      "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev/Projects/AiHealthCare/ai-health-care.svg",
    featured: true,
  },
  {
    slug: "student-academic-management-system",
    title: "Student Academic Management System",
    summary:
      "A platform to manage student records, courses, and academic performance in one place.",
    longDescription: [
      "The Student Academic Management System centralizes student data, attendance, and grades for easier academic administration. Replace with the real feature set and your contribution.",
      "Add the core modules (e.g. enrollment, marks entry, reports) and the tech decisions behind them.",
    ],
    tech: ["Java", "MySQL", "Spring Boot"],
    role: "Add your role — e.g. designed the schema and CRUD APIs.",
    outcomes: [
      "Describe the impact — e.g. reduced manual record-keeping.",
      "Note the scale — number of records/users handled.",
    ],
    github: "https://github.com/purnimachopperla/Student-Academic-Management-System",
    cover:
      "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev/Projects/StudentAcademicManagement/student-academic-management-system.svg",
    featured: true,
  },
  {
    slug: "focus-management-system",
    title: "Focus Management System",
    summary:
      "A productivity tool that helps users plan focus sessions and track their concentration over time.",
    longDescription: [
      "The Focus Management System helps users structure deep-work sessions and reflect on their productivity. Replace with the real concept, features, and your role.",
      "Add details on the session logic, any analytics/streaks, and the stack you chose.",
    ],
    tech: ["React", "TypeScript", "Node.js"],
    role: "Add your role — e.g. built the timer engine and analytics view.",
    outcomes: [
      "Describe a result — e.g. tracked N sessions in testing.",
      "Note a technical highlight — e.g. offline-first storage.",
    ],
    github: "https://github.com/purnimachopperla/Focus-Management-System",
    cover:
      "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev/Projects/FocusManagement/focus-management-system.png",
    featured: true,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
