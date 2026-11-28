"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface GsapApertureRevealProps {
  children: ReactNode;
  className?: string;
  direction?: "center" | "left" | "right";
}

/**
 * Scrubbed architectural shutter aperture reveal powered by GSAP + ScrollTrigger.
 * Smoothly opens the horizontal clip-path aperture while resolving subtle scale
 * and lateral alignment as architectural photography enters the viewport.
 */
export function GsapApertureReveal({
  children,
  className = "",
  direction = "center",
}: GsapApertureRevealProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const triggerEl = triggerRef.current;
    const stageEl = stageRef.current;
    if (!triggerEl || !stageEl) return;

    gsap.registerPlugin(ScrollTrigger);

    const initialX =
      direction === "left" ? -28 : direction === "right" ? 28 : 0;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageEl,
        {
          clipPath: "inset(0% 10% 0% 10% round 24px)",
          scale: 0.95,
          x: initialX,
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 24px)",
          scale: 1,
          x: 0,
          ease: "power1.out",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top 92%",
            end: "top 32%",
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        },
      );
    }, triggerRef);

    return () => {
      ctx.revert();
    };
  }, [direction]);

  return (
    <div ref={triggerRef} className={className}>
      <div
        ref={stageRef}
        className="w-full h-full will-change-[clip-path,transform]"
      >
        {children}
      </div>
    </div>
  );
}

export default GsapApertureReveal;
