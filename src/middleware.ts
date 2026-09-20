import { NextResponse, type NextRequest } from "next/server";

/**
 * Security headers, applied to every HTML response.
 *
 * ## Why this CSP allows 'unsafe-inline' for scripts
 *
 * The strict form of a CSP uses a per-request nonce. That is genuinely
 * stronger, but it is incompatible with static generation: the App Router
 * inlines its RSC payload as `self.__next_f.push(...)` <script> tags, and on a
 * statically generated page those tags are written at build time, long before
 * any request nonce exists. Turning this into a nonce policy therefore forces
 * every page to render per-request — a real cost, paid on a site whose pages
 * are pure content.
 *
 * What this policy still buys, which is most of the practical value here:
 *   - no script may be loaded from another origin (blocks the usual injected
 *     <script src="evil.com"> and a compromised third-party tag),
 *   - no plugins, no <base> retargeting, no posting forms off-site,
 *   - the site cannot be framed, so it cannot be clickjacked.
 *
 * The gap left open is injected *inline* script, which needs an HTML-injection
 * hole to exploit. This app has no such surface: nothing renders untrusted
 * HTML — assistant replies and form values go through React text nodes, and
 * the contact emails escape every interpolation.
 *
 * To move to strict mode later: generate a nonce here, add it to `script-src`
 * with `'strict-dynamic'`, read it in the root layout via `headers()`, and
 * pass it to next-themes' `nonce` prop. Expect all pages to become dynamic.
 */
/**
 * The public R2 origin, read once at module load. Only the exact bucket origin
 * is allowed through the CSP — not the whole shared *.r2.dev domain, where
 * anyone can host anything.
 */
const R2_ORIGIN = (() => {
  const raw = process.env.NEXT_PUBLIC_R2_PUBLIC_HOST;
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
})();

export function middleware(request: NextRequest) {
  const isDev = process.env.NODE_ENV !== "production";

  const csp = [
    `default-src 'self'`,

    // Same-origin scripts only. See the note above on 'unsafe-inline'.
    // 'unsafe-eval' is a dev-only concession to Turbopack's HMR client.
    isDev
      ? `script-src 'self' 'unsafe-inline' 'unsafe-eval'`
      : `script-src 'self' 'unsafe-inline'`,

    // Inline style *attributes* are unavoidable: Framer Motion animates by
    // writing element.style every frame, as do the pointer-tracked gradients.
    `style-src 'self' 'unsafe-inline'`,

    // next/font self-hosts every face, so no external font origin is needed.
    `font-src 'self' data:`,

    // Remote images are proxied through /_next/image (same origin); the R2 and
    // GitHub origins cover any direct <img> use.
    `img-src 'self' blob: data:${R2_ORIGIN ? ` ${R2_ORIGIN}` : " https://*.r2.dev"} https://avatars.githubusercontent.com`,

    // Every API this site calls is its own. The NVIDIA and Brevo keys are used
    // server-side only and must never appear in a browser request.
    isDev ? `connect-src 'self' ws: wss:` : `connect-src 'self'`,

    `media-src 'self'`,
    `worker-src 'self' blob:`,
    `manifest-src 'self'`,

    `object-src 'none'`,

    // Production: this site is never framed and never frames anything.
    // Development: same-origin framing is allowed so the app can be loaded in
    // a phone-sized iframe to check responsive layout — Chrome on Windows
    // refuses to size a real window below ~500px, so an iframe is the only way
    // to see a 390px viewport locally.
    isDev ? `frame-ancestors 'self'` : `frame-ancestors 'none'`,
    // The resume modal embeds the PDF from the R2 bucket, so that one origin
    // has to be frameable. Nothing else is.
    `frame-src 'self'${R2_ORIGIN ? ` ${R2_ORIGIN}` : ""}`,
    `base-uri 'self'`,
    `form-action 'self'`,

    ...(isDev ? [] : [`upgrade-insecure-requests`]),
  ].join("; ");

  const response = NextResponse.next();

  response.headers.set("Content-Security-Policy", csp);
  // Don't let a text/plain response get sniffed into something executable.
  response.headers.set("X-Content-Type-Options", "nosniff");
  // Belt-and-braces alongside frame-ancestors, for older browsers.
  if (!isDev) response.headers.set("X-Frame-Options", "DENY");
  // Send the origin cross-site, never the full path a visitor was reading.
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // Nothing on this site needs hardware, location or payment access.
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=()"
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("X-DNS-Prefetch-Control", "on");

  if (!isDev) {
    // Two years, subdomains included, preload-eligible. Only meaningful over
    // HTTPS, which is why it is not sent in development.
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }

  return response;
}

export const config = {
  // Everything except Next's immutable build output and the image optimiser —
  // those are static assets that gain nothing from a policy.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
