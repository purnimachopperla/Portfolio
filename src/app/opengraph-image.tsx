import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";
import { profile } from "@/lib/data/profile";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social preview card.
 *
 * Every link to this site shared on LinkedIn, WhatsApp or Slack was rendering
 * as a blank grey box, which for a portfolio whose entire job is being *sent
 * to people* is the highest-leverage image on the site.
 *
 * Generated rather than hand-designed so it can never drift from the profile
 * data it describes.
 */

/**
 * Satori needs a real font binary and cannot read woff2, which is all that
 * next/font leaves on disk. Google's CSS endpoint serves TTF when asked with
 * an older User-Agent, and `text=` subsets the file to just the glyphs we
 * render — a few KB instead of a few hundred.
 *
 * Returns null on any failure: a social image that falls back to the default
 * typeface is a cosmetic loss, a build that fails because a font CDN blipped
 * is an outage.
 */
async function loadFont(
  family: string,
  text: string,
  weight: number
): Promise<ArrayBuffer | null> {
  try {
    const url =
      `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}` +
      `&text=${encodeURIComponent(text)}`;

    const css = await fetch(url, {
      headers: {
        // A UA without woff2 support makes Google fall back to TTF.
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_6_8) AppleWebKit/533.20.25 (KHTML, like Gecko) Version/5.0.4 Safari/533.20.27",
      },
    }).then((r) => (r.ok ? r.text() : ""));

    const src = css.match(/src:\s*url\((.+?)\)\s*format\('(?:opentype|truetype)'\)/);
    if (!src) return null;

    const res = await fetch(src[1]);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const name = siteConfig.name;
  const headline = profile.headline;
  const facts = [
    `CGPA ${profile.cgpa}/10`,
    profile.currentStudy,
    profile.location,
  ];

  const displayText = name;
  const bodyText = [headline, ...facts, "Open to internships", siteConfig.url].join(" ");

  const [display, body] = await Promise.all([
    loadFont("Fraunces", displayText, 600),
    loadFont("Inter", bodyText, 500),
  ]);

  const fonts = [
    ...(display
      ? [{ name: "Fraunces", data: display, weight: 600 as const, style: "normal" as const }]
      : []),
    ...(body
      ? [{ name: "Inter", data: body, weight: 500 as const, style: "normal" as const }]
      : []),
  ];

  const displayFamily = display ? "Fraunces" : "serif";
  const bodyFamily = body ? "Inter" : "sans-serif";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#faf7f2",
          // Satori's radial-gradient support is poor — it renders the warm
          // washes from the site as muddy grey. A linear gradient it handles
          // correctly, so the card uses that plus a solid accent rule.
          backgroundImage:
            "linear-gradient(135deg, #faf7f2 0%, #fdecd8 55%, #fde3dd 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: 10,
            display: "flex",
            backgroundImage: "linear-gradient(90deg, #ea580c, #fb7185)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/*
            The full-moon mark, rebuilt from divs. Satori supports a subset of
            SVG, and border-radius on a div is the one primitive it renders
            identically every time.
          */}
          <div
            style={{
              display: "flex",
              position: "relative",
              width: 56,
              height: 56,
              borderRadius: 999,
              backgroundColor: "#ea580c",
            }}
          >
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: 12,
                top: 4,
                width: 34,
                height: 34,
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.20)",
              }}
            />
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: 8,
                top: 30,
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: "rgba(0,0,0,0.12)",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: bodyFamily,
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#6b625b",
            }}
          >
            {headline}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: displayFamily,
              fontSize: 104,
              lineHeight: 1.02,
              color: "#1c1917",
              letterSpacing: -2,
            }}
          >
            {name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              gap: 14,
              alignItems: "center",
              fontFamily: bodyFamily,
              fontSize: 26,
              color: "#6b625b",
            }}
          >
            {facts.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                {i > 0 && <div style={{ display: "flex", color: "#d8cbb8" }}>/</div>}
                <div style={{ display: "flex" }}>{f}</div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 22px",
              borderRadius: 999,
              backgroundColor: "#ffffff",
              border: "1px solid #e7ddd0",
              fontFamily: bodyFamily,
              fontSize: 22,
              color: "#1c1917",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: "#16a34a",
              }}
            />
            Open to internships
          </div>

          <div
            style={{
              display: "flex",
              fontFamily: bodyFamily,
              fontSize: 22,
              color: "#ea580c",
            }}
          >
            {siteConfig.url.replace(/^https?:\/\//, "")}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
