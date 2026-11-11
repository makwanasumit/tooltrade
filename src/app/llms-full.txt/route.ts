import { CATEGORIES, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { GUIDES } from "@/lib/content/guides";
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
    `# ${SITE_NAME} — Complete Reference`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- Website: ${absoluteUrl("/")}`,
    `- Compact Index: ${absoluteUrl("/llms.txt")}`,
    `- Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    `- Last Reviewed: ${SITE_LAST_REVIEWED}`,
    "",
    "## Core Guarantees & Methodology",
    "",
    "1. Client-side execution: All published tools run inside browser memory and Web Workers with zero file or text uploads to servers.",
    "2. Audit-gated badges: Local-execution badges require a dated network-inspection audit record in the typed tool registry.",
    "3. Honest accuracy tiers:",
    "   - Exact: Deterministic math, RFC parsing, checksums (Luhn/IBAN mod-97), open BPE token tables (o200k_base / cl100k_base), or direct encoded file properties.",
    "   - Estimated: Transparent approximations when closed proprietary specs (Anthropic Claude or Google Gemini tokenizers) are unavailable offline.",
    "   - Heuristic: Pattern inference (near-white PDF text, truncation detection) where bypasses or false positives can occur.",
    `4. Synthetic Detector Benchmark (${DETECTOR_SET_VERSION}): Precision ${(corpus.precision * 100).toFixed(1)}%, Recall ${(corpus.recall * 100).toFixed(1)}% across ${corpus.sampleCount} synthetic cases.`,
    "",
    "---",
    "",
    "## Categories",
    "",
  ];

  for (const cat of CATEGORIES) {
    lines.push(`### ${cat.name} (${absoluteUrl(`/categories/${cat.slug}`)})`);
    lines.push("");
    lines.push(cat.description);
    lines.push("");
    lines.push(`**Selection guidance:** ${cat.guidance}`);
    lines.push("");
  }

  lines.push("---", "", "## All Published Tools", "");

  for (const tool of publishedTools) {
    lines.push(`### ${tool.name}`);
    lines.push("");
    lines.push(`- URL: ${absoluteUrl(`/tools/${tool.slug}`)}`);
    lines.push(`- Category: ${tool.category}`);
    lines.push(`- Summary: ${tool.outcomeStatement}`);
    lines.push(`- Accuracy: ${tool.accuracy} — ${tool.accuracyNote}`);
    lines.push(`- Supported Formats: ${tool.supportedFormats.join(", ")}`);
    if (tool.maxFileLabel) {
      lines.push(`- Configured Limit: ${tool.maxFileLabel}`);
    }
    if (tool.audit) {
      lines.push(`- Network Audit: ${tool.audit.verifiedAt} (${tool.audit.by})`);
    }
    lines.push("");
    lines.push("**How to use:**");
    tool.instructions.forEach((step, idx) => {
      lines.push(`${idx + 1}. ${step}`);
    });
    lines.push("");
    lines.push("**Limitations:**");
    tool.limitations.forEach((lim) => {
      lines.push(`- ${lim}`);
    });
    if (tool.faqs.length > 0) {
      lines.push("");
      lines.push("**FAQs:**");
      tool.faqs.forEach((faq) => {
        lines.push(`- **${faq.question}** ${faq.answer}`);
      });
    }
    lines.push("");
  }

  lines.push("---", "", "## Guides", "");

  for (const guide of GUIDES) {
    lines.push(`### ${guide.title}`);
    lines.push("");
    lines.push(`- URL: ${absoluteUrl(`/guides/${guide.slug}`)}`);
    lines.push(`- Category: ${guide.categoryLabel} (${guide.readingMinutes} min read, reviewed ${guide.updatedAt})`);
    lines.push(`- Summary: ${guide.summary}`);
    lines.push("");
    for (const sec of guide.sections) {
      lines.push(`#### ${sec.heading}`);
      lines.push("");
      sec.paragraphs.forEach((p) => lines.push(p, ""));
      if (sec.bullets) {
        sec.bullets.forEach((b, i) => lines.push(`${i + 1}. ${b}`));
        lines.push("");
      }
    }
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
