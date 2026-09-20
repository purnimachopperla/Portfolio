# Product Requirements Document (PRD)
## Personal Portfolio Website — Chopperla Purnima

**Version:** 1.0
**Owner:** Chopperla Purnima
**Prepared for:** Claude Code build session
**Last updated:** 2026-09-20

---

## 1. Overview

A personal portfolio website for Chopperla Purnima, a B.Tech (IT) 3rd-year student at Aditya College of Engineering and Technology, showcasing her academic profile, technical projects, competitive programming stats, certifications, and providing a way for recruiters/visitors to get in touch and interact with an AI assistant trained on her profile data.

The site should feel modern, animated, and interactive — not a static resume page — leveraging component libraries, GSAP, and Framer Motion for a polished, professional feel that stands out to recruiters and collaborators.

---

## 2. Goals

- Present a professional, memorable personal brand for internships/placements.
- Auto-display **live, up-to-date coding-platform stats** (no manual updates needed).
- Offer an **AI chat assistant** that can answer visitor questions about Purnima's background, skills, and projects.
- Allow visitors to **contact her directly** via an integrated, spam-resistant mail pipeline.
- Host and showcase **certifications** stored externally (Cloudflare R2).
- Be fast, responsive, accessible, and easy to maintain/extend over time.

### Non-Goals
- No CMS/admin dashboard in v1 (content is code/config-driven).
- No user accounts or authentication system for visitors.
- No blog/CMS engine in v1 (can be a fast-follow).

---

## 3. Target Audience

- Recruiters and hiring managers (internships, placements).
- Fellow students / open-source collaborators.
- Faculty / competition organizers reviewing her profile.

---

## 4. Content Inventory (Source Data)

### 4.1 Profile
| Field | Value |
|---|---|
| Name | Chopperla Purnima |
| Gender | Female |
| Current study | B.Tech, 3rd Year |
| College | Aditya College of Engineering and Technology, Surampalem |
| Branch | Information Technology |
| Current CGPA | 8.96 |
| 10th Schooling | Siddhartha E.M. School, Korukonda |
| Intermediate (11th–12th) | Sri Chaitanya Junior College, Rajahmundry (Prakash Nagar) |
| Interests / Hobbies | Web Development, Data Structures & Algorithms |

> **Note:** Date of birth is stored as source data only; it is **not recommended** for public display. Public age/DOB disclosure on a resume-style site is generally discouraged for privacy/safety reasons.

### 4.2 Projects
1. **AI Health Care** — (details TBD: add tech stack, problem statement, your role, outcomes)
2. **Student Academic Management System** — (add tech stack, features, your role)
3. **Focus Management System** — (add tech stack, features, your role)

> Action item: for each project, gather — short description, tech stack, your role, screenshots/GIFs, live link (if any), and GitHub repo link, so Claude Code can build proper project cards.

### 4.3 Platform Links (used for live stats + footer/social icons)
| Platform | URL |
|---|---|
| GitHub | https://github.com/purnimachopperla |
| LinkedIn | https://www.linkedin.com/in/purnima-chopperla-7ba2b532a/ |
| LeetCode | https://leetcode.com/u/Purnima_891/ |
| CodeChef | https://www.codechef.com/users/purnima_8919 |
| GeeksforGeeks | https://www.geeksforgeeks.org/profile/purnima_30 |
| HackerRank | https://www.hackerrank.com/profile/24p31a1206 |
| Instagram | https://www.instagram.com/purnimaaa._.__/ |

### 4.4 Contact
- Email: chopperlapurnima@gmail.com (recommend routing through a contact form + Brevo rather than displaying raw mailto/phone publicly)
- Phone: _redacted — kept out of version control_ (recommend **not** displaying publicly; keep for personal records/resume PDF only)

### 4.5 Certifications
- To be stored in a **Cloudflare R2 bucket**; links to be supplied later and added to a `certifications.json` config file that the frontend reads to render a certifications gallery.

---

## 5. Information Architecture / Site Structure

```
/                → Home (hero, quick intro, CTA to resume/contact)
/about           → About (education timeline, bio, interests)
/projects        → Projects grid (3 projects, expandable for more)
/projects/[slug] → Project detail page (optional, if enough content per project)
/stats           → Live coding stats dashboard (LeetCode, CodeChef, GFG, HackerRank, GitHub)
/certifications  → Certification gallery (pulled from R2 bucket links/config)
/contact         → Contact form (Brevo-powered) + social links
(Global) Chat widget → AI assistant (NVIDIA NIM), available on all pages
```

---

## 6. Feature Requirements

### 6.1 Home Page
- Animated hero section (name, role/title, short tagline) using GSAP + Framer Motion entrance animations.
- Quick links to Projects, Resume (PDF download), Contact.
- Snapshot strip of live stats (e.g., total DSA problems solved, GitHub contributions) pulled from the stats backend.

### 6.2 About Page
- Education timeline component: 10th → Intermediate → B.Tech, with institution names, place, and CGPA/marks.
- Interests/hobbies section (Web Development, DSA) with visual tags/icons.
- Short personal bio (to be written).

### 6.3 Projects Page
- Card-based grid layout (reactbits.dev components) with hover animations (Framer Motion).
- Each card: title, 1–2 line description, tech stack chips, GitHub/live links.
- Filter/tag by tech stack (optional v1.1).

### 6.4 Live Coding Stats Page
- Displays real-time (or periodically refreshed) stats scraped from:
  - **LeetCode** — problems solved (easy/med/hard), ranking, contest rating.
  - **CodeChef** — rating, stars, problems solved.
  - **GeeksforGeeks** — coding score, problems solved, institute rank.
  - **HackerRank** — badges, stars, domains.
  - **GitHub** — public repos, contributions graph, streak, top languages.
- Data visualized with charts (bar/radar/heatmap) using a charting library (e.g., Recharts) with animated transitions.
- Backed by a Python scraping service (see §7.2) with a caching layer to avoid live-scraping on every page load.

### 6.5 Certifications Page
- Gallery/grid of certification cards (image thumbnail + title + issuing body + date).
- Images/PDFs served from Cloudflare R2 via public URLs, referenced in a config file (`certifications.json` or a small DB table).
- Lightbox/modal to view full certificate.

### 6.6 Contact Page
- Contact form: name, email, subject, message.
- On submit → backend sends email via **Brevo (Sendinblue) transactional email API** to chopperlapurnima@gmail.com, plus an optional auto-reply/confirmation to the sender.
- Basic spam protection (honeypot field + rate limiting; optionally reCAPTCHA v3).
- Social icons linking to all platforms in §4.3.

### 6.7 AI Chat Assistant ("Ask about Purnima")
- Floating chat widget available site-wide.
- Powered by **NVIDIA NIM API** (specify which model, e.g., a Llama/Mistral NIM endpoint — to be finalized).
- Grounded via a system prompt / lightweight RAG containing: profile data, project descriptions, skills, and links from this PRD — so answers stay accurate and on-brand.
- Guardrails: should decline unrelated/off-topic or inappropriate requests, and should not fabricate stats — should defer to the live-stats page for numbers instead of guessing.
- Streaming responses for a snappy feel; loading/typing indicator.

---

## 7. Technical Architecture

### 7.1 Frontend
- **Framework:** React + TypeScript (Next.js recommended for routing, SEO, and image optimization — confirm with Claude Code if App Router is preferred).
- **Styling/Components:** Tailwind CSS + **reactbits.dev** component library via its MCP server integration in Claude Code.
- **Animation:** GSAP (scroll-triggered/timeline animations) + Framer Motion (page transitions, hover/tap micro-interactions).
- **Charts:** Recharts or Chart.js for the stats dashboard.
- **State/data fetching:** React Query (TanStack Query) for stats/certifications data with caching.

### 7.2 Backend
- **Scraper service (Python):**
  - Individual scraper modules per platform (LeetCode, CodeChef, GFG, HackerRank, GitHub).
  - Prefer official/public APIs where they exist (e.g., GitHub REST API, LeetCode has community GraphQL endpoints) over raw HTML scraping, for reliability.
  - Scheduled job (cron / background worker) to refresh stats periodically (e.g., every 1–6 hours) and cache results (DB or JSON file / Redis) rather than scraping on every visitor request.
  - Expose results via a small REST/GraphQL API (FastAPI recommended) that the frontend calls.
- **Contact/Mail service:** Endpoint that receives the contact form payload, validates it, and calls the **Brevo** transactional email API.
- **AI chat service:** Backend endpoint that proxies chat requests to the **NVIDIA NIM API**, injecting the grounding context/system prompt server-side (so the model/API key isn't exposed client-side).
- **Certifications:** Simple config/DB table storing R2 object URLs + metadata (title, issuer, date); served via API or static JSON.

### 7.3 Storage
- **Cloudflare R2** — certification images/PDFs (public bucket or signed URLs).
- Small database (e.g., SQLite/Postgres) or flat JSON/config files for: cached stats, certifications metadata, project metadata.

### 7.4 Suggested Tech Stack Summary
| Layer | Choice |
|---|---|
| Frontend framework | Next.js + TypeScript |
| UI components | reactbits.dev (via MCP), Tailwind CSS |
| Animation | GSAP, Framer Motion |
| Charts | Recharts |
| Backend (API) | Python — FastAPI |
| Scrapers | Python (requests/BeautifulSoup/Playwright as needed per platform) |
| AI Chat | NVIDIA NIM API |
| Email | Brevo API |
| File storage | Cloudflare R2 |
| Hosting (suggested) | Frontend: Vercel; Backend: Railway/Render/Fly.io (TBD) |

---

## 8. Non-Functional Requirements

- **Performance:** Lighthouse score 90+ on mobile/desktop; lazy-load images and charts.
- **Responsiveness:** Mobile-first design, tested at 360px, 768px, 1024px, 1440px breakpoints.
- **Accessibility:** Semantic HTML, keyboard navigation, sufficient color contrast, alt text for images/certs.
- **SEO:** Meta tags, Open Graph tags, sitemap.xml, robots.txt.
- **Security:** API keys (NVIDIA NIM, Brevo, R2 credentials) stored server-side only via environment variables — never exposed to the client bundle. Rate-limit chat and contact endpoints.
- **Reliability:** Scraper failures for one platform should not break the whole stats page — show graceful fallback ("stats temporarily unavailable") per platform.
- **Legal/ToS note:** Some platforms restrict scraping in their Terms of Service. Prefer official APIs where available (GitHub); for others, scrape conservatively (low frequency, cache aggressively, identify with a proper User-Agent) to reduce risk of being blocked.

---

## 9. Open Questions / Items Needed Before Full Build

1. Detailed descriptions, tech stacks, and screenshots for the 3 projects.
2. A short personal bio/summary paragraph for the About/Home page.
3. Certification links from the R2 bucket (pending upload).
4. Confirm whether phone number/DOB should appear anywhere on the public site.
5. Preferred visual theme/color palette (or should Claude Code propose one?).
6. Which specific NVIDIA NIM model to use for the chat assistant.
7. Whether a resume PDF download should be included on the Home page.
8. Domain name / hosting preference.

---

## 10. Suggested Build Phases

| Phase | Scope |
|---|---|
| 1 | Project scaffolding (Next.js + TS + Tailwind), design system setup, reactbits.dev MCP wiring |
| 2 | Static pages: Home, About, Projects, Contact (UI only, no live data) |
| 3 | Backend: FastAPI setup, contact form → Brevo integration |
| 4 | Python scrapers + stats API + Stats page with charts |
| 5 | Certifications page + R2 integration |
| 6 | AI chat assistant (NVIDIA NIM) integration |
| 7 | Animations pass (GSAP + Framer Motion polish across all pages) |
| 8 | QA: responsiveness, accessibility, performance, SEO, deploy |

---

*End of PRD.*
