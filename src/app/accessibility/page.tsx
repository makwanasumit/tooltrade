import React from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";
import { SITE_NAME, SITE_LAST_REVIEWED, createPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = createPageMetadata({
  title: `Accessibility Statement | ${SITE_NAME}`,
  description:
    "WCAG 2.2 AA commitments, keyboard controls, reduced-motion support, and feedback contact.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Accessibility", path: "/accessibility" },
  ]);
  const pageLd = buildWebPageSchema({
    path: "/accessibility",
    name: `Accessibility Statement | ${SITE_NAME}`,
    description:
      "WCAG 2.2 AA commitments, keyboard controls, reduced-motion support, and feedback contact.",
    dateModified: SITE_LAST_REVIEWED,
  });

  return (
    <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-24">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={pageLd} />
      <div className="container-editorial max-w-4xl space-y-6">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Accessibility" }]} />
        <h1 className="heading-l text-[var(--theme-heading)]">Accessibility Statement</h1>
        <div className="rounded-none bg-[var(--theme-surface)] border border-[var(--theme-border)] p-6 sm:p-10 space-y-4 text-sm sm:text-base text-[var(--theme-text-muted)] leading-relaxed">
          <p>
            We design Everyday Tools Hub toward WCAG 2.2 Level AA across desktop and mobile
            viewports:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Every form input, file picker, and file reorder list is keyboard operable.</li>
            <li>
              Status badges (Exact, Estimated, Heuristic, Verified Local) pair color with icons and
              explicit text labels.
            </li>
            <li>
              Setting <code>prefers-reduced-motion: reduce</code> in your OS disables smooth
              scrolling, cursor marquees, sticker trails, and split-text entrance motion.
            </li>
            <li>Tool state announcements use polite ARIA live regions without flooding screen readers.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
