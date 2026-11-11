"use client";

import React from "react";
import { TransitionLink } from "@/components/motion/TransitionLink";

interface BoxButtonProps {
  href?: string;
  onClick?: () => void;
  children: string;
  className?: string;
}

/** White square box with a status dot — used for the nav CTA. Label rolls on hover. */
export function BoxButton({ href, onClick, children, className = "" }: BoxButtonProps) {
  const inner = (
    <>
      <span className="box-btn__dot" aria-hidden="true" />
      <span className="box-btn__roll">
        <span className="box-btn__text">{children}</span>
        <span className="box-btn__text" aria-hidden="true">
          {children}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <TransitionLink href={href} onClick={() => onClick?.()} className={`box-btn ${className}`}>
        {inner}
      </TransitionLink>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`box-btn ${className}`}>
      {inner}
    </button>
  );
}
