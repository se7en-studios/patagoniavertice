"use client";

import { useRef, type ReactNode } from "react";
import { m, useScroll, useSpring, useTransform } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";

export interface GsapApertureRevealProps {
  children: ReactNode;
  className?: string;
  direction?: "center" | "left" | "right";
}

/**
 * Revelado arquitectónico tipo obturador ligado al scroll: abre un clip-path
 * horizontal mientras resuelve escala y alineación lateral al entrar la
 * fotografía en pantalla. Antes usaba GSAP + ScrollTrigger; ahora usa
 * framer-motion (ya presente en el bundle) para no cargar ~115 KB extra.
 * Conserva el nombre por compatibilidad con los imports existentes.
 */
export function GsapApertureReveal({
  children,
  className = "",
  direction = "center",
}: GsapApertureRevealProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();

  // Equivale a ScrollTrigger start "top 92%" → end "top 32%" con scrub suave.
  const { scrollYProgress } = useScroll({
    target: triggerRef,
    offset: ["start 0.92", "start 0.32"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  const initialX = direction === "left" ? -28 : direction === "right" ? 28 : 0;
  const inset = useTransform(progress, [0, 1], [10, 0]);
  const clipPath = useTransform(
    inset,
    (v) => `inset(0% ${v}% 0% ${v}% round 24px)`,
  );
  const scale = useTransform(progress, [0, 1], [0.95, 1]);
  const x = useTransform(progress, [0, 1], [initialX, 0]);

  return (
    <div ref={triggerRef} className={className}>
      <m.div
        style={reduced ? undefined : { clipPath, scale, x }}
        className="w-full h-full will-change-[clip-path,transform]"
      >
        {children}
      </m.div>
    </div>
  );
}

export default GsapApertureReveal;
