import type { CategoryMeta, ToolDefinition } from "@/lib/tools/types";
import type { GuideEntry } from "@/lib/content/guides";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SHORT_NAME,
  absoluteUrl,
  getSiteUrl,
} from "./site";

export interface BreadcrumbSchemaItem {
  name: string;
  path: string;
}

export function buildWebsiteAndOrgGraph() {
  const siteUrl = getSiteUrl();
  const orgId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        url: siteUrl,
        description: SITE_DESCRIPTION,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/icons/icon-512.png"),
          width: 512,
          height: 512,
        },
        knowsAbout: [
          "Browser-local file processing",
          "HTML5 Web Workers",
          "Image compression and conversion",
          "PDF merge and split",
          "JSON validation and LLM JSON repair",
          "PII pattern detection and masking",
          "LLM tokenization and context sizing",
          "Hidden Unicode text detection",
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": orgId },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/tools?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function buildBreadcrumbSchema(items: readonly BreadcrumbSchemaItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildToolSchema(tool: ToolDefinition, category?: CategoryMeta) {
  const siteUrl = getSiteUrl();
  const toolUrl = absoluteUrl(`/tools/${tool.slug}`);
  const accuracyLabel =
    tool.accuracy === "exact"
      ? "Exact"
      : tool.accuracy === "estimated"
        ? "Estimated"
        : "Heuristic";

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${toolUrl}#app`,
    name: tool.name,
    url: toolUrl,
    description: tool.metaDescription,
    applicationCategory: "UtilitiesApplication",
    ...(category ? { applicationSubCategory: category.name } : {}),
    operatingSystem: "Any (Web Browser)",
    browserRequirements: "Requires modern HTML5 web browser with JavaScript and Web Workers.",
    isAccessibleForFree: true,
    inLanguage: "en",
    keywords: tool.keywords.join(", "),
    featureList: [
      ...tool.supportedFormats,
      "100% browser-local execution with zero uploads",
      "No account required",
      `${accuracyLabel} accuracy transparency badge`,
    ],
    ...(tool.audit?.verifiedAt ? { dateModified: tool.audit.verifiedAt } : {}),
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": toolUrl,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function buildFaqSchema(
  faqs: ReadonlyArray<{ question: string; answer: string }>,
  pagePath?: string,
) {
  const pageUrl = pagePath ? absoluteUrl(pagePath) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(pageUrl ? { "@id": `${pageUrl}#faq`, url: pageUrl } : {}),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildHowToSchema(options: {
  name: string;
  description: string;
  steps: readonly string[];
  path: string;
  totalTime?: string;
}) {
  const pageUrl = absoluteUrl(options.path);
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${pageUrl}#howto`,
    name: options.name,
    description: options.description,
    totalTime: options.totalTime ?? "PT1M",
    tool: [
      {
        "@type": "HowToTool",
        name: "Modern web browser (local execution)",
      },
    ],
    step: options.steps.map((text, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: `Step ${idx + 1}`,
      text,
      url: `${pageUrl}#step-${idx + 1}`,
    })),
  };
}

export function buildCollectionPageSchema(options: {
  path: string;
  name: string;
  description: string;
  items: ReadonlyArray<{ name: string; path: string; description?: string }>;
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = absoluteUrl(options.path);

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: options.name,
    description: options.description,
    inLanguage: "en",
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: options.items.length,
      itemListElement: options.items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: absoluteUrl(item.path),
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
      })),
    },
  };
}

export function buildArticleSchema(
  guide: GuideEntry,
  relatedTools: readonly ToolDefinition[] = [],
) {
  const siteUrl = getSiteUrl();
  const articleUrl = absoluteUrl(`/guides/${guide.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${articleUrl}#article`,
    url: articleUrl,
    headline: guide.title,
    description: guide.summary,
    datePublished: guide.updatedAt,
    dateModified: guide.updatedAt,
    articleSection: guide.categoryLabel,
    timeRequired: `PT${guide.readingMinutes}M`,
    inLanguage: "en",
    isAccessibleForFree: true,
    author: { "@id": `${siteUrl}/#organization` },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    ...(relatedTools.length > 0
      ? {
          mentions: relatedTools.map((tool) => ({
            "@type": "SoftwareApplication",
            name: tool.name,
            url: absoluteUrl(`/tools/${tool.slug}`),
          })),
        }
      : {}),
  };
}

export function buildWebPageSchema(options: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage";
  dateModified?: string;
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = absoluteUrl(options.path);

  return {
    "@context": "https://schema.org",
    "@type": options.type ?? "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: options.name,
    description: options.description,
    inLanguage: "en",
    isPartOf: { "@id": `${siteUrl}/#website` },
    publisher: { "@id": `${siteUrl}/#organization` },
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
  };
}
