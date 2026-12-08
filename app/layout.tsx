import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif, Unbounded } from "next/font/google";
import { site } from "@/content/site";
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

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

// Pages override title/description; OG images come from opengraph-image.tsx files.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.pitch,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.pitch,
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.pitch,
  },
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
      className={`${geist.variable} ${unbounded.variable} ${instrumentSerif.variable} ${geistMono.variable} antialiased`}
      // Inline scripts (preloader flag) and providers set attributes on <html>.
      suppressHydrationWarning
    >
      <head>
        {/* Runs before paint so a repeat visit never flashes the preloader; a React component would mount too late. */}
        <script dangerouslySetInnerHTML={{ __html: preloadedHeadScript }} />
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
