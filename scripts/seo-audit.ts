import { CATEGORIES, TOOLS_REGISTRY } from "../src/lib/tools/registry";
import { GUIDES } from "../src/lib/content/guides";

const argUrl = process.argv.find((a) => a.startsWith("--url="))?.slice(6);
const BASE_URL = (argUrl || "http://127.0.0.1:3100").replace(/\/+$/, "");

async function fetchStatus(path: string) {
  const res = await fetch(`${BASE_URL}${path}`, { redirect: "manual" });
  const contentType = res.headers.get("content-type") ?? "";
  const text = contentType.includes("text") || contentType.includes("json") || contentType.includes("xml")
    ? await res.text()
    : "";
  return { status: res.status, contentType, text };
}

async function main() {
  let failures = 0;
  const check = (cond: boolean, msg: string) => {
    if (!cond) {
      console.error(`FAIL: ${msg}`);
      failures++;
    } else {
      console.log(`PASS: ${msg}`);
    }
  };

  // 1. Static icons & manifest & machine-readable SEO/GEO endpoints
  const binaryAndSpecial = [
    "/favicon.ico",
    "/icon.svg",
    "/apple-icon.png",
    "/apple-touch-icon.png",
    "/icons/icon-48.png",
    "/icons/icon-96.png",
    "/icons/icon-192.png",
    "/icons/icon-512.png",
    "/icons/icon-maskable-512.png",
    "/manifest.webmanifest",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/llms-full.txt",
    "/indexnow-key.txt",
    "/opengraph-image",
  ];

  for (const p of binaryAndSpecial) {
    const r = await fetchStatus(p);
    check(r.status === 200, `${p} -> HTTP ${r.status}`);
    if (p === "/robots.txt") {
      check(r.text.includes("everydaytools.sumitmakwana.com/sitemap.xml"), "robots.txt points to canonical sitemap");
      check(r.text.includes("OAI-SearchBot") && r.text.includes("PerplexityBot"), "robots.txt lists AI search bots");
    }
    if (p === "/sitemap.xml") {
      check(r.text.includes("https://everydaytools.sumitmakwana.com/tools/merge-pdf"), "sitemap.xml uses canonical everydaytools.sumitmakwana.com URLs");
      check(!r.text.includes("everyday-tools.example"), "sitemap.xml has zero .example placeholder URLs");
      check(!r.text.includes("/cookie-preferences"), "sitemap.xml excludes noindex cookie-preferences");
    }
    if (p === "/llms.txt") {
      check(r.text.includes("Everyday Tools Hub") && r.text.includes("/llms-full.txt"), "llms.txt contains site summary & llms-full link");
    }
  }

  // 2. HTML Pages SEO + AEO + GEO checks
  const samplePages = [
    "/",
    "/tools",
    `/categories/${CATEGORIES[0]!.slug}`,
    `/tools/${TOOLS_REGISTRY[0]!.slug}`,
    `/tools/${TOOLS_REGISTRY[12]!.slug}`,
    `/guides/${GUIDES[0]!.slug}`,
    "/accuracy",
    "/about",
    "/contact",
    "/cookie-preferences",
  ];

  for (const p of samplePages) {
    const { status, text } = await fetchStatus(p);
    check(status === 200, `Page ${p} -> HTTP ${status}`);
    const hasCanonical = /<link[^>]+rel="canonical"[^>]+href="https:\/\/everydaytools\.sumitmakwana\.com/.test(text);
    check(hasCanonical, `Page ${p} has absolute canonical URL`);
    check(text.includes('property="og:title"') && text.includes('property="og:image"'), `Page ${p} has OpenGraph title & image`);
    check(text.includes('name="twitter:card"'), `Page ${p} has Twitter card`);
    check(text.includes('application/ld+json'), `Page ${p} has JSON-LD`);
    check(text.includes('apple-touch-icon'), `Page ${p} declares apple-touch-icon`);
    check(text.includes('/icon.svg'), `Page ${p} declares SVG favicon`);
    check(text.includes('/llms.txt'), `Page ${p} links llms.txt alternate`);
    if (p === "/cookie-preferences") {
      check(text.includes('noindex'), "/cookie-preferences has noindex meta tag");
    }
  }

  if (failures > 0) {
    console.error(`\nSEO audit failed with ${failures} issue(s).`);
    process.exit(1);
  }
  console.log("\nAll SEO, AEO, GEO, indexing, and icon checks passed!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
