"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const el = ref.current;
    if (!el) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId: number | null = null;

    const animate = () => {
      const dx = mouseX - curX;
      const dy = mouseY - curY;

      curX += dx * 0.16;
      curY += dy * 0.16;

      el.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(dx) > 0.12 || Math.abs(dy) > 0.12) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const cursorHost = target?.closest("[data-cursor]");
      if (cursorHost) {
        const text = cursorHost.getAttribute("data-cursor");
        setLabel(text || "VER DOSSIER");
        el.classList.remove("is-hovered");
        return;
      }
      setLabel(null);
      if (target?.closest("a, button, [role='button'], select, label")) {
        el.classList.add("is-hovered");
      } else {
        el.classList.remove("is-hovered");
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transform: "translate3d(-120px, -120px, 0)" }}
      className={`fixed top-0 left-0 pointer-events-none z-[9999] hidden md:flex items-center justify-center will-change-transform transition-all duration-300 ${
        label
          ? "px-4 py-1.5 rounded-full bg-[#070A10]/92 border border-champagne/55 text-champagne shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          : "cursor-dot"
      }`}
    >
      {label && (
        <span className="font-body text-[9.5px] uppercase tracking-[0.22em] whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
}
