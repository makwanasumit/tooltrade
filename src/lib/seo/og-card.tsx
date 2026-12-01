import React from "react";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "./site";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

const THEME_ACCENTS: Record<string, { bg: string; fg: string; label: string }> = {
  "theme-accent": { bg: "#5B2BFF", fg: "#FFFFFF", label: "Text & QR" },
  "theme-coral": { bg: "#FF4D2E", fg: "#FFFFFF", label: "Image Tools" },
  "theme-mint": { bg: "#17A673", fg: "#FFFFFF", label: "PDF Tools" },
  "theme-volt": { bg: "#D6F23A", fg: "#0F0F0F", label: "Dev & Dates" },
  "theme-sky": { bg: "#2F6BFF", fg: "#FFFFFF", label: "AI Prep" },
};

export interface OgCardProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badges?: readonly string[];
  themeVariant?: string;
}

export function renderOgCard({
  eyebrow,
  title,
  subtitle,
  badges = ["0 KB Uploaded", "No Account", "Runs Locally"],
  themeVariant = "theme-accent",
}: OgCardProps) {
  const accent = THEME_ACCENTS[themeVariant] ?? THEME_ACCENTS["theme-accent"]!;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F4F2EE",
          color: "#0F0F0F",
          padding: "54px 60px",
          border: "14px solid #0F0F0F",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                backgroundColor: "#0F0F0F",
                padding: "9px",
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
              }}
            >
              <div style={{ width: "16px", height: "16px", backgroundColor: "#F4F2EE" }} />
              <div style={{ width: "16px", height: "16px", backgroundColor: "#D6F23A" }} />
              <div style={{ width: "16px", height: "16px", backgroundColor: "#FF4D2E" }} />
              <div style={{ width: "16px", height: "16px", backgroundColor: "#5B2BFF" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "24px",
                  fontWeight: 900,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                {SITE_NAME}
              </span>
              <span style={{ fontSize: "16px", color: "#5A5750", fontWeight: 600 }}>
                everydaytools.sumitmakwana.com
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: accent.bg,
              color: accent.fg,
              padding: "10px 20px",
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
        </div>

        {/* Main title + subtitle */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "1020px" }}>
          <div
            style={{
              fontSize: title.length > 36 ? "56px" : "68px",
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              color: "#0F0F0F",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.38,
              color: "#43403A",
              fontWeight: 500,
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #D6D1C6",
            paddingTop: "24px",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {badges.slice(0, 4).map((badge) => (
              <div
                key={badge}
                style={{
                  backgroundColor: "#0F0F0F",
                  color: "#F4F2EE",
                  padding: "8px 16px",
                  fontSize: "17px",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                {badge}
              </div>
            ))}
          </div>
          <div
            style={{
              backgroundColor: "#D6F23A",
              color: "#0F0F0F",
              padding: "8px 16px",
              fontSize: "17px",
              fontWeight: 900,
              textTransform: "uppercase",
            }}
          >
            Browser-Local
          </div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE,
  );
}
