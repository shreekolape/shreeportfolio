import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono, Instrument_Serif, Unbounded } from "next/font/google";
import { site, visibleSocials } from "@/content/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/cursor/CustomCursor";
import { Preloader } from "@/components/preloader/Preloader";
import { ScrollReveal } from "@/components/transitions/ScrollReveal";
import { GridColumns } from "@/components/grid/GridColumns";
import { StarDefs } from "@/components/blade/Star";
import { BladeThread } from "@/components/blade/BladeThread";
import { preloadedHeadScript } from "@/lib/preloader";
import { siteUrl } from "@/lib/siteUrl";
import { Providers } from "./providers";
import "./globals.css";

// Geist (UI, headings, body) and Unbounded (the big name, page titles, the
// wordmark) are preloaded; the accent serif and mono load on demand.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  weight: ["700", "800"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

// Instrument Serif has no variable version on Google Fonts: only its 400 italic is used.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

// Fraunces is the brand face only: the k.shree wordmark (600, set at the 144 optical size) and the
// tagline (italic 400). Variable, with its optical-size axis; preloaded, as the header shows it.
const fraunces = Fraunces({
  variable: "--f-brand",
  axes: ["opsz"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

// Preloaded: the hero's meta row and the header's clock show it on the first screen.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

const { brand } = site;

// Pages override title/description. The site's OG image is app/opengraph-image.png and the
// icons are in public/brand (both from `npm run brand`); routes with their own card keep
// their opengraph-image.tsx.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: brand.title, template: `%s · ${brand.name}` },
  description: brand.description,
  applicationName: brand.name,
  authors: [{ name: site.name }],
  creator: site.name,
  icons: {
    icon: [
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: { url: "/brand/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    type: "website",
    siteName: brand.name,
    title: brand.title,
    description: brand.description,
  },
  twitter: {
    card: "summary_large_image",
    title: brand.title,
    description: brand.description,
  },
};

/** Who is behind the site, for search engines. */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: brand.name,
  url: siteUrl,
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressCountry: "IN" },
  sameAs: visibleSocials.map((s) => s.href),
};

export const viewport: Viewport = {
  themeColor: "#f3f0ea",
  colorScheme: "light",
  // Edge to edge on notched phones; the header, gutters, menu and footer pad themselves by the safe-area insets.
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-env={process.env.NODE_ENV}
      className={`${geist.variable} ${unbounded.variable} ${instrumentSerif.variable} ${fraunces.variable} ${geistMono.variable} antialiased`}
      // Inline scripts (preloader flag) and providers set attributes on <html>.
      suppressHydrationWarning
    >
      <head>
        {/* Runs before paint so a repeat visit never flashes the preloader; a React component would mount too late. */}
        <script dangerouslySetInnerHTML={{ __html: preloadedHeadScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }} />
        <noscript>
          <style>{".preloader{display:none}"}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <StarDefs />
          <Preloader />
          <GridColumns />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <BladeThread />
          <CustomCursor />
          <ScrollReveal />
        </Providers>
      </body>
    </html>
  );
}
