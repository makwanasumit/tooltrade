"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/motion/TransitionLink";

type ChipTone = "accent" | "volt" | "coral" | "ink";

interface ChipButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  tone?: ChipTone;
  icon?: React.ReactNode;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

/**
 * Two-block square CTA: an icon square + a label block of the same colour,
 * uppercase condensed label. Arrow nudges on hover.
 */
export function ChipButton({
  href,
  onClick,
  children,
  tone = "accent",
  icon,
  className = "",
  type = "button",
  disabled = false,
}: ChipButtonProps) {
  const inner = (
    <>
      <span className="chip-btn__icon" aria-hidden="true">
        {icon ?? <ArrowRight className="chip-btn__arrow" />}
      </span>
      <span className="chip-btn__label">{children}</span>
    </>
  );

  if (href) {
    return (
      <TransitionLink
        href={href}
        data-tone={tone}
        onClick={() => onClick?.()}
        className={`chip-btn ${className}`}
      >
        {inner}
      </TransitionLink>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-tone={tone}
      className={`chip-btn disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {inner}
    </button>
  );
}
