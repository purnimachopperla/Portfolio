/**
 * Central site configuration.
 * Edit this file to update global metadata, navigation, and the base URL.
 */

export const siteConfig = {
  name: "Chopperla Purnima",
  shortName: "Purnima",
  role: "B.Tech IT Student · Web Developer · DSA Enthusiast",
  tagline:
    "Third-year Information Technology student building thoughtful web experiences and sharpening my problem-solving one algorithm at a time.",
  description:
    "Portfolio of Chopperla Purnima — B.Tech (IT) student at Aditya College of Engineering and Technology. Projects, live competitive-programming stats, certifications, and contact.",
  /**
   * Base for every absolute URL: Open Graph tags, the canonical link,
   * sitemap.xml and robots.txt.
   *
   * The fallback is the real deployed origin, not a placeholder. It used to be
   * a domain that doesn't exist, so a deploy without NEXT_PUBLIC_SITE_URL set
   * advertised `http://localhost:3000` to every crawler and every link
   * preview — which is exactly what happened on the first Render deploy.
   *
   * Setting NEXT_PUBLIC_SITE_URL still takes priority and is what you change
   * when a custom domain is added. Note it is inlined at build time, so
   * changing it in the host's dashboard requires a redeploy to take effect.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://purnima-portfolio.onrender.com",
  locale: "en_IN",
  // Resume PDF served from the Cloudflare R2 public bucket.
  resumePath: `${(
    process.env.NEXT_PUBLIC_R2_PUBLIC_HOST ||
    "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev"
  ).replace(/\/$/, "")}/Certificates/Resume/Resume.pdf`,
} as const;

export type NavItem = { label: string; href: string };

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Stats", href: "/stats" },
  { label: "Certifications", href: "/certifications" },
  { label: "Contact", href: "/contact" },
];
