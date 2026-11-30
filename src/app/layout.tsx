import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/site";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChatLoader } from "@/components/chat/chat-loader";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollProgress } from "@/components/bits/scroll-progress";
import { ConsoleSignature } from "@/components/console-signature";
import { ResumeModal } from "@/components/resume-modal";
import { profile, socials, skillGroups } from "@/lib/data/profile";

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

const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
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
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `Portfolio of ${siteConfig.name}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
    images: ["/twitter-image"],
  },
  other: {
    "geo.region": "IN-AP",
    "geo.placename": "Andhra Pradesh, India",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f2eb" },
    { media: "(prefers-color-scheme: dark)", color: "#14110f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.url}/#person`,
    name: profile.name,
    url: siteConfig.url,
    jobTitle: "Information Technology Undergraduate and Web Developer",
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
    sameAs: socials.map((social) => social.url),
    knowsAbout: skillGroups.flatMap((group) => group.items),
  };

  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrains.variable} ${nunito.variable}`}
    >
      <body>
        <script type="application/ld+json">
          {JSON.stringify(personJsonLd).replace(/</g, "\\u003c")}
        </script>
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
          <ChatLoader />
          <ScrollProgress />
          <ConsoleSignature />
          <ResumeModal />
        </Providers>
      </body>
    </html>
  );
}
