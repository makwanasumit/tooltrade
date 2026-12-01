import type { MetadataRoute } from "next";
import { CATEGORIES, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { GUIDES } from "@/lib/content/guides";
import { EXAM_SPECS } from "@/lib/content/exam-specs";
import { SITE_LAST_REVIEWED, absoluteUrl } from "@/lib/seo/site";

function parseIsoDate(dateStr?: string): Date {
  if (!dateStr) return new Date(`${SITE_LAST_REVIEWED}T00:00:00Z`);
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? new Date(`${SITE_LAST_REVIEWED}T00:00:00Z`)
    : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultMod = parseIsoDate(SITE_LAST_REVIEWED);

  const staticPages: MetadataRoute.Sitemap = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/tools", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/guides", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/accuracy", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/privacy-policy", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/accessibility", priority: 0.4, changeFrequency: "yearly" as const },
  ].map((entry) => ({
    url: absoluteUrl(entry.path),
    lastModified: defaultMod,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const categoryPages: MetadataRoute.Sitemap = CATEGORIES.map((c) => ({
    url: absoluteUrl(`/categories/${c.slug}`),
    lastModified: defaultMod,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const toolPages: MetadataRoute.Sitemap = TOOLS_REGISTRY.filter(
    (t) => t.status === "published",
  ).map((t) => ({
    url: absoluteUrl(`/tools/${t.slug}`),
    lastModified: parseIsoDate(t.audit?.verifiedAt),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const guidePages: MetadataRoute.Sitemap = GUIDES.map((g) => ({
    url: absoluteUrl(`/guides/${g.slug}`),
    lastModified: parseIsoDate(g.updatedAt),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const examPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/exam-photo-signature-size"), lastModified: defaultMod, changeFrequency: "monthly" as const, priority: 0.85 },
    ...EXAM_SPECS.map((spec) => ({
      url: absoluteUrl(`/exam-photo-signature-size/${spec.slug}`),
      lastModified: parseIsoDate(spec.reviewedAt),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];

  return [...staticPages, ...categoryPages, ...toolPages, ...guidePages, ...examPages];
}
