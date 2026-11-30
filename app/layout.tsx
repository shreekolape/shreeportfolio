import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono, Kalam, Syne } from "next/font/google";
import { site } from "@/content/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/cursor/CustomCursor";
import { Preloader } from "@/components/preloader/Preloader";
import { ScrollReveal } from "@/components/transitions/ScrollReveal";
import { GridColumns } from "@/components/grid/GridColumns";
import { GridDrift } from "@/components/ui/GridDrift";
import { preloadedHeadScript } from "@/lib/preloader";
import { siteUrl } from "@/lib/siteUrl";
import { Providers } from "./providers";
import "./globals.css";

// Display, body and mono faces are preloaded (mono sets the labels and chips above the fold, and
// a late swap would rewrap them); the accent serif and hand load on demand.
const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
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

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

// Handwritten markup notes and the preloader greetings. Kalam has no variable
// version: static 300 and 400, with Devanagari for "नमस्ते" and "नमस्कार".
const kalam = Kalam({
  variable: "--font-kalam",
  weight: ["300", "400"],
  subsets: ["latin", "devanagari"],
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
  themeColor: "#0a2a8f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-env={process.env.NODE_ENV}
      className={`${syne.variable} ${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${kalam.variable} antialiased`}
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
          <Preloader />
          <GridColumns />
          <GridDrift />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CustomCursor />
          <ScrollReveal />
        </Providers>
      </body>
    </html>
  );
}
