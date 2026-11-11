import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/seo/og-card";
import { SITE_NAME } from "@/lib/seo/site";
import { PUBLISHED_TOOL_COUNT } from "@/lib/tools/registry";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = `${SITE_NAME} — Free Browser-Local Utilities & AI Prep Tools`;

export default function OpenGraphImage() {
  return renderOgCard({
    eyebrow: `${PUBLISHED_TOOL_COUNT} Local Tools`,
    title: "Useful tools, executed locally in your browser.",
    subtitle:
      "Compress images, merge PDFs, validate JSON, generate QR codes, redact PII before AI chat, and count tokens with zero server uploads.",
    badges: ["Images & PDF", "JSON & QR", "AI Prep Suite", "WCAG 2.2 AA"],
    themeVariant: "theme-accent",
  });
}
