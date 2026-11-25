import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/Site";
import { SampleBanner } from "@/components/SampleBanner";
import { DATA } from "@/lib/data";
import { INDEXABLE, SITE_URL } from "@/lib/constants";
import { HOME_DESCRIPTION, HOME_OG, withSiteName } from "@/lib/seo";
import "./globals.css";

// Self-hosted at build time by next/font: no request to Google at runtime. "swap" keeps text visible.
const brand = Atkinson_Hyperlegible_Next({ subsets: ["latin"], weight: ["400", "700"], display: "swap", variable: "--font-brand", adjustFontFallback: false });


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Speciallægetjek: ventetid til behandling i din region", template: withSiteName("%s") },
  description: HOME_DESCRIPTION,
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
  // No canonical and no og:url here: a page that sets none (the 404) must not claim to be the front page (v2 r2).
  openGraph: HOME_OG,
};

/**
 * Before the first paint: a shared link to a choice (`/#behandling=...`) hides the answer panel until the tool has
 * read the link, so the default figure never flashes first. Gives up after 3 s in case the script never starts.
 * `data-js` shows controls that need the script (`data-js-only`, the share button, funnel pass 23.11.2026 g) from the
 * first paint, so they never appear late and push the page down, and stay hidden where they could do nothing.
 */
const PENDING = `(function(){try{document.documentElement.setAttribute("data-js","");if(location.pathname==="/"&&/(^#|&)(behandling|region)=/.test(location.hash)){var d=document.documentElement;d.setAttribute("data-pending","");setTimeout(function(){d.removeAttribute("data-pending")},3000)}}catch(e){}})();`;

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f2f5f4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the inline script may set data-pending on <html> before React starts.
    <html lang="da" className={brand.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PENDING }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#indhold" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-surface focus:p-3">
          Gå til indhold
        </a>
        <SampleBanner sample={DATA.sample} />
        <SiteHeader />
        <main id="indhold" tabIndex={-1} className="mx-auto outline-none w-full max-w-[72rem] flex-1 px-3 pb-16 xs:px-4 sm:px-6">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
