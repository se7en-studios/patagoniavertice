"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  m,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { cn } from "@/lib/utils";

const TILT_SPRING = { stiffness: 185, damping: 24, mass: 0.55 };
const SHEEN_SPRING = { stiffness: 210, damping: 28, mass: 0.4 };
const MAGNETIC_SPRING = { stiffness: 220, damping: 22, mass: 0.45 };
const SKEW_SPRING = { stiffness: 190, damping: 32, mass: 0.35 };

function useIsCoarsePointer(): boolean {
  const [isCoarse, setIsCoarse] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    setIsCoarse(query.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setIsCoarse(event.matches);
    };

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return isCoarse;
}

export interface KineticCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Spring-smoothed 3D architectural monolith tilt card with a live champagne
 * specular light sheen and hairline perimeter rim glow tracking the pointer.
 * Disabled cleanly on touch devices and prefers-reduced-motion.
 */
export function KineticCard3D({
  children,
  className,
  maxTilt = 4.5,
}: KineticCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSafeReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();
  const interactive = !reducedMotion && !isCoarsePointer;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);
  const rawGlowOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);
  const sheenX = useSpring(rawSheenX, SHEEN_SPRING);
  const sheenY = useSpring(rawSheenY, SHEEN_SPRING);
  const glowOpacity = useSpring(rawGlowOpacity, SHEEN_SPRING);

  const specularSheen = useMotionTemplate`radial-gradient(420px circle at ${sheenX}% ${sheenY}%, rgba(223, 194, 125, 0.11), rgba(201, 168, 92, 0.03) 42%, transparent 72%)`;
  const borderGlow = useMotionTemplate`radial-gradient(280px circle at ${sheenX}% ${sheenY}%, rgba(223, 194, 125, 0.52), rgba(201, 168, 92, 0.14) 45%, transparent 75%)`;

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || event.pointerType === "touch") return;
    const node = cardRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));

    // Weighted architectural tilt around card center
    rawRotateY.set((px - 0.5) * 2 * maxTilt);
    rawRotateX.set((0.5 - py) * 2 * maxTilt);
    rawSheenX.set(px * 100);
    rawSheenY.set(py * 100);
    rawGlowOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlowOpacity.set(0);
  };

  // Siempre el mismo elemento raíz: cambiar de <div> a <m.div> al detectar el
  // puntero remontaría a los hijos (p. ej. la imagen LCP del Hero).
  return (
    <m.div
      ref={cardRef}
      onPointerMove={interactive ? handlePointerMove : undefined}
      onPointerLeave={interactive ? handlePointerLeave : undefined}
      style={
        interactive
          ? {
              transformPerspective: 1100,
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }
          : undefined
      }
      className={cn("relative", interactive && "will-change-transform", className)}
    >
      {children}
      {interactive && (
        <>

      {/* Champagne specular surface sheen */}
      <m.div
        aria-hidden="true"
        style={{
          background: specularSheen,
          opacity: glowOpacity,
        }}
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
      />

      {/* Hairline architectural border glow */}
      <m.div
        aria-hidden="true"
        style={{
          background: borderGlow,
          opacity: glowOpacity,
          padding: "1px",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
      />
        </>
      )}
    </m.div>
  );
}

export interface MagneticPullProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle magnetic pointer attraction wrapper for luxury CTAs and pills.
 */
export function MagneticPull({
  children,
  className,
  strength = 0.22,
}: MagneticPullProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useSafeReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();
  const interactive = !reducedMotion && !isCoarsePointer;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || event.pointerType === "touch") return;
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);

    const maxOffsetX = Math.min(rect.width * 0.35, 22);
    const maxOffsetY = Math.min(rect.height * 0.35, 16);

    rawX.set(Math.max(-maxOffsetX, Math.min(maxOffsetX, offsetX * strength)));
    rawY.set(Math.max(-maxOffsetY, Math.min(maxOffsetY, offsetY * strength)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (!interactive) {
    return <div className={cn("inline-block", className)}>{children}</div>;
  }

  return (
    <m.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x, y }}
      className={cn("inline-block will-change-transform", className)}
    >
      {children}
    </m.div>
  );
}

export interface VelocitySkewProps {
  children: ReactNode;
  className?: string;
  maxSkew?: number;
}

/**
 * Applies a whisper-subtle kinetic lean driven by scroll velocity, clamped
 * tightly (±2.2deg default) and settling effortlessly back to 0deg on rest.
 */
export function VelocitySkew({
  children,
  className,
  maxSkew = 2.2,
}: VelocitySkewProps) {
  const reducedMotion = useSafeReducedMotion();
  const clampedMax = Math.min(Math.abs(maxSkew), 2.2);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, SKEW_SPRING);

  const skewY = useTransform(
    smoothVelocity,
    [-2600, 2600],
    [-clampedMax, clampedMax],
    { clamp: true },
  );
  const skewX = useTransform(
    smoothVelocity,
    [-2600, 2600],
    [-clampedMax * 0.25, clampedMax * 0.25],
    { clamp: true },
  );

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      style={{ skewY, skewX }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </m.div>
  );
}

export default KineticCard3D;
