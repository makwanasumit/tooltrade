import { getGuideBySlug, GUIDES } from "@/lib/content/guides";
import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/seo/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export default async function GuideOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return renderOgCard({
      eyebrow: "Guide",
      title: "Everyday Tools Hub Guides",
      subtitle: "Practical walkthroughs for browser-local tools and AI preparation.",
    });
  }

  return renderOgCard({
    eyebrow: guide.categoryLabel,
    title: guide.title,
    subtitle: guide.summary,
    badges: [`${guide.readingMinutes} min read`, `Updated ${guide.updatedAt}`, "Reviewed Guide"],
    themeVariant: "theme-sky",
  });
}
