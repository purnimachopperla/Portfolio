import type { NextConfig } from "next";

/**
 * The public R2 host is known at build time, so the image allowlist can name
 * the exact bucket instead of trusting every `*.r2.dev` subdomain — which is a
 * shared domain where anyone can host anything.
 */
function r2Hostname(): string | null {
  const raw = process.env.NEXT_PUBLIC_R2_PUBLIC_HOST;
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
}

const r2Host = r2Hostname();

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Don't advertise the framework version to every visitor and scanner.
  poweredByHeader: false,

  images: {
    remotePatterns: [
      // Cloudflare R2 public bucket (certifications, portrait, resume).
      // Falls back to the shared r2.dev wildcard only if the host isn't set.
      ...(r2Host
        ? [{ protocol: "https" as const, hostname: r2Host }]
        : [{ protocol: "https" as const, hostname: "**.r2.dev" }]),
      // GitHub avatars / opengraph images.
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
    // An SVG fetched through the optimiser is served as-is and can carry
    // script; keep it off unless a trusted SVG source is genuinely needed.
    dangerouslyAllowSVG: false,
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
