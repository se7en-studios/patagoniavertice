"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  m,
  AnimatePresence,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";
import { ArrowUpRight } from "lucide-react";
import { SplitLineReveal, HairlineReveal } from "@/components/ui/LuxuryMotion";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { MagneticPull } from "@/components/ui/KineticCard3D";
import { RioNegroBlueprintRoute } from "@/components/ui/RioNegroBlueprintRoute";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { LUX_EASE } from "@/lib/animation-config";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { track } from "@/lib/analytics";
import type { StatManifiesto } from "@/lib/site-config-types";

interface ValorPilar {
  id: string;
  num: string;
  eyebrow: string;
  titulo: string;
  descripcion: string;
  breve: string;
  garantia: string;
  imagen: string;
  pie: string;
}

const PILARES: ValorPilar[] = [
  {
    id: "discrecion",
    num: "01",
    eyebrow: "Discreción",
    titulo: "Sin exposición masiva ni precios públicos",
    descripcion:
      "Operamos como oficina privada: valores reservados para entrevistas directas, compradores calificados antes de cada visita y cartera off-market en toda la Provincia de Río Negro.",
    breve:
      "Valores reservados y compradores calificados antes de cada visita.",
    garantia: "Su propiedad no circula en portales",
    imagen: "/luxury/private-salon.jpg",
    pie: "Oficina privada · Acceso bajo entrevista",
  },
  {
    id: "auditoria",
    num: "02",
    eyebrow: "Auditoría previa",
    titulo: "Certeza dominial antes de la primera visita",
    descripcion:
      "Cada propiedad se verifica antes de presentarse: escritura, planos, mensuras y libre deuda auditados personalmente por dirección colegiada (Mat. 35 RP 2026).",
    breve: "Escritura, planos, mensura y libre deuda revisados antes de mostrar.",
    garantia: "Cero sorpresas hasta la escritura",
    imagen: "/luxury/cipolletti-villa.jpg",
    pie: "Verificación dominial integral",
  },
  {
    id: "territorio",
    num: "03",
    eyebrow: "Territorio",
    titulo: "Especialistas exclusivos en Río Negro",
    descripcion:
      "Foco en Cipolletti, San Carlos de Bariloche, General Roca, Catriel y la costa atlántica. Valuaciones sobre escrituras reales, red local de escribanos y lectura fina de cada enclave.",
    breve: "Valuaciones sobre escrituras reales, del Alto Valle a la Cordillera.",
    garantia: "Precio de mercado real, no de portal",
    imagen: "/luxury/bariloche-estate.jpg",
    pie: "Provincia de Río Negro · Presencia territorial",
  },
  {
    id: "direccion",
    num: "04",
    eyebrow: "Trato directo",
    titulo: "Usted habla siempre con la titular",
    descripcion:
      "Sin rotación de agentes ni sub-franquicias. Estela Mari Rojas conduce cada etapa —de la entrevista inicial o recorrido remoto en vivo hasta la entrega de posesión.",
    breve: "Estela Mari Rojas conduce cada etapa, presencial o a distancia.",
    garantia: "Un único interlocutor matriculado",
    imagen: "/luxury/roca-chacra.jpg",
    pie: "Estela Mari Rojas · Mat. 35 RP 2026",
  },
];

const METRICAS_BASE = [
  { value: 100, prefix: "", suffix: "%", label: "Provincia de Río Negro" },
  { value: 12, prefix: "+", suffix: " años", label: "Práctica colegiada" },
  { value: 48, prefix: "", suffix: " hs", label: "Tasación firmada" },
  { value: 0, prefix: "", suffix: "", label: "Intermediarios" },
];

const DIFERENCIAL = [
  {
    eje: "Quién lo atiende",
    altum: "La titular matriculada, en cada etapa",
    convencional: "Agentes rotativos o sub-franquicias",
  },
  {
    eje: "Privacidad",
    altum: "Valores privados y compradores calificados",
    convencional: "Exposición masiva sin filtro previo",
  },
  {
    eje: "Seguridad legal",
    altum: "Auditoría dominial antes de la visita",
    convencional: "Revisión recién al momento de reservar",
  },
];

function parseStat(raw: string) {
  const match = raw.trim().match(/^([^0-9]*)(\d+)(.*)$/);
  if (!match) return { prefix: "", num: null as number | null, suffix: raw };
  return {
    prefix: match[1] || "",
    num: Number(match[2]),
    suffix: match[3] || "",
  };
}

function whatsappHref(tema: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola Estela (ALTUM SCI), quisiera agendar una entrevista privada sobre ${tema.toLowerCase()} en Río Negro.`,
  )}`;
}

/* ───────────────────────── Desktop · Scrollytelling ───────────────────────── */

/** Distancia (px) desde el borde superior a la que se ancla el panel (bajo la navbar). */
const STICKY_TOP = 112;

function PilaresScrolly() {
  const reduced = useSafeReducedMotion();
  const lenis = useSmoothScroll();
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const lastScrollIdx = useRef(0);

  // Progreso del tramo fijado: 0 cuando el panel se ancla, 1 cuando se libera.
  const progress = useMotionValue(0);
  const railFill = useSpring(progress, { stiffness: 120, damping: 28, mass: 0.4 });
  const { scrollY } = useScroll();

  const measure = useCallback(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    if (!track || !panel) return null;
    const rect = track.getBoundingClientRect();
    return { rect, travel: Math.max(1, rect.height - panel.offsetHeight) };
  }, []);

  useMotionValueEvent(scrollY, "change", () => {
    if (reduced) return;
    const mm = measure();
    if (!mm || mm.rect.height === 0) return;
    const v = Math.min(1, Math.max(0, (STICKY_TOP - mm.rect.top) / mm.travel));
    progress.set(v);
    const idx = Math.min(PILARES.length - 1, Math.floor(v * PILARES.length));
    if (idx !== lastScrollIdx.current) {
      lastScrollIdx.current = idx;
      setActive(idx);
    }
  });

  const goTo = useCallback(
    (idx: number) => {
      setActive(idx);
      const mm = measure();
      if (reduced || !mm) return;
      const target =
        window.scrollY +
        mm.rect.top -
        STICKY_TOP +
        ((idx + 0.5) / PILARES.length) * mm.travel;
      lastScrollIdx.current = idx;
      if (lenis) lenis.scrollTo(target, { duration: 1.1 });
      else window.scrollTo({ top: target, behavior: "smooth" });
    },
    [lenis, measure, reduced],
  );

  const current = PILARES[active];
  const fromLeft = active % 2 === 0;

  return (
    <div ref={trackRef} className="relative hidden lg:block mt-12">
      <div
        ref={panelRef}
        className={reduced ? "" : "sticky"}
        style={reduced ? undefined : { top: STICKY_TOP }}
      >
        <div className="grid w-full grid-cols-12 gap-12 items-center">
          {/* Índice editorial de pilares con riel de progreso */}
          <div className="col-span-5 relative">
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-px bg-[#161513]/[0.12]"
            />
            {!reduced && (
              <m.div
                aria-hidden="true"
                style={{ scaleY: railFill }}
                className="absolute left-0 top-0 bottom-0 w-px origin-top bg-[#9A783C] will-change-transform"
              />
            )}

            <ol className="space-y-1">
              {PILARES.map((pilar, idx) => {
                const isActive = idx === active;
                return (
                  <li key={pilar.id}>
                    <button
                      type="button"
                      onClick={() => goTo(idx)}
                      onMouseEnter={() => setActive(idx)}
                      aria-current={isActive ? "step" : undefined}
                      className="group relative w-full text-left py-4 pl-7 pr-2 flex items-start justify-between gap-4"
                    >
                      {isActive && (
                        <m.span
                          layoutId="propuesta-hairline"
                          aria-hidden="true"
                          className="absolute -left-[1px] top-3 bottom-3 w-[3px] rounded-full bg-[#9A783C]"
                          transition={{ duration: 0.5, ease: LUX_EASE }}
                        />
                      )}
                      <div>
                        <span
                          className={`block font-mono text-[11px] tracking-[0.2em] mb-1.5 transition-colors duration-500 ${
                            isActive ? "text-[#7D5E29]" : "text-[#5E584F]"
                          }`}
                        >
                          {pilar.num} · {pilar.eyebrow.toUpperCase()}
                        </span>
                        <h3
                          className={`font-display text-[1.6rem] leading-[1.15] transition-colors duration-500 ${
                            isActive
                              ? "text-[#161513]"
                              : "text-[#161513]/55 group-hover:text-[#161513]/80"
                          }`}
                        >
                          {pilar.titulo}
                        </h3>
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ${
                            isActive
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <p className="overflow-hidden font-body text-[13px] font-medium uppercase tracking-[0.16em] text-[#7D5E29] pt-2">
                            ✦ {pilar.garantia}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 mt-1 transition-all duration-500 ${
                          isActive
                            ? "text-[#7D5E29] translate-x-0.5 -translate-y-0.5"
                            : "text-[#161513]/20 group-hover:text-[#7D5E29]"
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Escenario fijo con entradas laterales alternadas (clip-path) */}
          <div className="col-span-7">
            <div
              data-cursor="OFICINA PRIVADA"
              className="relative aspect-[16/10] max-h-[52vh] w-full rounded-2xl overflow-hidden bg-[#E5DEC9] border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.25)]"
            >
              <AnimatePresence initial={false}>
                <m.div
                  key={current.id}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : {
                          clipPath: fromLeft
                            ? "inset(0% 100% 0% 0%)"
                            : "inset(0% 0% 0% 100%)",
                          zIndex: 2,
                        }
                  }
                  animate={
                    reduced
                      ? { opacity: 1 }
                      : { clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 }
                  }
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { zIndex: 1, x: fromLeft ? "6%" : "-6%" }
                  }
                  transition={{ duration: reduced ? 0.2 : 0.95, ease: LUX_EASE }}
                  className="absolute inset-0 will-change-[clip-path,transform]"
                >
                  <m.div
                    initial={reduced ? false : { scale: 1.12, x: fromLeft ? "-4%" : "4%" }}
                    animate={{ scale: 1, x: "0%" }}
                    transition={{ duration: 1.3, ease: LUX_EASE }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={current.imagen}
                      alt={current.titulo}
                      fill
                      sizes="(min-width: 1280px) 720px, 58vw"
                      placeholder="blur"
                      blurDataURL={LUXURY_BLUR_DATA_URL}
                      className="object-cover"
                    />
                  </m.div>
                </m.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 z-[3] h-28 bg-gradient-to-t from-[#161513]/75 via-[#161513]/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-5 right-5 z-[4] flex items-center justify-between">
                <span className="font-body text-[11px] uppercase tracking-[0.2em] text-[#F7F4EE]">
                  {current.pie}
                </span>
                <span className="font-mono text-xs text-[#DFC27D]">
                  {current.num} / 0{PILARES.length}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between gap-8 min-h-[104px]">
              <AnimatePresence mode="wait" initial={false}>
                <m.p
                  key={current.id}
                  initial={{ opacity: 0, x: fromLeft ? -18 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: fromLeft ? 12 : -12 }}
                  transition={{ duration: 0.45, ease: LUX_EASE }}
                  className="max-w-xl font-body text-[15px] text-[#4E4A43] leading-relaxed"
                >
                  {current.descripcion}
                </m.p>
              </AnimatePresence>

              <MagneticPull className="shrink-0">
                <a
                  href={whatsappHref(current.eyebrow)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    track("whatsapp_click", {
                      origen: "propuesta",
                      pilar: current.id,
                    })
                  }
                  className="lux-btn lux-btn-ink !h-11 !pl-5 !pr-2"
                >
                  <span className="rd-roll">
                    <span>Entrevista privada</span>
                    <span aria-hidden="true">Entrevista privada</span>
                  </span>
                  <span className="rd-btn__icon !w-7 !h-7">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              </MagneticPull>
            </div>
          </div>
        </div>
      </div>
      {/* Recorrido de scroll durante el cual el panel permanece fijo */}
      {!reduced && <div aria-hidden="true" className="h-[130vh]" />}
    </div>
  );
}

/* ───────────────────────── Mobile · Carrusel snap ───────────────────────── */

function PilaresCarrusel() {
  const railRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  const onScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (el.scrollLeft >= max - 4) {
      setIdx(PILARES.length - 1);
      return;
    }
    const first = el.children[0] as HTMLElement | undefined;
    const second = el.children[1] as HTMLElement | undefined;
    if (!first || !second) return;
    const step = second.offsetLeft - first.offsetLeft;
    setIdx(Math.min(PILARES.length - 1, Math.round(el.scrollLeft / step)));
  };

  const goTo = (i: number) => {
    const el = railRef.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    const first = el.children[0] as HTMLElement;
    el.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: "smooth" });
  };

  return (
    <div className="lg:hidden">
      <div
        ref={railRef}
        onScroll={onScroll}
        role="region"
        aria-roledescription="carrusel"
        tabIndex={0}
        aria-label="Cuatro motivos para elegir ALTUM SCI"
        className="relative -mx-6 sm:-mx-8 px-6 sm:px-8 scroll-px-6 sm:scroll-px-8 flex gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain pb-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7D5E29] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {PILARES.map((pilar) => (
          <article
            key={pilar.id}
            className="snap-start shrink-0 w-[84vw] sm:w-[58vw] rounded-2xl overflow-hidden bg-[#FCFBF8] border border-[#161513]/[0.08] shadow-[0_18px_40px_-30px_rgba(22,21,19,0.35)]"
          >
            <div className="relative aspect-[16/10] bg-[#E5DEC9]">
              <Image
                src={pilar.imagen}
                alt={pilar.titulo}
                fill
                sizes="(max-width: 640px) 84vw, 58vw"
                placeholder="blur"
                blurDataURL={LUXURY_BLUR_DATA_URL}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/55 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-4 font-display text-[2.1rem] leading-none text-[#F7F4EE]">
                {pilar.num}
              </span>
              <span className="absolute bottom-4 right-4 font-body text-[11px] uppercase tracking-[0.18em] text-[#DFC27D]">
                {pilar.eyebrow}
              </span>
            </div>
            <div className="px-5 pt-4 pb-5">
              <h3 className="font-display text-[1.45rem] leading-[1.15] text-[#161513]">
                {pilar.titulo}
              </h3>
              <p className="mt-2 font-body text-[15px] leading-[1.5] text-[#4E4A43]">
                {pilar.breve}
              </p>
              <p className="mt-3 font-body text-[13px] font-medium text-[#7D5E29]">
                ✦ {pilar.garantia}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Indicador de progreso segmentado (zonas táctiles de 44px) */}
      <div className="mt-2 flex items-center gap-4">
        <div className="flex flex-1 gap-1.5">
          {PILARES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver motivo ${p.num}: ${p.eyebrow}`}
              aria-current={i === idx ? "true" : undefined}
              className="h-11 flex-1 flex items-center"
            >
              <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-[#161513]/[0.12]">
                <span
                  className={`absolute inset-0 origin-left bg-[#9A783C] transition-transform duration-500 ${
                    i <= idx ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-[#5E584F] tabular-nums">
          {PILARES[idx].num} / 0{PILARES.length}
        </span>
      </div>
    </div>
  );
}

/* ───────────────────────── Comparativa ───────────────────────── */

function ComparativaFila({
  row,
  idx,
}: {
  row: (typeof DIFERENCIAL)[number];
  idx: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 98%", "start 62%"],
  });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });
  // Toda la fila entra desde un mismo lado (alternando por fila); las columnas
  // se abren en abanico para no superponerse durante el recorrido.
  const sign = idx % 2 === 0 ? -1 : 1;
  const d = 150;
  const xEje = useTransform(p, [0, 1], [sign * d * (sign < 0 ? 1 : 0.7), 0]);
  const x = useTransform(p, [0, 1], [sign * d * 0.85, 0]);
  const xOpp = useTransform(p, [0, 1], [sign * d * (sign < 0 ? 0.7 : 1), 0]);
  const opacity = useTransform(p, [0, 0.7], [0, 1]);
  const line = useTransform(p, [0.2, 1], [0, 1]);

  return (
    <div ref={ref} className="relative">
      <div className="grid grid-cols-12 gap-6 py-5 items-center">
        <m.div
          style={reduced ? undefined : { x: xEje, opacity }}
          className="col-span-3 font-body text-[12px] font-medium uppercase tracking-[0.2em] text-[#5E584F] will-change-transform"
        >
          {row.eje}
        </m.div>
        <m.div
          style={reduced ? undefined : { x, opacity }}
          className="col-span-5 font-display text-[1.45rem] leading-snug text-[#161513] flex items-center gap-3 will-change-transform"
        >
          <span className="text-[#7D5E29] text-sm">✦</span>
          <span>{row.altum}</span>
        </m.div>
        <m.div
          style={reduced ? undefined : { x: xOpp, opacity }}
          className="col-span-4 font-body text-sm text-[#5E584F] line-through decoration-[#161513]/25 will-change-transform"
        >
          {row.convencional}
        </m.div>
      </div>
      <m.div
        aria-hidden="true"
        style={reduced ? undefined : { scaleX: line }}
        className={`absolute bottom-0 inset-x-0 h-px bg-[#161513]/[0.1] ${
          sign < 0 ? "origin-left" : "origin-right"
        }`}
      />
    </div>
  );
}

/* ───────────────────────── Sección ───────────────────────── */

export default function PropuestaValor({
  statsCustom,
}: {
  statsCustom?: StatManifiesto[];
}) {
  const cleanStats = (statsCustom ?? []).filter((s) => {
    const t = `${s.valor} ${s.etiqueta} ${s.detalle}`.toLowerCase();
    return (
      !t.includes("neuqu") &&
      !t.includes("menuco") &&
      !t.includes("usd") &&
      !t.includes("lago")
    );
  });

  const metricas =
    cleanStats.length >= 4
      ? cleanStats.slice(0, 4).map((s) => {
          const parsed = parseStat(s.valor);
          return {
            value: parsed.num,
            raw: s.valor,
            prefix: parsed.prefix,
            suffix: parsed.suffix,
            label: s.etiqueta,
          };
        })
      : METRICAS_BASE.map((mt) => ({
          ...mt,
          raw: `${mt.prefix}${mt.value}${mt.suffix}`,
        }));

  return (
    <section
      id="sec-propuesta"
      className="relative bg-[#EFEAE0] text-[#161513] overflow-x-clip"
    >
      <PatagoniaTopographyCanvas variant="light" className="opacity-55" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 lg:py-28">
        {/* Tesis central */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-3 lg:mb-4">
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[11px] text-[#7D5E29]">
                Por qué ALTUM
              </span>
            </div>
            <h2
              className="lux-display text-[#161513]"
              style={{ fontSize: "clamp(2.05rem, 4.4vw, 3.9rem)" }}
            >
              <SplitLineReveal>No gestionamos volumen.</SplitLineReveal>
              <SplitLineReveal delay={0.1}>
                Representamos{" "}
                <em className="rd-serif text-[#9A783C]">patrimonio.</em>
              </SplitLineReveal>
            </h2>
          </div>

          <p className="lg:col-span-4 font-body text-[15px] text-[#4E4A43] leading-relaxed">
            Oficina inmobiliaria privada en Río Negro: discreción, auditoría
            legal previa y trato directo con su titular.
          </p>
        </div>

        <HairlineReveal variant="light" className="mt-6 mb-6 lg:mt-12 lg:mb-0" />

        {/* Pilares: scrollytelling (desktop) · carrusel (mobile) */}
        <PilaresScrolly />
        <PilaresCarrusel />

        {/* Trazado territorial (sólo desktop) */}
        <div className="hidden lg:block mt-16">
          <RioNegroBlueprintRoute
            variant="light"
            onSelectEnclave={(_, enclave) => {
              const idMap: Record<string, string> = {
                "01": "cipolletti",
                "02": "general-roca",
                "03": "catriel",
                "04": "bariloche",
              };
              const zonaId = idMap[enclave.code] ?? "cipolletti";
              window.dispatchEvent(
                new CustomEvent("altum:select-zona", { detail: { zonaId } }),
              );
            }}
          />
        </div>

        {/* Cifras clave · 2×2 en mobile, 4 en línea en desktop */}
        <div className="mt-6 lg:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-[#161513]/[0.08] bg-[#161513]/[0.08]">
          {metricas.map((mt, i) => (
            <div
              key={i}
              className="bg-[#FCFBF8]/90 py-3.5 px-3 lg:py-7 lg:px-5 text-center"
            >
              <div className="lux-metric text-[#9A783C] text-[1.85rem] leading-none lg:text-[2.75rem]">
                {mt.value !== null ? (
                  <AnimatedNumber
                    value={mt.value}
                    prefix={mt.prefix}
                    suffix={mt.suffix}
                  />
                ) : (
                  mt.raw
                )}
              </div>
              <p className="font-body text-[12px] lg:text-[11px] font-medium uppercase tracking-[0.14em] lg:tracking-[0.2em] text-[#4E4A43] mt-2 lg:mt-2.5">
                {mt.label}
              </p>
            </div>
          ))}
        </div>

        {/* Comparativa ALTUM vs. modelo tradicional */}
        <div className="mt-8 lg:mt-16">
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <h3 className="font-display text-[1.5rem] lg:text-[2rem] leading-tight text-[#161513]">
              ALTUM <span className="text-[#5E584F]/80">vs.</span>{" "}
              <em className="rd-serif text-[#5E584F]">lo tradicional</em>
            </h3>
            <Link
              href="/servicios"
              className="hidden lg:inline-flex shrink-0 items-center min-h-[44px] font-body text-[12px] font-medium uppercase tracking-[0.18em] text-[#7D5E29] hover:text-[#161513] transition-colors"
            >
              Metodología →
            </Link>
          </div>

          {/* Mobile: pares compactos */}
          <ul className="lg:hidden divide-y divide-[#161513]/[0.09] border-y border-[#161513]/[0.09]">
            {DIFERENCIAL.map((row) => (
              <li key={row.eje} className="py-3">
                <span className="sr-only">{row.eje}: </span>
                <p className="flex gap-2 font-body text-[15px] font-medium leading-snug text-[#161513]">
                  <span className="text-[#7D5E29]" aria-hidden="true">
                    ✦
                  </span>
                  <span>
                    <span className="sr-only">ALTUM: </span>
                    {row.altum}
                  </span>
                </p>
                <p className="mt-0.5 pl-[1.35rem] font-body text-[13.5px] leading-snug text-[#5E584F] line-through decoration-[#161513]/25">
                  <span className="sr-only">Modelo tradicional: </span>
                  {row.convencional}
                </p>
              </li>
            ))}
          </ul>

          {/* Desktop: filas que convergen desde lados opuestos */}
          <div className="hidden lg:block border-t border-[#161513]/[0.1]">
            <div className="grid grid-cols-12 gap-6 pt-3 pb-1 font-body text-[11px] font-medium uppercase tracking-[0.22em] text-[#5E584F]">
              <div className="col-span-3">Criterio</div>
              <div className="col-span-5 text-[#7D5E29]">ALTUM SCI</div>
              <div className="col-span-4">Modelo tradicional</div>
            </div>
            {DIFERENCIAL.map((row, idx) => (
              <ComparativaFila key={row.eje} row={row} idx={idx} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
