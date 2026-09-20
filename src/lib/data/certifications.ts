/**
 * Certifications (PRD §6.5).
 *
 * Files live in the Cloudflare R2 bucket "purnimaportfolio" under
 * /Certificates/<Issuer>/<file>.pdf and are served via the public dev URL
 * (NEXT_PUBLIC_R2_PUBLIC_HOST). URLs are computed + encoded from the paths
 * below, so adding a cert is just adding an entry here.
 */

const R2_HOST = (
  process.env.NEXT_PUBLIC_R2_PUBLIC_HOST ||
  "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev"
).replace(/\/$/, "");

const CERT_ROOT = "Certificates";

export type Issuer =
  | "Anthropic"
  | "Cisco"
  | "HackerRank"
  | "LinkedIn"
  | "Oracle"
  | "Red Hat";

export type Certification = {
  id: string;
  title: string;
  issuer: Issuer;
  /** public URL of the PDF (for the modal viewer + download) */
  file: string;
  /** public URL of the .webp cover thumbnail */
  cover: string;
  skills: string[];
};

/** Brand accent (gradient stops) per issuer, for the placeholder cover cards. */
export const issuerBrand: Record<Issuer, { from: string; to: string; folder: string }> = {
  Anthropic: { from: "#D97757", to: "#C15F3C", folder: "Anthropic" },
  Cisco: { from: "#1BA0D7", to: "#0D6E9D", folder: "Cisco" },
  HackerRank: { from: "#2EC866", to: "#1BA94C", folder: "Hackerrank" },
  LinkedIn: { from: "#0A66C2", to: "#004182", folder: "Linkedin" },
  Oracle: { from: "#F80000", to: "#B30000", folder: "Oracle" },
  "Red Hat": { from: "#EE0000", to: "#A30000", folder: "RedHat" },
};

// Raw entries — issuer + filename (within that issuer's folder).
const raw: Array<
  Omit<Certification, "file" | "cover"> & { filename: string }
> = [
  // --- Anthropic ---
  {
    id: "anthropic-claude-code-in-action",
    title: "Claude Code in Action",
    issuer: "Anthropic",
    filename: "ClaudeCodeInAction.pdf",
    skills: ["Claude Code", "AI Tooling"],
  },
  {
    id: "anthropic-claude-with-api",
    title: "Claude with the Anthropic API",
    issuer: "Anthropic",
    filename: "ClaudeWithAnthropicAPI.pdf",
    skills: ["Anthropic API", "LLMs"],
  },
  {
    id: "anthropic-agent-skills",
    title: "Introduction to Agent Skills",
    issuer: "Anthropic",
    filename: "IntroductionToAgentSkills.pdf",
    skills: ["AI Agents", "Skills"],
  },
  {
    id: "anthropic-mcp",
    title: "Introduction to Model Context Protocol",
    issuer: "Anthropic",
    filename: "IntroductionToModelContextProtocol.pdf",
    skills: ["MCP", "AI Integration"],
  },

  // --- Cisco ---
  {
    id: "cisco-css-essentials",
    title: "CSS Essentials",
    issuer: "Cisco",
    filename: "CSS_Essentials.pdf",
    skills: ["CSS", "Web"],
  },
  {
    id: "cisco-c-essentials",
    title: "C Essentials",
    issuer: "Cisco",
    filename: "C_Essentials.pdf",
    skills: ["C", "Programming"],
  },
  {
    id: "cisco-cpp-advanced",
    title: "C++ Advanced",
    issuer: "Cisco",
    filename: "Cpp_Advanced.pdf",
    skills: ["C++", "OOP"],
  },
  {
    id: "cisco-cpp-essentials-1",
    title: "C++ Essentials 1",
    issuer: "Cisco",
    filename: "Cpp_Essentials_1.pdf",
    skills: ["C++", "Fundamentals"],
  },
  {
    id: "cisco-cpp-essentials-2",
    title: "C++ Essentials 2",
    issuer: "Cisco",
    filename: "Cpp_Essentials_2.pdf",
    skills: ["C++", "Intermediate"],
  },
  {
    id: "cisco-html-essentials",
    title: "HTML Essentials",
    issuer: "Cisco",
    filename: "HTML_Essentials_certificate.pdf",
    skills: ["HTML", "Web"],
  },

  // --- HackerRank ---
  {
    id: "hackerrank-css",
    title: "CSS (HackerRank)",
    issuer: "HackerRank",
    filename: "CSS_Hackerrank.pdf",
    skills: ["CSS", "Frontend"],
  },
  {
    id: "hackerrank-sql",
    title: "SQL (HackerRank)",
    issuer: "HackerRank",
    filename: "SQL_Hackerrank.pdf",
    skills: ["SQL", "Databases"],
  },

  // --- LinkedIn Learning ---
  {
    id: "linkedin-docker-foundations",
    title: "Docker Foundations Professional Certificate",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_Docker Foundations Professional Certificate.pdf",
    skills: ["Docker", "DevOps"],
  },
  {
    id: "linkedin-elasticsearch",
    title: "Elasticsearch Essential Training",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_Elasticsearch Essential Training.pdf",
    skills: ["Elasticsearch", "Search"],
  },
  {
    id: "linkedin-kubernetes-microservices",
    title: "Kubernetes: Microservices",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_Kubernetes Microservices.pdf",
    skills: ["Kubernetes", "Microservices"],
  },
  {
    id: "linkedin-learning-docker",
    title: "Learning Docker",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_Learning Docker.pdf",
    skills: ["Docker", "Containers"],
  },
  {
    id: "linkedin-learning-python",
    title: "Learning Python",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_Learning Python.pdf",
    skills: ["Python", "Programming"],
  },
  {
    id: "linkedin-processing-text-python",
    title: "Processing Text with Python Essential Training",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_Processing Text with Python Essential Training.pdf",
    skills: ["Python", "NLP"],
  },
  {
    id: "linkedin-react-essential",
    title: "React Essential Training",
    issuer: "LinkedIn",
    filename: "CertificateOfCompletion_React Essential Training.pdf",
    skills: ["React", "Frontend"],
  },

  // --- Oracle ---
  {
    id: "oracle-dbms",
    title: "Database Management (Oracle)",
    issuer: "Oracle",
    filename: "DBMS_ORACLE.pdf",
    skills: ["DBMS", "SQL"],
  },
  {
    id: "oracle-java-foundations",
    title: "Java Foundations (Oracle)",
    issuer: "Oracle",
    filename: "JFO_Oracle.pdf",
    skills: ["Java", "Fundamentals"],
  },
  {
    id: "oracle-oci",
    title: "Oracle Cloud Infrastructure Foundations",
    issuer: "Oracle",
    filename: "OCI_Oracle_1.pdf",
    skills: ["OCI", "Cloud"],
  },

  // --- Red Hat ---
  {
    id: "redhat-rha",
    title: "Red Hat System Administration (RHA)",
    issuer: "Red Hat",
    filename: "Red_Hat_Administration(RHA).pdf",
    skills: ["Linux", "Sysadmin"],
  },
  {
    id: "redhat-rh134",
    title: "Red Hat System Administration II (RH134)",
    issuer: "Red Hat",
    filename: "redhat_rh134.pdf",
    skills: ["Linux", "RHEL"],
  },
];

/** Build a public, URL-encoded R2 link for the cert PDF. */
export function certUrl(issuer: Issuer, filename: string): string {
  const folder = issuerBrand[issuer].folder;
  return `${R2_HOST}/${encodeURI(`${CERT_ROOT}/${folder}/${filename}`)}`;
}

/** Build the .webp cover URL (mirrors the PDF path under /webp/certificates). */
export function certCoverUrl(issuer: Issuer, filename: string): string {
  const folder = issuerBrand[issuer].folder;
  const webp = filename.replace(/\.pdf$/i, ".webp");
  return `${R2_HOST}/${encodeURI(`webp/certificates/${folder}/${webp}`)}`;
}

export const certifications: Certification[] = raw.map((c) => ({
  id: c.id,
  title: c.title,
  issuer: c.issuer,
  skills: c.skills,
  file: certUrl(c.issuer, c.filename),
  cover: certCoverUrl(c.issuer, c.filename),
}));

export const hasRealCertifications = certifications.length > 0;

/** Distinct issuers present, in a friendly order, for filter tabs. */
export const issuers: Issuer[] = (
  ["Anthropic", "Cisco", "LinkedIn", "Oracle", "Red Hat", "HackerRank"] as Issuer[]
).filter((i) => certifications.some((c) => c.issuer === i));

export const resumeUrl = `${R2_HOST}/${encodeURI(
  `${CERT_ROOT}/Resume/Resume.pdf`
)}`;
