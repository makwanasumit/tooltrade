import React from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/tools/seo/Breadcrumbs";
import { JsonLd } from "@/components/tools/seo/JsonLd";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";
import { SITE_NAME, SITE_LAST_REVIEWED, createPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = createPageMetadata({
  title: `Contact | ${SITE_NAME}`,
  description:
    "How to reach the Everyday Tools Hub maintainers for bug reports, privacy questions, or accessibility feedback.",
  path: "/contact",
  keywords: ["contact everyday tools hub", "bug report", "accessibility feedback"],
});

export default function ContactPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);
  const contactPageLd = buildWebPageSchema({
    path: "/contact",
    type: "ContactPage",
    name: `Contact | ${SITE_NAME}`,
    description:
      "How to reach the Everyday Tools Hub maintainers for bug reports, privacy questions, or accessibility feedback.",
    dateModified: SITE_LAST_REVIEWED,
  });

  return (
    <div className="padding-global pt-[calc(var(--nav-height)+2rem)] pb-24">
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={contactPageLd} />
      <div className="container-editorial max-w-3xl space-y-6">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
        <h1 className="heading-l text-[var(--theme-heading)]">Contact &amp; Feedback</h1>
        <div className="rounded-none bg-[var(--theme-surface)] border border-[var(--theme-border)] p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[var(--theme-text-muted)] leading-relaxed">
          <p>
            Notice a file edge case, an accessibility barrier, a stale model pricing row, or a
            privacy question? Please reach out with the tool URL, browser version, and steps to
            reproduce. Do not send sensitive files or secrets when reporting an issue.
          </p>
          <p className="font-mono text-sm text-[var(--theme-text)] bg-[var(--theme-surface-muted)]/60 rounded-none px-4 py-3">
            Issue Tracker:{" "}
            <a
              href="https://github.com/makwanasumit/tooltrade/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--swatch-accent)] underline break-all"
            >
              github.com/makwanasumit/tooltrade/issues
            </a>
          </p>
          {contactEmail && (
            <p className="font-mono text-sm text-[var(--theme-text)] bg-[var(--theme-surface-muted)]/60 rounded-none px-4 py-3">
              Privacy &amp; Support Email: {contactEmail}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
