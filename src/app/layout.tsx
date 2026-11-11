import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { TransitionOverlay } from "@/components/motion/TransitionOverlay";
import { CursorMarquee } from "@/components/motion/CursorMarquee";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildWebsiteAndOrgGraph } from "@/lib/seo/schema";
import {
  CORE_KEYWORDS,
  INDEXABLE_ROBOTS,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_SHORT_NAME,
  getSiteUrl,
} from "@/lib/seo/site";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Display + body: one variable grotesk with a width axis (condensed caps headlines, normal-width body).
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display-loaded",
  display: "swap",
});

// Editorial serif for eyebrows, text links and the light half of mixed headlines.
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-loaded",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-loaded",
  display: "swap",
});

const siteUrl = getSiteUrl();

const verificationOther: Record<string, string> = {};
if (process.env.NEXT_PUBLIC_BING_VERIFICATION) {
  verificationOther["msvalidate.01"] = process.env.NEXT_PUBLIC_BING_VERIFICATION;
}
if (process.env.NEXT_PUBLIC_YANDEX_VERIFICATION) {
  verificationOther["yandex-verification"] = process.env.NEXT_PUBLIC_YANDEX_VERIFICATION;
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — Free Browser-Local Utilities & AI Prep Tools`,
    template: "%s",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [...CORE_KEYWORDS],
  authors: [{ name: "Sumit Makwana", url: siteUrl }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Utilities",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    types: {
      "text/plain": "/llms.txt",
    },
  },
  icons: {
    icon: [
      { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: SITE_SHORT_NAME,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: siteUrl,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Free Browser-Local Utilities & AI Prep Tools`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Free Browser-Local Utilities & AI Prep Tools`,
    description: SITE_DESCRIPTION,
  },
  robots: INDEXABLE_ROBOTS,
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  Object.keys(verificationOther).length > 0
    ? {
        verification: {
          ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
            ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
            : {}),
          ...(Object.keys(verificationOther).length > 0 ? { other: verificationOther } : {}),
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${serif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="theme-light min-h-screen flex flex-col">
        <JsonLd data={buildWebsiteAndOrgGraph()} />
        <Analytics />
        <SpeedInsights />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <MotionProvider>
          <TransitionOverlay />
          <CursorMarquee />
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
