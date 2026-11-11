import { getCategoryBySlug, getToolBySlug, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/seo/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return TOOLS_REGISTRY.filter((t) => t.status === "published").map((t) => ({ slug: t.slug }));
}

export default async function ToolOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return renderOgCard({
      eyebrow: "Browser Tool",
      title: "Everyday Tools Hub",
      subtitle: "Free client-side utilities executed locally in your browser.",
    });
  }

  const category = getCategoryBySlug(tool.category);
  const accuracyLabel =
    tool.accuracy === "exact"
      ? "Exact Accuracy"
      : tool.accuracy === "estimated"
        ? "Estimated Accuracy"
        : "Heuristic";

  return renderOgCard({
    eyebrow: category?.name ?? "Browser Tool",
    title: tool.name,
    subtitle: tool.outcomeStatement,
    badges: [accuracyLabel, ...tool.supportedFormats.slice(0, 2), "Zero Uploads"],
    themeVariant: tool.themeVariant,
  });
}
