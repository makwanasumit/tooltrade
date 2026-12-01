import { CATEGORIES, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { GUIDES } from "@/lib/content/guides";
import { EXAM_SPECS } from "@/lib/content/exam-specs";
import { evaluateDetectorCorpus } from "@/lib/detectors/corpus";
import { DETECTOR_SET_VERSION } from "@/lib/detectors/registry";
import {
  SITE_DESCRIPTION,
  SITE_LAST_REVIEWED,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo/site";

export const dynamic = "force-static";

export function GET() {
  const publishedTools = TOOLS_REGISTRY.filter((t) => t.status === "published");
  const corpus = evaluateDetectorCorpus();

  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- Canonical URL: ${absoluteUrl("/")}`,
    `- Full LLM Reference: ${absoluteUrl("/llms-full.txt")}`,
    `- Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    `- Last Reviewed: ${SITE_LAST_REVIEWED}`,
    `- Published Tools: ${publishedTools.length} browser-local utilities across ${CATEGORIES.length} categories`,
    `- Privacy Model: Client-side execution in browser memory and Web Workers; zero file or text uploads to servers`,
    `- Accuracy Model: Every tool declares Exact, Estimated, or Heuristic accuracy labels`,
    `- Synthetic Detector Corpus (${DETECTOR_SET_VERSION}): Precision ${(corpus.precision * 100).toFixed(1)}%, Recall ${(corpus.recall * 100).toFixed(1)}% across ${corpus.sampleCount} test cases`,
    "",
    "## Categories",
    "",
    ...CATEGORIES.map(
      (c) => `- [${c.name}](${absoluteUrl(`/categories/${c.slug}`)}): ${c.tagline}`,
    ),
    "",
    "## Tools by Category",
    "",
  ];

  for (const cat of CATEGORIES) {
    const tools = publishedTools.filter((t) => t.category === cat.slug);
    lines.push(`### ${cat.name}`);
    lines.push("");
    for (const tool of tools) {
      lines.push(
        `- [${tool.name}](${absoluteUrl(`/tools/${tool.slug}`)}): ${tool.shortDescription} (Accuracy: ${tool.accuracy}; Formats: ${tool.supportedFormats.join(", ")})`,
      );
    }
    lines.push("");
  }

  lines.push("## Exam Photo & Signature Sizes", "");
  lines.push(`- [All exams](${absoluteUrl("/exam-photo-signature-size")}): Official upload sizes checked against each notice, with a local resizer.`);
  for (const spec of EXAM_SPECS) {
    lines.push(
      `- [${spec.name}](${absoluteUrl(`/exam-photo-signature-size/${spec.slug}`)}): ${spec.presets.map((p) => `${p.label} ${p.pixelNote ? "" : `${p.width}×${p.height} px, `}${p.minKb}–${p.maxKb} KB`).join("; ")}. Source: ${spec.covers}, checked ${spec.reviewedAt}.`,
    );
  }
  lines.push("");

  lines.push("## Guides & Trust Methodology", "");
  lines.push(
    `- [Accuracy Standards & Detector Test Corpus](${absoluteUrl("/accuracy")}): Definitions of Exact, Estimated, and Heuristic badges plus live synthetic corpus benchmark.`,
  );
  lines.push(
    `- [About ${SITE_NAME}](${absoluteUrl("/about")}): Architecture commitments, audit-gated local badges, and editorial standards.`,
  );
  for (const guide of GUIDES) {
    lines.push(
      `- [${guide.title}](${absoluteUrl(`/guides/${guide.slug}`)}): ${guide.summary}`,
    );
  }

  lines.push(
    "",
    "## Directory & Policy Pages",
    "",
    `- [All Tools Directory](${absoluteUrl("/tools")}): Filterable index of all ${publishedTools.length} utilities.`,
    `- [All Guides](${absoluteUrl("/guides")}): Practical walkthrough index.`,
    `- [Privacy Policy](${absoluteUrl("/privacy-policy")})`,
    `- [Terms of Use](${absoluteUrl("/terms")})`,
    `- [Accessibility Statement](${absoluteUrl("/accessibility")})`,
    `- [Contact](${absoluteUrl("/contact")})`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
