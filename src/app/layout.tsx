import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/site";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChatWidget } from "@/components/chat/chat-widget";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { PageTransition } from "@/components/motion/page-transition";
import { ClickSpark } from "@/components/bits/click-spark";
import { ScrollProgress } from "@/components/bits/scroll-progress";
import { ConsoleSignature } from "@/components/console-signature";
import { ResumeModal } from "@/components/resume-modal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

// Editorial display serif — used for large headings to give the site a
// distinctive, art-directed voice instead of an all-sans template look.
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz", "SOFT", "WONK"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "Chopperla Purnima",
    "portfolio",
    "web developer",
    "B.Tech IT",
    "Aditya College of Engineering and Technology",
    "React",
    "Next.js",
    "DSA",
    "competitive programming",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Deliberately no maximumScale/userScalable: pinch-zoom is an accessibility
  // feature, and disabling it is the single most common mobile a11y failure.
  // viewportFit "cover" lets the page use the full screen on notched phones —
  // the fixed controls pad themselves with env(safe-area-inset-*) to match.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#14110f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* The font variables go on <html>, not <body>. The font stacks in
       globals.css are declared on :root, and a custom property can only
       substitute values visible at the element where the declaration lives —
       from :root, a --font-* set on <body> is invisible, so every stack
       collapsed to the browser default while the real faces loaded unused. */
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrains.variable} ${fraunces.variable}`}
    >
      <body>
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-foreground"
          >
            Skip to content
          </a>
          <SmoothScroll>
            <Navbar />
            <main id="main">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
          </SmoothScroll>
          <ChatWidget />
          {/* Decorative click feedback. Fine-pointer only and a no-op under
              prefers-reduced-motion. */}
          <ClickSpark />
          <ScrollProgress />
          <ConsoleSignature />
          <ResumeModal />
        </Providers>
      </body>
    </html>
  );
}
