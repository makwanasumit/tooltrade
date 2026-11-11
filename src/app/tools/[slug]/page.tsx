import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolBySlug, TOOLS_REGISTRY } from "@/lib/tools/registry";
import { ToolPageShell } from "@/components/tools/ToolPageShell";
import { ToolClientLoader } from "@/lib/tools/registry-loader";
import { createPageMetadata } from "@/lib/seo/site";
import { canOpenTool } from "@/lib/tools/availability";

export function generateStaticParams() {
  return TOOLS_REGISTRY.filter((t) => canOpenTool(t)).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return {
      title: "Tool Not Found",
      robots: { index: false, follow: false },
    };
  }
  return createPageMetadata({
    title: tool.title,
    description: tool.metaDescription,
    path: `/tools/${tool.slug}`,
    keywords: [...tool.keywords, ...tool.supportedFormats, "browser local tool", "zero uploads"],
    hasCustomOgImage: true,
    noIndex: tool.status !== "published",
  });
}

export default async function ToolSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  return (
    <ToolPageShell tool={tool}>
      {tool.status === "draft" && <p role="status" className="tool-panel mb-6">{tool.implementationStatus === "blocked" ? "This tool needs optional decoder assets before it can process files. Setup is still pending." : "Development preview: available for local testing; production verification is pending."}</p>}
      <ToolClientLoader toolId={tool.id} />
    </ToolPageShell>
  );
}
