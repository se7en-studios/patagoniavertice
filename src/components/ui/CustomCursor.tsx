"use client";

import { useEffect, useRef, useState } from "react";

const DOT_LERP = 0.45;
const RING_LERP = 0.14;
const SETTLE_EPSILON = 0.08;
const OFFSCREEN_TRANSFORM = "translate3d(-120px, -120px, 0)";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [pillText, setPillText] = useState("");
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const noHoverQuery = window.matchMedia("(hover: none)");
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const evaluate = () => {
      const shouldEnable =
        !coarseQuery.matches &&
        !noHoverQuery.matches &&
        !reducedMotionQuery.matches;
      setEnabled(shouldEnable);
      if (!shouldEnable) {
        setVisible(false);
        setLabel(null);
        setIsInteractive(false);
        setIsPressed(false);
      }
    };

    evaluate();

    coarseQuery.addEventListener("change", evaluate);
    noHoverQuery.addEventListener("change", evaluate);
    reducedMotionQuery.addEventListener("change", evaluate);

    return () => {
      coarseQuery.removeEventListener("change", evaluate);
      noHoverQuery.removeEventListener("change", evaluate);
      reducedMotionQuery.removeEventListener("change", evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    if (!dotEl || !ringEl) return;

    let mouseX = -120;
    let mouseY = -120;
    let dotX = -120;
    let dotY = -120;
    let ringX = -120;
    let ringY = -120;
    let hasMoved = false;
    let isPointerInside = false;
    let rafId: number | null = null;

    const writeTransforms = () => {
      dotEl.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    };

    const animate = () => {
      const dotDx = mouseX - dotX;
      const dotDy = mouseY - dotY;
      const ringDx = mouseX - ringX;
      const ringDy = mouseY - ringY;

      dotX += dotDx * DOT_LERP;
      dotY += dotDy * DOT_LERP;
      ringX += ringDx * RING_LERP;
      ringY += ringDy * RING_LERP;

      const settled =
        Math.abs(dotDx) <= SETTLE_EPSILON &&
        Math.abs(dotDy) <= SETTLE_EPSILON &&
        Math.abs(ringDx) <= SETTLE_EPSILON &&
        Math.abs(ringDy) <= SETTLE_EPSILON;

      if (settled) {
        dotX = mouseX;
        dotY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
        writeTransforms();
        rafId = null;
        return;
      }

      writeTransforms();
      rafId = requestAnimationFrame(animate);
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        dotX = mouseX;
        dotY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
        writeTransforms();
      }

      if (!isPointerInside) {
        isPointerInside = true;
        setVisible(true);
      }

      if (rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const cursorHost = target?.closest("[data-cursor]");

      if (cursorHost) {
        const nextLabel =
          cursorHost.getAttribute("data-cursor")?.trim() || "VER DOSSIER";
        setPillText(nextLabel);
        setLabel(nextLabel);
        setIsInteractive(false);
        return;
      }

      setLabel(null);
      setIsInteractive(
        Boolean(
          target?.closest("a, button, [role='button'], select, label[for]"),
        ),
      );
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    const onLeave = () => {
      isPointerInside = false;
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const activePillText = label ?? pillText;

  return (
    <>
      {/* Layer 1: Instant architectural pinpoint dot (lerp 0.45) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{ transform: OFFSCREEN_TRANSFORM }}
        className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:flex items-center justify-center will-change-transform"
      >
        <span
          className={`block w-1.5 h-1.5 rounded-full bg-[#9A783C] shadow-[0_0_8px_rgba(154,120,60,0.45)] transition-[transform,opacity] duration-200 ease-out ${
            !visible || label
              ? "opacity-0 scale-50"
              : isPressed
                ? "opacity-100 scale-75"
                : "opacity-100 scale-100"
          }`}
        />
      </div>

      {/* Layer 2: Silky lag-damped outer ring & editorial pill (lerp 0.14) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{ transform: OFFSCREEN_TRANSFORM }}
        className="fixed top-0 left-0 pointer-events-none z-[9998] hidden md:flex items-center justify-center will-change-transform"
      >
        {/* Outer architectural ring / antique bronze halo */}
        <span
          className={`block w-7 h-7 rounded-full border transition-[transform,opacity,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            !visible || label
              ? "opacity-0 scale-50 border-[#9A783C]/40 bg-transparent"
              : isInteractive
                ? isPressed
                  ? "opacity-100 scale-[1.45] border-[#9A783C]/85 bg-[#9A783C]/[0.12] shadow-[0_0_20px_rgba(154,120,60,0.22)]"
                  : "opacity-100 scale-[1.68] border-[#9A783C]/70 bg-[#9A783C]/[0.08] shadow-[0_0_18px_rgba(154,120,60,0.16)]"
                : isPressed
                  ? "opacity-85 scale-[0.86] border-[#9A783C]/65 bg-[#9A783C]/[0.06]"
                  : "opacity-80 scale-100 border-[#9A783C]/45 bg-[#9A783C]/[0.02]"
          }`}
        />

        {/* Ink-glass editorial pill for [data-cursor] targets */}
        <span
          className={`absolute flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#161513]/[0.92] border border-[#DFC27D]/50 text-[#F7F4EE] shadow-[0_14px_30px_rgba(22,21,19,0.28)] backdrop-blur-xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visible && label
              ? isPressed
                ? "opacity-100 scale-[0.94]"
                : "opacity-100 scale-100"
              : "opacity-0 scale-75"
          }`}
        >
          <span className="font-body text-[9.5px] uppercase tracking-[0.22em] whitespace-nowrap leading-none">
            {activePillText}
          </span>
          <span
            aria-hidden="true"
            className="font-body text-[10px] leading-none text-[#DFC27D]"
          >
            ↗
          </span>
        </span>
      </div>
    </>
  );
}
