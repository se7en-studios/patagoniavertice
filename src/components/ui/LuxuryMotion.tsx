"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { LUX_EASE } from "@/lib/animation-config";

/**
 * Revelado de línea editorial con máscara vertical cinematográfica.
 * Observa el contenedor externo (no desplazado) para garantizar disparo confiable en scroll o saltos de ancla.
 */
export function SplitLineReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });

  return (
    <span ref={ref} className={`block overflow-hidden pb-[0.08em] ${className}`}>
      <motion.span
        className="block will-change-transform"
        initial={reduced ? false : { y: "105%", opacity: 0 }}
        animate={
          reduced || inView
            ? { y: "0%", opacity: 1 }
            : { y: "105%", opacity: 0 }
        }
        transition={{ duration: 0.9, delay, ease: LUX_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Línea divisoria champán que se dibuja horizontalmente al entrar en pantalla. */
export function HairlineReveal({
  className = "",
  delay = 0.08,
}: {
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial={reduced ? false : { scaleX: 0, opacity: 0 }}
      animate={
        reduced || inView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }
      }
      transition={{ duration: 1, delay, ease: LUX_EASE }}
      className={`h-px origin-left bg-gradient-to-r from-dorado/75 via-champagne/40 to-transparent ${className}`}
    />
  );
}

/** Contenedor fotográfico con revelado de cortina y parallax vertical sutil en GPU. */
export function ParallaxImageFrame({
  children,
  className = "",
  intensity = 18,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-intensity, intensity]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.0]);

  return (
    <motion.div
      ref={ref}
      initial={
        reduced
          ? false
          : { clipPath: "inset(8% 0% 8% 0% round 1.5rem)", opacity: 0 }
      }
      animate={
        reduced || inView
          ? { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", opacity: 1 }
          : { clipPath: "inset(8% 0% 8% 0% round 1.5rem)", opacity: 0 }
      }
      transition={{ duration: 1, ease: LUX_EASE }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        style={reduced ? undefined : { y, scale }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Superficie interactiva con brillo especular champán que sigue el cursor. */
export function SpotlightCard({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={reduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.85, delay, ease: LUX_EASE }}
      onMouseMove={onMove}
      className={`group relative overflow-hidden lux-surface lux-surface-hover ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-0"
        style={{
          background:
            "radial-gradient(440px circle at var(--mx,50%) var(--my,35%), rgba(223,194,125,0.11), transparent 65%)",
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
