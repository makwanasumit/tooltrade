import { describe, it, expect, afterEach } from "vitest";
import { TOOLS_REGISTRY, CATEGORIES } from "@/lib/tools/registry";
import { GUIDES } from "@/lib/content/guides";
import { absoluteUrl, getSiteUrl, getIndexNowKey } from "@/lib/seo/site";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildToolSchema,
  buildWebsiteAndOrgGraph,
} from "@/lib/seo/schema";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import { GET as getLlmsFullTxt } from "@/app/llms-full.txt/route";
import { GET as getIndexNowTxt } from "@/app/indexnow-key.txt/route";
import { EXAM_SPECS } from "@/lib/content/exam-specs";

const origSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

afterEach(() => {
  if (origSiteUrl === undefined) {
    delete process.env.NEXT_PUBLIC_SITE_URL;
  } else {
    process.env.NEXT_PUBLIC_SITE_URL = origSiteUrl;
  }
});

describe("SEO, AEO, GEO & Indexing configuration", () => {
  it("normalizes canonical site URL to https://everydaytools.sumitmakwana.com", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("https://everydaytools.sumitmakwana.com");
    expect(absoluteUrl("/tools/merge-pdf")).toBe(
      "https://everydaytools.sumitmakwana.com/tools/merge-pdf",
    );

    process.env.NEXT_PUBLIC_SITE_URL = "http://everydaytools.sumitmakwana.com/";
    expect(getSiteUrl()).toBe("https://everydaytools.sumitmakwana.com");
    process.env.NEXT_PUBLIC_SITE_URL = "https://tools.sumitmakwana.com";
    expect(getSiteUrl()).toBe("https://everydaytools.sumitmakwana.com");
  });

  it("generates complete sitemap without .example or noindex routes", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    const entries = sitemap();
    const publishedCount = TOOLS_REGISTRY.filter((t) => t.status === "published").length;
    expect(entries.length).toBe(9 + CATEGORIES.length + publishedCount + GUIDES.length + 1 + EXAM_SPECS.length);
    expect(entries.some((entry) => entry.url.endsWith("/exam-photo-signature-size/ibps"))).toBe(true);
    for (const entry of entries) {
      expect(entry.url.startsWith("https://everydaytools.sumitmakwana.com")).toBe(true);
      expect(entry.url).not.toContain("everyday-tools.example");
      expect(entry.url).not.toContain("/cookie-preferences");
    }
  });

  it("configures robots.txt for search and AI crawlers", () => {
    const r = robots();
    expect(r.sitemap).toBe("https://everydaytools.sumitmakwana.com/sitemap.xml");
    expect(r.host).toBe("https://everydaytools.sumitmakwana.com");
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    const agents = rules.flatMap((rule) =>
      Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent],
    );
    expect(agents).toContain("*");
    expect(agents).toContain("Googlebot");
    expect(agents).toContain("OAI-SearchBot");
    expect(agents).toContain("PerplexityBot");
    expect(agents).toContain("ClaudeBot");
    expect(agents).toContain("GPTBot");
  });

  it("builds valid absolute-URL JSON-LD schemas for tools, FAQs, and HowTo", () => {
    const websiteGraph = buildWebsiteAndOrgGraph();
    expect(websiteGraph["@graph"]).toHaveLength(2);

    const tool = TOOLS_REGISTRY[0]!;
    const cat = CATEGORIES.find((c) => c.slug === tool.category);
    const appLd = buildToolSchema(tool, cat);
    expect(appLd.url).toBe(`https://everydaytools.sumitmakwana.com/tools/${tool.slug}`);
    expect(appLd.isAccessibleForFree).toBe(true);

    const crumbs = buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: tool.name, path: `/tools/${tool.slug}` },
    ]);
    expect(crumbs.itemListElement[0]!.item).toBe("https://everydaytools.sumitmakwana.com");
    expect(crumbs.itemListElement[1]!.item).toBe(
      `https://everydaytools.sumitmakwana.com/tools/${tool.slug}`,
    );

    const faqLd = buildFaqSchema(tool.faqs, `/tools/${tool.slug}`);
    expect(faqLd["@type"]).toBe("FAQPage");
    expect(faqLd.mainEntity.length).toBe(tool.faqs.length);

    const howToLd = buildHowToSchema({
      name: `How to Use ${tool.name}`,
      description: tool.outcomeStatement,
      steps: tool.instructions,
      path: `/tools/${tool.slug}`,
    });
    expect(howToLd["@type"]).toBe("HowTo");
    expect(howToLd.step.length).toBe(tool.instructions.length);
  });

  it("serves llms.txt, llms-full.txt, and indexnow-key.txt cleanly", async () => {
    const llmsRes = getLlmsTxt();
    expect(llmsRes.status).toBe(200);
    const llmsBody = await llmsRes.text();
    expect(llmsBody).toContain("# Everyday Tools Hub");
    expect(llmsBody).toContain("https://everydaytools.sumitmakwana.com/llms-full.txt");
    for (const tool of TOOLS_REGISTRY.filter((t) => t.status === "published")) {
      expect(llmsBody).toContain(`/tools/${tool.slug}`);
    }

    const fullRes = getLlmsFullTxt();
    expect(fullRes.status).toBe(200);
    const fullBody = await fullRes.text();
    expect(fullBody).toContain("## All Published Tools");
    expect(fullBody).toContain("## Guides");

    const keyRes = getIndexNowTxt();
    expect(keyRes.status).toBe(200);
    expect((await keyRes.text()).trim()).toBe(getIndexNowKey());
  });
});
