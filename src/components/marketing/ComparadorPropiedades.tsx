"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Check,
  LayoutGrid,
  Lock,
  MapPin,
  Maximize2,
  Scale,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { coverImage } from "@/lib/property-images";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { track } from "@/lib/analytics";
import { useSiteConfig } from "@/components/marketing/SiteConfigContext";
import type { ItemPropiedad } from "@/components/marketing/CatalogoInteractivo";
import { estadoLabel, focusRing, tipoLabel } from "@/components/catalogo/ui";

export const MAX_COMPARE = 3;

export interface ComparadorPropiedadesProps {
  items: ItemPropiedad[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

function buildWhatsAppHref(items: ItemPropiedad[], rawWhatsapp?: string): string {
  const digits = (rawWhatsapp || WHATSAPP_NUMBER).replace(/\D/g, "") || WHATSAPP_NUMBER;
  const listado = items
    .map((p, idx) => {
      const ubicacion = [p.ciudad, p.barrio].filter(Boolean).join(", ");
      return `${idx + 1}. ${p.titulo}${ubicacion ? ` (${ubicacion}, Río Negro)` : " (Río Negro)"}`;
    })
    .join("\n");

  const mensaje = `Hola Estela (ALTUM SCI), estoy comparando estas propiedades de su cartera en Río Negro y deseo solicitar sus valores privados:\n\n${listado}\n\nQuedo atento/a para coordinar. Muchas gracias.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(mensaje)}`;
}

function ModalComparativo({
  items,
  onRemove,
  onClear,
  onClose,
}: {
  items: ItemPropiedad[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const config = useSiteConfig();

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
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
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previo?.focus();
    };
  }, [onClose]);

  const waHref = buildWhatsAppHref(items, config.perfil?.whatsapp);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-6 bg-[#161513]/60 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="comparador-editorial-titulo"
        className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FCFBF8] text-[#161513] border border-[#161513]/15 shadow-2xl overflow-hidden"
      >
        {/* ── Encabezado Editorial ── */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 sm:px-8 py-5 bg-[#F7F4EE] border-b border-[#161513]/[0.09] shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-6 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[9.5px] text-[#9A783C]">
                Comparativa Privada · Provincia de Río Negro
              </span>
            </div>
            <h2
              id="comparador-editorial-titulo"
              className="font-display text-2xl sm:text-3xl text-[#161513] leading-tight"
            >
              Selección lado a lado{" "}
              <span className="text-[#9A783C] italic text-xl sm:text-2xl">
                ({items.length} de {MAX_COMPARE})
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClear}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#161513]/15 text-[#5E584F] hover:border-[#9A783C] hover:text-[#9A783C] font-body text-[10px] tracking-[0.18em] uppercase transition-colors ${focusRing}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vaciar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar comparador de propiedades"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#161513] text-[#FCFBF8] hover:bg-[#9A783C] font-body text-[10px] tracking-[0.2em] uppercase transition-colors ${focusRing}`}
            >
              <X className="w-3.5 h-3.5" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>

        {/* ── Tabla Comparativa ── */}
        <div className="flex-1 overflow-auto p-4 sm:p-8 bg-[#FCFBF8]">
          {items.length === 1 && (
            <div className="mb-5 px-4 py-3 rounded-2xl bg-[#EFEAE0] border border-[#161513]/[0.09] font-body text-xs text-[#4E4A43] flex items-center justify-between gap-3">
              <span>
                Tenés 1 propiedad seleccionada. Podés cerrar esta vista y sumar hasta{" "}
                <strong className="text-[#161513]">2 propiedades más</strong> para compararlas en paralelo.
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left font-body text-sm">
              <thead>
                <tr className="border-b border-[#161513]/10">
                  <th scope="col" className="py-4 pr-4 w-44 align-bottom">
                    <span className="font-body text-[10px] tracking-[0.22em] uppercase text-[#5E584F]">
                      Ficha Comparativa
                    </span>
                  </th>
                  {items.map((p) => {
                    const img = coverImage(p.imagenes);
                    return (
                      <th
                        key={p.id}
                        scope="col"
                        className="p-3 sm:p-4 align-top font-normal min-w-[210px]"
                      >
                        <div className="space-y-3">
                          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#EFEAE0] border border-[#161513]/[0.09]">
                            <Image
                              src={img}
                              alt={p.titulo}
                              fill
                              sizes="(max-width: 768px) 60vw, 280px"
                              className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/70 via-transparent to-black/20" />
                            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#161513]/80 text-[#FCFBF8] text-[9px] tracking-[0.16em] uppercase backdrop-blur-md">
                              {estadoLabel[p.estado] ?? "Disponible"}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(p.id)}
                              aria-label={`Quitar ${p.titulo} de la comparación`}
                              className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#FCFBF8]/90 text-[#161513] hover:bg-[#9A783C] hover:text-[#FCFBF8] flex items-center justify-center transition-colors ${focusRing}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="space-y-1">
                            <Link
                              href={`/proyectos/${p.id}`}
                              onClick={onClose}
                              className={`group inline-flex items-start gap-1.5 font-display text-xl text-[#161513] hover:text-[#9A783C] leading-snug transition-colors ${focusRing}`}
                            >
                              <span>{p.titulo}</span>
                              <ArrowUpRight className="w-4 h-4 shrink-0 mt-1 text-[#9A783C] opacity-75 group-hover:opacity-100" />
                            </Link>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#161513]/[0.09]">
                {/* Valor privado */}
                <tr className="bg-[#EFEAE0]/50">
                  <th
                    scope="row"
                    className="py-4 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-[#9A783C]" />
                      Valor privado
                    </span>
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4">
                      <span className="font-display italic text-lg text-[#9A783C]">
                        Bajo consulta
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Ciudad / Barrio */}
                <tr>
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#9A783C]" />
                      Ciudad / Barrio
                    </span>
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4 text-[#161513] text-xs sm:text-sm">
                      {[p.ciudad, p.barrio].filter(Boolean).join(" · ")}
                      <span className="block text-[11px] text-[#5E584F] mt-0.5">
                        Provincia de Río Negro
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Tipo */}
                <tr className="bg-[#EFEAE0]/35">
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    Tipo
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4 text-[#4E4A43] text-xs sm:text-sm">
                      {tipoLabel[p.tipo] ?? p.tipo ?? "—"}
                    </td>
                  ))}
                </tr>

                {/* Superficie m² */}
                <tr>
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Maximize2 className="w-3.5 h-3.5 text-[#9A783C]" />
                      Superficie m²
                    </span>
                  </th>
                  {items.map((p) => (
                    <td
                      key={p.id}
                      className="p-3 sm:p-4 text-[#161513] font-medium text-xs sm:text-sm"
                    >
                      {p.superficie_m2
                        ? `${p.superficie_m2.toLocaleString("es-AR")} m²`
                        : "A consultar"}
                    </td>
                  ))}
                </tr>

                {/* Dormitorios */}
                <tr className="bg-[#EFEAE0]/35">
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BedDouble className="w-3.5 h-3.5 text-[#9A783C]" />
                      Dormitorios
                    </span>
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4 text-[#4E4A43] text-xs sm:text-sm">
                      {typeof p.dormitorios === "number" && p.dormitorios > 0
                        ? `${p.dormitorios}`
                        : "—"}
                    </td>
                  ))}
                </tr>

                {/* Baños */}
                <tr>
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Bath className="w-3.5 h-3.5 text-[#9A783C]" />
                      Baños
                    </span>
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4 text-[#4E4A43] text-xs sm:text-sm">
                      {typeof p.banos === "number" && p.banos > 0
                        ? `${p.banos}`
                        : "—"}
                    </td>
                  ))}
                </tr>

                {/* Ambientes */}
                <tr className="bg-[#EFEAE0]/35">
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LayoutGrid className="w-3.5 h-3.5 text-[#9A783C]" />
                      Ambientes
                    </span>
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4 text-[#4E4A43] text-xs sm:text-sm">
                      {p.ambientes?.trim() ? p.ambientes : "—"}
                    </td>
                  ))}
                </tr>

                {/* Sello exclusivo */}
                <tr>
                  <th
                    scope="row"
                    className="py-3.5 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#9A783C]" />
                      Sello exclusivo
                    </span>
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 sm:p-4">
                      {p.etiqueta_exclusiva?.trim() ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9A783C]/10 border border-[#9A783C]/30 text-[#9A783C] text-[10px] font-medium tracking-[0.16em] uppercase">
                          ✦ {p.etiqueta_exclusiva}
                        </span>
                      ) : (
                        <span className="text-xs text-[#5E584F]">—</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Características clave */}
                <tr className="bg-[#EFEAE0]/35">
                  <th
                    scope="row"
                    className="py-4 pr-4 text-[10px] tracking-[0.2em] uppercase text-[#5E584F] font-medium align-top"
                  >
                    Características clave
                  </th>
                  {items.map((p) => {
                    const lista = (p.caracteristicas ?? []).filter(Boolean).slice(0, 6);
                    return (
                      <td key={p.id} className="p-3 sm:p-4 align-top">
                        {lista.length > 0 ? (
                          <ul className="space-y-1.5">
                            {lista.map((c, idx) => (
                              <li
                                key={`${p.id}-feat-${idx}`}
                                className="flex items-start gap-2 text-xs text-[#4E4A43]"
                              >
                                <Check className="w-3.5 h-3.5 text-[#9A783C] shrink-0 mt-0.5" />
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-[#5E584F] italic">
                            Solicitar memoria descriptiva
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Pie con CTA WhatsApp ── */}
        <div className="px-6 sm:px-8 py-5 bg-[#F7F4EE] border-t border-[#161513]/[0.09] flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <p className="font-body text-xs text-[#4E4A43] max-w-xl leading-relaxed">
            Por política de confidencialidad de{" "}
            <strong className="text-[#161513] font-medium">ALTUM SCI</strong>, los
            valores de cada propiedad se informan de forma privada con{" "}
            <span className="text-[#161513]">Estela Mari Rojas (Mat. 35 RP 2026)</span>.
          </p>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              track("whatsapp_click", { origen: "comparador_propiedades" })
            }
            className={`btn-shimmer-ink inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-[#F7F4EE] font-body text-[10.5px] font-medium tracking-[0.18em] uppercase text-center shrink-0 ${focusRing}`}
          >
            <span>Solicitar valores privados de esta selección por WhatsApp</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function ComparadorPropiedades({
  items,
  onRemove,
  onClear,
}: ComparadorPropiedadesProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) setOpen(false);
  }, [items.length]);

  if (items.length === 0) return null;

  const abrir = () => {
    track("compare_open", { cantidad: items.length });
    setOpen(true);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Barra de comparación de propiedades"
        className="fixed inset-x-3 bottom-20 lg:bottom-6 lg:left-6 lg:right-24 z-40 rounded-2xl bg-[#FCFBF8]/95 backdrop-blur-2xl text-[#161513] border border-[#161513]/15 shadow-2xl"
      >
        <div className="max-w-5xl mx-auto px-4 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 shrink-0">
            <span className="w-7 h-7 rounded-full bg-[#9A783C]/15 text-[#9A783C] flex items-center justify-center">
              <Scale className="w-3.5 h-3.5" />
            </span>
            <span className="font-body text-[#9A783C] text-[10px] tracking-[0.2em] uppercase font-semibold">
              Comparar ({items.length}/{MAX_COMPARE})
            </span>
          </div>

          <ul className="flex flex-wrap gap-2 flex-1 min-w-0">
            {items.map((p) => {
              const img = coverImage(p.imagenes);
              return (
                <li
                  key={p.id}
                  className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full bg-[#EFEAE0] border border-[#161513]/10 font-body text-xs text-[#161513] max-w-[14.5rem]"
                >
                  <span className="relative w-6 h-6 rounded-full overflow-hidden shrink-0 bg-[#E6DFD3]">
                    <Image
                      src={img}
                      alt=""
                      fill
                      sizes="24px"
                      className="object-cover"
                    />
                  </span>
                  <span className="truncate">{p.titulo}</span>
                  <button
                    type="button"
                    onClick={() => onRemove(p.id)}
                    aria-label={`Quitar ${p.titulo} del comparador`}
                    className={`p-0.5 text-[#5E584F] hover:text-[#9A783C] transition-colors ${focusRing}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClear}
              className={`px-3.5 py-2 rounded-full border border-[#161513]/15 font-body text-[10px] tracking-[0.18em] uppercase text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors ${focusRing}`}
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={abrir}
              className={`px-4 py-2 rounded-full bg-[#161513] text-[#FCFBF8] font-body text-[10px] font-semibold tracking-[0.2em] uppercase hover:bg-[#9A783C] transition-colors ${focusRing}`}
            >
              {items.length === 1 ? "Ver selección" : "Comparar lado a lado"}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <ModalComparativo
          items={items}
          onRemove={onRemove}
          onClear={onClear}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export default ComparadorPropiedades;
