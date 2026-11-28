"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";

interface GaleriaLightboxProps {
  titulo: string;
  imagenes: string[];
  /** Imágenes mostradas en la grilla (sin portada), con offset opcional respecto al array completo `imagenes`. */
  galeria: string[];
}

export default function GaleriaLightbox({
  titulo,
  imagenes,
  galeria,
}: GaleriaLightboxProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = imagenes.length;
  const isOpen = openIndex !== null && total > 0;

  const close = useCallback(() => {
    setOpenIndex(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  const prev = useCallback(() => {
    setOpenIndex((i) => (i === null ? 0 : (i - 1 + total) % total));
  }, [total]);

  const next = useCallback(() => {
    setOpenIndex((i) => (i === null ? 0 : (i + 1) % total));
  }, [total]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, close, prev, next]);

  if (galeria.length === 0) return null;

  const openAt = (imgUrl: string, btn: HTMLButtonElement) => {
    triggerRef.current = btn;
    const idx = imagenes.indexOf(imgUrl);
    setOpenIndex(idx >= 0 ? idx : 0);
  };

  return (
    <div className="space-y-6 pt-8 border-t border-[#161513]/10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-[#161513] text-2xl lg:text-3xl">
          Galería Fotográfica
        </h3>
        <button
          type="button"
          onClick={(e) => openAt(imagenes[0], e.currentTarget)}
          className="no-print inline-flex items-center gap-2 rounded-full border border-[#161513]/15 bg-[#FCFBF8] px-4 py-2 font-body text-[10px] uppercase tracking-[0.2em] text-[#4E4A43] transition-colors hover:border-[#9A783C] hover:text-[#9A783C]"
        >
          <Expand className="h-3.5 w-3.5 text-[#9A783C]" />
          Ver pantalla completa ({total})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {galeria.map((img, i) => (
          <button
            key={`${img}-${i}`}
            type="button"
            onClick={(e) => openAt(img, e.currentTarget)}
            aria-label={`Ampliar fotografía ${i + 2} de ${titulo}`}
            className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#161513]/10 bg-[#E6DFD3] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A783C]"
          >
            <Image
              src={img}
              alt={`${titulo} — vista ${i + 2}`}
              fill
              placeholder="blur"
              blurDataURL={LUXURY_BLUR_DATA_URL}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="no-print absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FCFBF8]/90 text-[#161513] opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100"
            >
              <Expand className="h-3.5 w-3.5" />
            </span>
          </button>
        ))}
      </div>

      {isOpen && openIndex !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Galería de ${titulo}`}
          tabIndex={-1}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 48) {
              if (dx > 0) prev();
              else next();
            }
          }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#161513]/[0.94] p-4 sm:p-6 backdrop-blur-xl"
        >
          {/* Barra superior */}
          <div className="flex items-center justify-between gap-4 text-[#F7F4EE]">
            <div className="min-w-0">
              <p className="font-body text-[10px] uppercase tracking-[0.26em] text-[#DFC27D]">
                {openIndex + 1} / {total}
              </p>
              <p className="truncate font-display text-lg sm:text-xl text-[#FCFBF8]">
                {titulo}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar galería"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#FCFBF8] transition-colors hover:border-[#DFC27D] hover:text-[#DFC27D]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Imagen principal */}
          <div className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center">
            {total > 1 && (
              <button
                type="button"
                onClick={prev}
                aria-label="Fotografía anterior"
                className="absolute left-0 sm:left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#161513]/75 text-[#FCFBF8] backdrop-blur-md transition-colors hover:border-[#DFC27D] hover:text-[#DFC27D]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div className="relative h-full max-h-[70vh] w-full max-w-5xl overflow-hidden rounded-2xl">
              <Image
                key={imagenes[openIndex]}
                src={imagenes[openIndex]}
                alt={`${titulo} — vista ${openIndex + 1}`}
                fill
                sizes="95vw"
                className="object-contain"
                priority
              />
            </div>

            {total > 1 && (
              <button
                type="button"
                onClick={next}
                aria-label="Fotografía siguiente"
                className="absolute right-0 sm:right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#161513]/75 text-[#FCFBF8] backdrop-blur-md transition-colors hover:border-[#DFC27D] hover:text-[#DFC27D]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Tira de miniaturas */}
          {total > 1 && (
            <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto pb-1">
              {imagenes.map((img, i) => {
                const active = i === openIndex;
                return (
                  <button
                    key={`thumb-${img}-${i}`}
                    type="button"
                    onClick={() => setOpenIndex(i)}
                    aria-label={`Ver fotografía ${i + 1}`}
                    aria-current={active ? "true" : undefined}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-all ${
                      active
                        ? "border-[#DFC27D] opacity-100 ring-1 ring-[#DFC27D]"
                        : "border-white/15 opacity-55 hover:opacity-90"
                    }`}
                  >
                    <Image
                      src={img}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
