# Chopperla Purnima — Portfolio

Personal portfolio for Chopperla Purnima: projects, live competitive-programming
stats, certifications, an AI assistant grounded in her profile, and a contact
form that delivers real email.

Built with Next.js 16 (App Router), Tailwind CSS v4, GSAP, Framer Motion and
Lenis.

---

## Running locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript, no emit |
| `npm run check:mail` | Diagnose the Brevo email pipeline (`-- --send` to send a real test) |

## Environment

Every variable is documented in [`.env.example`](.env.example). `.env.local` is
gitignored and must never be committed — it holds live Brevo, NVIDIA and
Cloudflare R2 credentials.

**`NEXT_PUBLIC_SITE_URL` must be the real public URL.** Open Graph tags,
canonical links and `sitemap.xml` are all derived from it; left at
`localhost:3000`, every link shared on LinkedIn or WhatsApp advertises
localhost.

---

## Deployment

Deploy as a **Web Service**, not a Static Site.

A static export has no server, and this app needs one: `/api/chat` streams from
NVIDIA NIM, `/api/contact` sends through Brevo, `/api/stats` scrapes five
platforms, `middleware.ts` sets the security headers, and the Open Graph image
is generated per request. Those routes also hold the API keys, which is the
whole reason they run server-side. As a Static Site the build would succeed and
then 404 on all of them.

[`render.yaml`](render.yaml) is a ready-made Render blueprint. Set every
`sync: false` variable in the Render dashboard.

### Keeping it awake

Render's free tier suspends a web service after ~15 minutes of no traffic, and
the next visitor waits 30–60s for a cold start. Point an uptime monitor at:

```
GET https://<your-app>.onrender.com/health
```

It returns `{"status":"ok",...}` and answers `HEAD` too. A 5-minute interval is
enough. The check is deliberately shallow — it never calls Brevo, NVIDIA or the
stat scrapers, because a health check that hits third-party APIs every 5 minutes
would burn the email quota, attract rate limiting, and report the site as down
whenever someone else's service had a bad minute.

### Brevo gotcha

If Brevo's **Authorised IPs** setting is on, every API call fails with a `401`
that names an IP instead of the real problem. Turn the restriction **off** — a
serverless/managed host uses a different outbound IP on nearly every
invocation, so allowlisting one address works locally and breaks in production.
`npm run check:mail` diagnoses this precisely.

---

## Project layout

```
src/
  app/                 routes, API handlers, OG image, health check
  components/
    bits/              reactbits.dev-style effects (WebGL, GSAP, CSS)
    brand/             logo mark
    chat/              AI assistant widget + inline contact form
    motion/            scroll reveals, page transition
    stats/             dashboard, charts, contribution heatmaps
  lib/
    data/              profile, projects, certifications (edit content here)
    scrapers/          one module per platform, each fails independently
    motion.ts          shared easing/duration/spring tokens
  middleware.ts        CSP and security headers
```

Content lives in `src/lib/data/` — editing those files is how you update the
site; nothing is hardcoded into components.
