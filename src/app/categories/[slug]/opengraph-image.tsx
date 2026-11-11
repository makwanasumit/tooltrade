import { CATEGORIES, getCategoryBySlug, getToolsByCategory } from "@/lib/tools/registry";
import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/seo/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CategoryOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    return renderOgCard({
      eyebrow: "Category",
      title: "Browser-Local Tool Category",
      subtitle: "Fast client-side utilities with zero server uploads.",
    });
  }

  const tools = getToolsByCategory(cat.slug);
  return renderOgCard({
    eyebrow: `${tools.length} Local ${tools.length === 1 ? "Tool" : "Tools"}`,
    title: cat.name,
    subtitle: cat.tagline,
    badges: tools.slice(0, 3).map((t) => t.name),
    themeVariant: cat.themeVariant,
  });
}
