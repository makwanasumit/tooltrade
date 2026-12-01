import type { Metadata } from "next";

export const SITE_NAME = "Everyday Tools Hub";
export const SITE_SHORT_NAME = "Everyday Tools";
export const SITE_TAGLINE = "Free Browser-Local Utilities & AI Prep Tools";
export const SITE_DESCRIPTION =
  "Fast, private online tools for images, PDFs, text, JSON, QR codes, dates, and AI preparation — executed locally in your browser with honest Exact, Estimated, and Heuristic accuracy labels.";
export const SITE_LOCALE = "en_US";
export const DEFAULT_SITE_URL = "https://everydaytools.sumitmakwana.com";
export const SITE_LAST_REVIEWED = "2026-12-01";
export const DEFAULT_INDEXNOW_KEY = "7c8e2b9a4f1d6038a5e9c2b47d1f8032";

export const CORE_KEYWORDS: readonly string[] = [
  "browser local tools",
  "client-side online utilities",
  "zero upload pdf tools",
  "local image compressor",
  "llm json repair",
  "pii redactor for ai",
  "llm token counter",
  "hidden text scanner",
  "static qr code generator",
  "json formatter validator",
];

function normalizeOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_SITE_URL;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    // The site moved from tools.sumitmakwana.com, which no longer serves pages. A stale
    // NEXT_PUBLIC_SITE_URL must not point canonicals, the sitemap or robots.txt at it.
    if (parsed.hostname === "tools.sumitmakwana.com") return DEFAULT_SITE_URL;
    // Upgrade http:// to canonical https:// (the domain redirects 308 -> https).
    if (parsed.hostname === "everydaytools.sumitmakwana.com" && parsed.protocol === "http:") {
      parsed.protocol = "https:";
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return configured ? normalizeOrigin(configured) : DEFAULT_SITE_URL;
}

export function getIndexNowKey(): string {
  return (process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY).trim();
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export const INDEXABLE_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  authors?: string[];
  noIndex?: boolean;
  hasCustomOgImage?: boolean;
}

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  ogType = "website",
  publishedTime,
  modifiedTime,
  section,
  authors,
  noIndex = false,
  hasCustomOgImage = false,
}: PageMetadataOptions): Metadata {
  const canonicalUrl = absoluteUrl(path);
  const defaultOgImages = hasCustomOgImage
    ? undefined
    : [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Free Browser-Local Utilities & AI Prep Tools`,
        },
      ];

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords: [...keywords] } : {}),
    alternates: {
      canonical: path,
      types: {
        "text/plain": "/llms.txt",
      },
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
          googleBot: { index: false, follow: true },
        }
      : INDEXABLE_ROBOTS,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      ...(defaultOgImages ? { images: defaultOgImages } : {}),
      ...(ogType === "article"
        ? {
            type: "article",
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
            ...(section ? { section } : {}),
            ...(authors ? { authors } : {}),
          }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(hasCustomOgImage ? {} : { images: ["/opengraph-image"] }),
    },
  };
}
