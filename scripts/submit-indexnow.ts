import { CATEGORIES, TOOLS_REGISTRY } from "../src/lib/tools/registry";
import { GUIDES } from "../src/lib/content/guides";
import { EXAM_SPECS } from "../src/lib/content/exam-specs";
import { absoluteUrl, getIndexNowKey, getSiteUrl } from "../src/lib/seo/site";

function buildAllIndexableUrls(): string[] {
  const staticPaths = [
    "/",
    "/tools",
    "/guides",
    "/accuracy",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/accessibility",
  ];
  const categoryPaths = CATEGORIES.map((c) => `/categories/${c.slug}`);
  const toolPaths = TOOLS_REGISTRY.filter((t) => t.status === "published").map(
    (t) => `/tools/${t.slug}`,
  );
  const guidePaths = GUIDES.map((g) => `/guides/${g.slug}`);
  const examPaths = ["/exam-photo-signature-size", ...EXAM_SPECS.map((s) => `/exam-photo-signature-size/${s.slug}`)];

  return [...staticPaths, ...categoryPaths, ...toolPaths, ...guidePaths, ...examPaths].map((p) =>
    absoluteUrl(p),
  );
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const siteUrl = getSiteUrl();
  const host = new URL(siteUrl).host;
  const key = getIndexNowKey();
  const keyLocation = absoluteUrl("/indexnow-key.txt");
  const urlList = buildAllIndexableUrls();

  console.log(`IndexNow Target Host: ${host}`);
  console.log(`Key Location: ${keyLocation}`);
  console.log(`Total URLs: ${urlList.length}`);

  if (dryRun) {
    console.log("Dry run mode — URLs prepared:");
    urlList.forEach((u) => console.log(`  - ${u}`));
    return;
  }

  // Pre-flight check so we only ping IndexNow if the key file is live on the deployed site.
  const verifyRes = await fetch(keyLocation);
  const remoteKey = (await verifyRes.text()).trim();
  if (!verifyRes.ok || remoteKey !== key) {
    console.error(
      `Pre-flight failed: ${keyLocation} returned HTTP ${verifyRes.status}. Deploy the latest build first so IndexNow can verify your key.`,
    );
    process.exit(1);
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation,
      urlList,
    }),
  });

  const body = await res.text();
  if (!res.ok) {
    console.error(`IndexNow submission failed (HTTP ${res.status}): ${body}`);
    process.exit(1);
  }

  console.log(`IndexNow submission accepted (HTTP ${res.status}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
