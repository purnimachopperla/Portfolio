"use client";

/**
 * Last-resort boundary: this only renders when the root layout itself threw,
 * so it must supply its own <html>/<body> and cannot rely on providers, fonts
 * or global CSS having loaded. Everything here is inline and dependency-free
 * on purpose — a fallback that needs the thing that just failed is not a
 * fallback.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#faf7f2",
          color: "#1c1917",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          textAlign: "center",
        }}
      >
        <div>
          <p style={{ margin: 0, letterSpacing: "0.2em", fontSize: 12, color: "#ea580c" }}>
            SOMETHING BROKE
          </p>
          <h1 style={{ margin: "12px 0 0", fontSize: 32, fontWeight: 500 }}>
            This page couldn&apos;t load
          </h1>
          <p style={{ margin: "12px 0 0", color: "#6b625b", maxWidth: 420 }}>
            A problem stopped the site from starting up. Reloading usually fixes it.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              minHeight: 44,
              padding: "0 22px",
              borderRadius: 999,
              border: "none",
              background: "#ea580c",
              color: "#fff",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
          {error.digest && (
            <p style={{ marginTop: 20, fontSize: 12, color: "#a8a099" }}>
              Reference: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
