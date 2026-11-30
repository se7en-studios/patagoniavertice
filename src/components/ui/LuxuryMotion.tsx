"use client";

import { useRef } from "react";
import {
  m,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { LUX_EASE } from "@/lib/animation-config";

const LUX_SPRING = { stiffness: 90, damping: 26, mass: 0.45 };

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
  const reduced = useSafeReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });

  return (
    <span ref={ref} className={`block overflow-hidden pb-[0.08em] ${className}`}>
      <m.span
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
      </m.span>
    </span>
  );
}

/** Línea divisoria champán/bronce que se dibuja horizontalmente al entrar en pantalla. */
export function HairlineReveal({
  className = "",
  delay = 0.08,
  variant = "dark",
}: {
  className?: string;
  delay?: number;
  variant?: "dark" | "light";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });

  return (
    <m.div
      ref={ref}
      aria-hidden="true"
      initial={reduced ? false : { scaleX: 0, opacity: 0 }}
      animate={
        reduced || inView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }
      }
      transition={{ duration: 1, delay, ease: LUX_EASE }}
      className={`h-px origin-left ${
        variant === "light"
          ? "bg-gradient-to-r from-[#9A783C]/60 via-[#161513]/15 to-transparent"
          : "bg-gradient-to-r from-dorado/75 via-champagne/40 to-transparent"
      } ${className}`}
    />
  );
}

/**
 * Deslizamiento lateral vinculado al scroll (izquierda ↔ derecha).
 * Converge limpiamente en x = 0 en la zona de lectura y se suaviza con física spring.
 */
export function ScrollLateralGlide({
  children,
  direction = "left",
  distance = 52,
  className = "",
}: {
  children: React.ReactNode;
  direction?: "left" | "right";
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, LUX_SPRING);

  const sign = direction === "left" ? -1 : 1;
  // Converge a 0 en el sweet spot [0.28, 0.72] para lectura impecable, y desliza sutilmente al entrar y salir
  const x = useTransform(
    smoothProgress,
    [0, 0.3, 0.72, 1],
    [sign * distance, 0, 0, -sign * Math.round(distance * 0.45)],
  );
  // Entra desde 0 (no desde un valor parcial) y no se desvanece al salir:
  // así el texto nunca queda "semi-transparente" con contraste insuficiente.
  const opacity = useTransform(
    smoothProgress,
    [0, 0.2, 0.85, 1],
    [0, 1, 1, 1],
  );

  return (
    <div ref={ref} className={className}>
      <m.div
        style={reduced ? undefined : { x, opacity }}
        className="will-change-transform w-full h-full"
      >
        {children}
      </m.div>
    </div>
  );
}

/**
 * Banda tipográfica cinética en direcciones opuestas impulsada por el scroll vertical:
 * - Línea superior se desplaza de IZQUIERDA a DERECHA al scrollear hacia abajo.
 * - Línea inferior se desplaza de DERECHA a IZQUIERDA al scrollear hacia abajo.
 */
export function KineticTypoRibbon({
  topWords,
  bottomWords,
  className = "",
  variant = "dark",
}: {
  topWords: string[];
  bottomWords: string[];
  className?: string;
  variant?: "dark" | "light";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 24,
    mass: 0.5,
  });

  // Arriba: se mueve hacia la DERECHA; abajo: se mueve hacia la IZQUIERDA
  const topX = useTransform(smooth, [0, 1], ["-12%", "8%"]);
  const bottomX = useTransform(smooth, [0, 1], ["6%", "-16%"]);

  const isLight = variant === "light";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative select-none overflow-hidden py-8 sm:py-11 border-y ${
        isLight
          ? "border-[#161513]/[0.09] bg-[#F4F0E8]"
          : "border-dorado/15 bg-[#090D16]/75"
      } ${className}`}
    >
      {/* Veladuras laterales para entrada/salida cinematográfica */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-40 bg-gradient-to-r ${
          isLight ? "from-[#F4F0E8]" : "from-[#070A10]"
        } to-transparent z-10`}
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-40 bg-gradient-to-l ${
          isLight ? "from-[#F4F0E8]" : "from-[#070A10]"
        } to-transparent z-10`}
      />

      <div className="space-y-2 sm:space-y-2.5">
        <m.div
          style={reduced ? undefined : { x: topX }}
          className="flex items-center gap-8 sm:gap-12 whitespace-nowrap will-change-transform"
        >
          {[...topWords, ...topWords].map((word, idx) => (
            <span
              key={`top-${idx}`}
              className={`text-3xl sm:text-5xl lg:text-[3.6rem] leading-none ${
                idx % 2 === 0
                  ? isLight
                    ? "font-display font-light tracking-[-0.03em] text-[#161513]"
                    : "font-display font-light tracking-[-0.03em] text-[#F4EFE6]/85"
                  : isLight
                    ? "font-editorial italic tracking-[0.01em] text-[#9A783C]"
                    : "font-editorial italic tracking-[0.01em] text-champagne/95"
              }`}
            >
              {word}
              <span
                className={`ml-8 sm:ml-12 font-body text-xs align-middle ${
                  isLight ? "text-[#9A783C]/45" : "text-dorado/35"
                }`}
              >
                ✦
              </span>
            </span>
          ))}
        </m.div>

        <m.div
          style={reduced ? undefined : { x: bottomX }}
          className="flex items-center gap-8 sm:gap-12 whitespace-nowrap will-change-transform"
        >
          {[...bottomWords, ...bottomWords].map((word, idx) => (
            <span
              key={`bot-${idx}`}
              className={`text-3xl sm:text-5xl lg:text-[3.6rem] leading-none ${
                idx % 2 === 0
                  ? isLight
                    ? "font-display font-light tracking-[-0.03em] lux-outline-text-light"
                    : "font-display font-light tracking-[-0.03em] lux-outline-text"
                  : isLight
                    ? "font-editorial italic text-[#161513]/30"
                    : "font-editorial italic text-[#F4EFE6]/30"
              }`}
            >
              {word}
              <span
                className={`ml-8 sm:ml-12 font-body text-xs align-middle ${
                  isLight ? "text-[#9A783C]/35" : "text-dorado/30"
                }`}
              >
                ·
              </span>
            </span>
          ))}
        </m.div>
      </div>
    </div>
  );
}

/** Contenedor fotográfico con revelado de cortina y parallax vertical/lateral sutil en GPU. */
export function ParallaxImageFrame({
  children,
  className = "",
  intensity = 18,
  horizontalShift = 0,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  horizontalShift?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, LUX_SPRING);
  const y = useTransform(smooth, [0, 1], [-intensity, intensity]);
  const x = useTransform(smooth, [0, 1], [-horizontalShift, horizontalShift]);
  const scale = useTransform(smooth, [0, 0.5, 1], [1.1, 1.04, 1.01]);

  return (
    <m.div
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
      <m.div
        style={reduced ? undefined : { y, x, scale }}
        className="relative w-full h-full will-change-transform"
      >
        {children}
      </m.div>
    </m.div>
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
  const reduced = useSafeReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <m.div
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
    </m.div>
  );
}
