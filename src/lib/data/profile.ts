/**
 * Profile + content data (config-driven, per PRD §4).
 *
 * NOTE ON PRIVACY: Date of birth and phone number are intentionally NOT included
 * here for public display (PRD §4.1, §4.4). Keep those in your resume PDF only.
 * The contact email is routed through the contact form, not shown as a raw mailto.
 */

import type * as React from "react";
import { Code2, Trophy, Terminal, BrainCircuit } from "lucide-react";
import {
  GithubIcon,
  LinkedinIcon,
  InstagramIcon,
} from "@/components/icons/brand-icons";

/** Any icon component that accepts a className (lucide or our brand SVGs). */
export type IconComponent = React.ComponentType<{ className?: string }>;

export type Social = {
  key: string;
  label: string;
  url: string;
  handle: string;
  icon: IconComponent;
  /** whether this platform is surfaced on the live-stats dashboard */
  hasStats: boolean;
};

export const socials: Social[] = [
  {
    key: "github",
    label: "GitHub",
    url: "https://github.com/purnimachopperla",
    handle: "purnimachopperla",
    icon: GithubIcon,
    hasStats: true,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/purnima-chopperla-7ba2b532a/",
    handle: "purnima-chopperla",
    icon: LinkedinIcon,
    hasStats: false,
  },
  {
    key: "leetcode",
    label: "LeetCode",
    url: "https://leetcode.com/u/Purnima_891/",
    handle: "Purnima_891",
    icon: Code2,
    hasStats: true,
  },
  {
    key: "codechef",
    label: "CodeChef",
    url: "https://www.codechef.com/users/purnima_8919",
    handle: "purnima_8919",
    icon: Trophy,
    hasStats: true,
  },
  {
    key: "geeksforgeeks",
    label: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/profile/purnima_30",
    handle: "purnima_30",
    icon: BrainCircuit,
    hasStats: true,
  },
  {
    key: "hackerrank",
    label: "HackerRank",
    url: "https://www.hackerrank.com/profile/24p31a1206",
    handle: "24p31a1206",
    icon: Terminal,
    hasStats: true,
  },
  {
    key: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/purnimaaa._.__/",
    handle: "purnimaaa._.__",
    icon: InstagramIcon,
    hasStats: false,
  },
];

/** Convenience lookups for platform usernames used by the stats API. */
export const platformUsernames = {
  github: "purnimachopperla",
  leetcode: "Purnima_891",
  codechef: "purnima_8919",
  geeksforgeeks: "purnima_30",
  hackerrank: "24p31a1206",
} as const;

/**
 * Profile photo, served through our own route rather than linked straight to
 * the Cloudflare R2 object.
 *
 * Referencing R2 directly put the full-resolution original's URL in the page
 * source, where anyone could open it — which made the on-page copy
 * protections meaningless. /api/portrait proxies it, keeps the origin out of
 * the HTML, and marks it noimageindex.
 */
export const profileImage = "/api/portrait";

export const profileImageDimensions = { width: 1140, height: 1380 };

export const profile = {
  name: "Chopperla Purnima",
  headline: "Information Technology Undergraduate",
  currentStudy: "B.Tech, 3rd Year",
  college: "Aditya College of Engineering and Technology, Surampalem",
  branch: "Information Technology",
  cgpa: "8.96",
  location: "Andhra Pradesh, India",
  // A short bio placeholder — replace with your own voice (PRD open item #2).
  bio: [
    "I'm Purnima, a third-year Information Technology student who enjoys turning ideas into clean, usable web interfaces. Most of my time outside class goes into building projects and practicing data structures and algorithms.",
    "I care about writing readable code, understanding the problem before the solution, and shipping things that actually help people. I'm currently looking for internship opportunities where I can learn from a strong engineering team and contribute meaningfully.",
  ],
};

export type EducationItem = {
  level: string;
  institution: string;
  place: string;
  detail: string;
  period: string;
  current?: boolean;
};

/** Education timeline, most recent first (PRD §6.2). */
export const education: EducationItem[] = [
  {
    level: "B.Tech — Information Technology",
    institution: "Aditya College of Engineering and Technology",
    place: "Surampalem, Andhra Pradesh",
    detail: "Current CGPA: 8.96 / 10",
    period: "2024 — Present",
    current: true,
  },
  {
    level: "Intermediate (11th – 12th, MPC)",
    institution: "Sri Chaitanya Junior College",
    place: "Prakash Nagar, Rajahmundry",
    detail: "Mathematics, Physics & Chemistry",
    period: "2022 — 2024",
  },
  {
    level: "Secondary School (10th)",
    institution: "Siddhartha E.M. School",
    place: "Korukonda",
    detail: "SSC",
    period: "2021 — 2022",
  },
];

export type Interest = {
  title: string;
  description: string;
  icon: IconComponent;
};

export const interests: Interest[] = [
  {
    title: "Web Development",
    description:
      "Building responsive, accessible interfaces with React, TypeScript, and modern tooling.",
    icon: Code2,
  },
  {
    title: "Data Structures & Algorithms",
    description:
      "Practicing problem-solving across LeetCode, CodeChef, and GeeksforGeeks.",
    icon: BrainCircuit,
  },
];

/** Skill groups for the About page. Adjust freely. */
export const skillGroups: { category: string; items: string[] }[] = [
  {
    category: "Languages",
    items: ["Java", "Python", "C", "JavaScript", "TypeScript", "SQL"],
  },
  {
    category: "Frontend",
    items: ["React", "Next.js", "HTML5", "CSS3", "Tailwind CSS"],
  },
  {
    category: "Core CS",
    items: ["Data Structures", "Algorithms", "DBMS", "OOP", "Operating Systems"],
  },
  {
    category: "Tools",
    items: ["Git", "GitHub", "VS Code", "Figma"],
  },
];
