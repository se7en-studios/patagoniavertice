"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface PatagoniaTopographyCanvasProps {
  className?: string;
  variant?: "dark" | "light";
}

const CONTOUR_LEVELS = [-0.78, -0.58, -0.39, -0.19, 0.0, 0.19, 0.39, 0.58, 0.78];

/** Techo de densidad de píxeles: el trazo es de 0,7–1px, más DPR no se percibe. */
const MAX_DPR = 1.5;
/** Cadencia del dibujo: la topografía se mueve muy lento, 30/24 fps alcanzan. */
const FRAME_MS_DESKTOP = 1000 / 30;
const FRAME_MS_COMPACT = 1000 / 24;

type IdleWindow = Window & {
  requestIdleCallback?: (
    cb: () => void,
    opts?: { timeout: number },
  ) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Computes a smooth multi-octave topographic elevation scalar inspired by
 * Río Negro's Cordillera and Alto Valle basins (no external noise dependencies).
 */
function sampleElevation(
  nx: number,
  ny: number,
  time: number,
): number {
  // Primary Cordillera ridge undulation
  const oct1 =
    0.5 * Math.sin(nx * 1.28 + time * 0.12) * Math.cos(ny * 1.08 - time * 0.09);

  // Diagonal Andean crest axis
  const diagA = nx * 0.82 + ny * 0.57;
  const oct2 = 0.34 * Math.sin(diagA * 2.05 - time * 0.15);

  // Alto Valle river terrace meander
  const diagB = nx * 0.54 - ny * 0.84;
  const warp = 0.72 * Math.sin(nx * 1.05 + ny * 0.45 + time * 0.07);
  const oct3 = 0.22 * Math.cos(diagB * 2.55 + warp + time * 0.1);

  // Fine architectural contour strata
  const oct4 = 0.1 * Math.sin(nx * 4.1 - ny * 3.2 + time * 0.17);

  return oct1 + oct2 + oct3 + oct4;
}

function interpolateEdge(vA: number, vB: number, iso: number): number {
  const diff = vB - vA;
  if (Math.abs(diff) < 1e-6) return 0.5;
  const t = (iso - vA) / diff;
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/**
 * Full-bleed lightweight HTML5 canvas rendering subtle animated Patagonian
 * topographic elevation contour lines in delicate bronze/champagne tones.
 */
export function PatagoniaTopographyCanvas({
  className,
  variant = "dark",
}: PatagoniaTopographyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const isLight = variant === "light";
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let reducedMotion = reducedMotionQuery.matches;
    // Pantallas táctiles / angostas: menos celdas y menos fps.
    const compact =
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768;
    const frameInterval = compact ? FRAME_MS_COMPACT : FRAME_MS_DESKTOP;
    // No compite con el arranque (hidratación / LCP): empieza en idle.
    let started = false;
    let isVisible = false;
    let isDocumentVisible = !document.hidden;
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let lastRender = 0;
    let elapsedTime = 0;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cellSize = 22;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);

    // Smoothly damped scroll state
    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;

    // Smoothly damped pointer state (gracefully inactive on touch devices)
    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      targetStrength: 0,
      strength: 0,
      lastMoveTime: 0,
    };

    const allocateGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      // Keep cell density architectural and lightweight across mobile & 4K viewports
      cellSize = compact
        ? Math.max(26, Math.min(34, Math.round(width / 13)))
        : Math.max(18, Math.min(28, Math.round(width / 62)));
      cols = Math.ceil(width / cellSize) + 2;
      rows = Math.ceil(height / cellSize) + 2;
      field = new Float32Array(cols * rows);
    };

    const renderFrame = (timeSec: number) => {
      if (width <= 0 || height <= 0 || cols < 2 || rows < 2) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const scale = Math.max(width, height) * 0.44;
      const invScale = 1 / Math.max(scale, 1);
      const scrollDrift = smoothScrollY * 0.22;

      const haloRadius = Math.max(160, Math.min(width, height) * 0.34);
      const haloRadiusSq = haloRadius * haloRadius;
      const activePointer = pointer.strength > 0.004;

      // 1. Soft gravitational halo around the cursor
      if (activePointer) {
        const haloGradient = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          haloRadius,
        );
        const haloAlpha = (isLight ? 0.08 : 0.055) * pointer.strength;
        if (isLight) {
          haloGradient.addColorStop(
            0,
            `rgba(154, 120, 60, ${haloAlpha.toFixed(4)})`,
          );
          haloGradient.addColorStop(
            0.45,
            `rgba(184, 149, 82, ${(haloAlpha * 0.38).toFixed(4)})`,
          );
          haloGradient.addColorStop(1, "rgba(154, 120, 60, 0)");
        } else {
          haloGradient.addColorStop(
            0,
            `rgba(223, 194, 125, ${haloAlpha.toFixed(4)})`,
          );
          haloGradient.addColorStop(
            0.45,
            `rgba(201, 168, 92, ${(haloAlpha * 0.35).toFixed(4)})`,
          );
          haloGradient.addColorStop(1, "rgba(223, 194, 125, 0)");
        }

        ctx.fillStyle = haloGradient;
        ctx.fillRect(
          pointer.x - haloRadius,
          pointer.y - haloRadius,
          haloRadius * 2,
          haloRadius * 2,
        );
      }

      // 2. Populate elevation scalar field
      const warpIntensity = 0.44 * pointer.strength;
      for (let r = 0; r < rows; r++) {
        const py = r * cellSize;
        const ny = (py + scrollDrift) * invScale;
        const rowOffset = r * cols;

        for (let c = 0; c < cols; c++) {
          const px = c * cellSize;
          const nx = px * invScale;
          let value = sampleElevation(nx, ny, timeSec);

          if (activePointer) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < haloRadiusSq) {
              const norm = 1 - distSq / haloRadiusSq;
              // Smoothly warp contours around the pointer halo
              value -= norm * norm * warpIntensity;
            }
          }

          field[rowOffset + c] = value;
        }
      }

      // 3. Extract smooth isolines via Marching Squares
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let levelIdx = 0; levelIdx < CONTOUR_LEVELS.length; levelIdx++) {
        const iso = CONTOUR_LEVELS[levelIdx];
        const isIndexContour = levelIdx % 3 === 1;

        if (isLight) {
          const alpha = isIndexContour
            ? 0.2
            : levelIdx % 2 === 0
              ? 0.1
              : 0.14;
          ctx.strokeStyle = isIndexContour
            ? `rgba(154, 120, 60, ${alpha})`
            : `rgba(116, 102, 82, ${alpha})`;
        } else {
          // Delicate champagne gold opacity strictly within 0.09 - 0.18
          const alpha = isIndexContour
            ? 0.17
            : levelIdx % 2 === 0
              ? 0.095
              : 0.125;
          ctx.strokeStyle = `rgba(223, 194, 125, ${alpha})`;
        }
        ctx.lineWidth = isIndexContour ? 1.0 : 0.72;
        ctx.beginPath();

        for (let r = 0; r < rows - 1; r++) {
          const y0 = r * cellSize;
          const y1 = y0 + cellSize;
          const row0 = r * cols;
          const row1 = row0 + cols;

          for (let c = 0; c < cols - 1; c++) {
            const v0 = field[row0 + c];
            const v1 = field[row0 + c + 1];
            const v2 = field[row1 + c + 1];
            const v3 = field[row1 + c];

            const mask =
              (v0 >= iso ? 1 : 0) |
              (v1 >= iso ? 2 : 0) |
              (v2 >= iso ? 4 : 0) |
              (v3 >= iso ? 8 : 0);

            if (mask === 0 || mask === 15) continue;

            const x0 = c * cellSize;
            const x1 = x0 + cellSize;

            const topX = x0 + interpolateEdge(v0, v1, iso) * cellSize;
            const rightY = y0 + interpolateEdge(v1, v2, iso) * cellSize;
            const bottomX = x0 + interpolateEdge(v3, v2, iso) * cellSize;
            const leftY = y0 + interpolateEdge(v0, v3, iso) * cellSize;

            switch (mask) {
              case 1:
              case 14:
                ctx.moveTo(x0, leftY);
                ctx.lineTo(topX, y0);
                break;
              case 2:
              case 13:
                ctx.moveTo(topX, y0);
                ctx.lineTo(x1, rightY);
                break;
              case 3:
              case 12:
                ctx.moveTo(x0, leftY);
                ctx.lineTo(x1, rightY);
                break;
              case 4:
              case 11:
                ctx.moveTo(x1, rightY);
                ctx.lineTo(bottomX, y1);
                break;
              case 5: {
                const center = 0.25 * (v0 + v1 + v2 + v3);
                if (center >= iso) {
                  ctx.moveTo(x0, leftY);
                  ctx.lineTo(bottomX, y1);
                  ctx.moveTo(topX, y0);
                  ctx.lineTo(x1, rightY);
                } else {
                  ctx.moveTo(x0, leftY);
                  ctx.lineTo(topX, y0);
                  ctx.moveTo(x1, rightY);
                  ctx.lineTo(bottomX, y1);
                }
                break;
              }
              case 6:
              case 9:
                ctx.moveTo(topX, y0);
                ctx.lineTo(bottomX, y1);
                break;
              case 7:
              case 8:
                ctx.moveTo(x0, leftY);
                ctx.lineTo(bottomX, y1);
                break;
              case 10: {
                const center = 0.25 * (v0 + v1 + v2 + v3);
                if (center >= iso) {
                  ctx.moveTo(x0, leftY);
                  ctx.lineTo(topX, y0);
                  ctx.moveTo(x1, rightY);
                  ctx.lineTo(bottomX, y1);
                } else {
                  ctx.moveTo(x0, leftY);
                  ctx.lineTo(bottomX, y1);
                  ctx.moveTo(topX, y0);
                  ctx.lineTo(x1, rightY);
                }
                break;
              }
            }
          }
        }

        ctx.stroke();
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      if (!isVisible || !isDocumentVisible || reducedMotion) {
        rafId = null;
        return;
      }

      // Limitar fps: saltear frames hasta cumplir el intervalo.
      if (lastRender !== 0 && now - lastRender < frameInterval - 1) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastRender = now;

      if (lastTimestamp === 0) {
        lastTimestamp = now;
      }
      const dt = Math.min((now - lastTimestamp) * 0.001, 0.08);
      lastTimestamp = now;
      elapsedTime += dt;

      // Smooth scroll drift
      smoothScrollY += (targetScrollY - smoothScrollY) * Math.min(1, dt * 5.5);

      // Gentle pointer fade-out after 2.8s of stillness
      if (
        pointer.targetStrength > 0 &&
        now - pointer.lastMoveTime > 2800
      ) {
        pointer.targetStrength = 0;
      }

      const pointerEase = Math.min(1, dt * 6.5);
      pointer.x += (pointer.targetX - pointer.x) * pointerEase;
      pointer.y += (pointer.targetY - pointer.y) * pointerEase;
      pointer.strength +=
        (pointer.targetStrength - pointer.strength) * Math.min(1, dt * 4.2);

      renderFrame(elapsedTime);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (
        !started ||
        reducedMotion ||
        !isVisible ||
        !isDocumentVisible ||
        rafId !== null
      ) {
        return;
      }
      lastTimestamp = 0;
      lastRender = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      if (e.pointerType === "touch") {
        pointer.targetStrength = 0;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      const withinBounds =
        localX >= -180 &&
        localX <= rect.width + 180 &&
        localY >= -180 &&
        localY <= rect.height + 180;

      if (!withinBounds) {
        pointer.targetStrength = 0;
        return;
      }

      if (pointer.strength < 0.01) {
        pointer.x = localX;
        pointer.y = localY;
      }
      pointer.targetX = localX;
      pointer.targetY = localY;
      pointer.targetStrength = 1;
      pointer.lastMoveTime = performance.now();
    };

    const handlePointerLeave = () => {
      pointer.targetStrength = 0;
    };

    const handleScroll = () => {
      targetScrollY = window.scrollY;
    };

    const handleVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
      if (isDocumentVisible && isVisible && !reducedMotion) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        pointer.strength = 0;
        pointer.targetStrength = 0;
        renderFrame(0.8);
      } else {
        startLoop();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      allocateGrid();
      if (!started) return;
      if (reducedMotion || !isVisible) {
        renderFrame(reducedMotion ? 0.8 : elapsedTime);
      }
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !reducedMotion && isDocumentVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      // Pequeño margen para que ya esté dibujando al entrar en pantalla.
      { threshold: 0, rootMargin: "120px 0px" },
    );

    allocateGrid();
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    const boot = () => {
      started = true;
      if (reducedMotion) {
        // Crisp single static frame when reduced motion is preferred
        renderFrame(0.8);
      } else {
        // Sólo arranca el rAF si está en (o cerca de) la pantalla.
        startLoop();
      }
    };

    const idleWindow = window as IdleWindow;
    let idleId: number | null = null;
    let timeoutId: number | null = null;
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleId = idleWindow.requestIdleCallback(boot, { timeout: 2500 });
    } else {
      timeoutId = window.setTimeout(boot, 1200);
    }

    return () => {
      if (idleId !== null) idleWindow.cancelIdleCallback?.(idleId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full select-none",
        className,
      )}
    />
  );
}

export default PatagoniaTopographyCanvas;
