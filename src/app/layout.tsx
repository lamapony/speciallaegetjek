import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/Site";
import { SampleBanner } from "@/components/SampleBanner";
import { DATA } from "@/lib/data";
import { INDEXABLE, SITE_URL } from "@/lib/constants";
import "./globals.css";

// Self-hosted at build time by next/font: no request to Google at runtime. "swap" keeps text visible.
const brand = Atkinson_Hyperlegible_Next({ subsets: ["latin"], weight: ["400", "700"], display: "swap", variable: "--font-brand", adjustFontFallback: false });

const description =
  "Se den gennemsnitlige ventetid til behandling på sygehus i din region, sammenlignet med resten af landet. Officielle tal fra Sundhedsdatastyrelsen, med dato og kilde.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Speciallægetjek: ventetid til behandling i din region", template: "%s | Speciallægetjek" },
  description,
  alternates: { canonical: "/" },
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  // Approved logo (direction A, three-bar queue). Files are copied unchanged from the approved pack into public/.
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "da_DK",
    siteName: "Speciallægetjek",
    title: "Hvor længe venter man på behandling?",
    description,
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Speciallægetjek: ventetid til behandling, efter region" }],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f2f5f4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="da" className={brand.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#indhold" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-surface focus:p-3">
          Gå til indhold
        </a>
        <SampleBanner sample={DATA.sample} />
        <SiteHeader />
        <main id="indhold" className="mx-auto w-full max-w-[72rem] flex-1 px-3 pb-16 xs:px-4 sm:px-6">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
