"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  m,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { SplitLineReveal } from "@/components/ui/LuxuryMotion";
import { KineticCard3D } from "@/components/ui/KineticCard3D";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { ConciergeMode } from "@/components/marketing/FloatingDock";

type Accion =
  | { kind: "link"; href: string; label: string }
  | { kind: "concierge"; mode: ConciergeMode; label: string };

interface Camino {
  id: "vender" | "comprar" | "tasar";
  num: string;
  publico: string;
  titulo: string;
  clave: string;
  promesa: string;
  beneficios: [string, string, string];
  idealSi: string;
  primaria: Accion;
  secundaria: Accion;
}

const CAMINOS: Camino[] = [
  {
    id: "vender",
    num: "01",
    publico: "Propietarios",
    titulo: "Vender",
    clave: "con reserva",
    promesa:
      "Su propiedad llega sólo a compradores calificados, sin carteles ni portales masivos.",
    beneficios: [
      "Valor reservado: se comparte en entrevista, nunca en público.",
      "Auditoría documental previa: escritura, planos y libre deuda.",
      "Acompañamiento personal de la martillera hasta la escritura.",
    ],
    idealSi: "quiere vender sin exponer su patrimonio ni abrir la puerta a cualquiera.",
    primaria: { kind: "concierge", mode: "vender", label: "Quiero vender" },
    secundaria: { kind: "link", href: "/contacto", label: "Coordinar entrevista" },
  },
  {
    id: "comprar",
    num: "02",
    publico: "Compradores e inversores",
    titulo: "Comprar",
    clave: "o invertir",
    promesa:
      "Acceso a una cartera privada en Río Negro, con cada propiedad verificada antes de su visita.",
    beneficios: [
      "Cartera privada, incluidas oportunidades off-market.",
      "Verificación legal completa antes de la primera visita.",
      "Recorridas en vivo a distancia, desde cualquier ciudad.",
    ],
    idealSi: "busca residencia o inversión en Río Negro y valora su tiempo.",
    primaria: { kind: "link", href: "/proyectos", label: "Ver cartera" },
    secundaria: { kind: "concierge", mode: "adquirir", label: "Pedir acceso privado" },
  },
  {
    id: "tasar",
    num: "03",
    publico: "Tasaciones",
    titulo: "Tasar",
    clave: "con firma oficial",
    promesa:
      "Tasación oficial firmada por martillera colegiada, entregada en 48 hs.",
    beneficios: [
      "Válida para sucesiones, bancos, divorcios y venta.",
      "Valores de escrituras reales de la zona, no de avisos.",
      "Firma de Estela Mari Rojas, Mat.\u00A035\u00A0RP\u00A02026.",
    ],
    idealSi: "necesita un valor con respaldo legal para un trámite o una decisión.",
    primaria: { kind: "link", href: "/tasaciones", label: "Solicitar tasación" },
    secundaria: { kind: "concierge", mode: "tasacion", label: "Consulta rápida" },
  },
];

function abrirConcierge(mode: ConciergeMode) {
  window.dispatchEvent(
    new CustomEvent("altum:open-concierge", { detail: { mode } }),
  );
}

function AccionPrimaria({ accion, camino }: { accion: Accion; camino: string }) {
  const content = (
    <>
      <span className="rd-roll">
        <span>{accion.label}</span>
        <span aria-hidden="true">{accion.label}</span>
      </span>
      <span className="rd-btn__icon !h-8 !w-8">
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
      </span>
    </>
  );
  const className =
    "lux-btn lux-btn-ink !h-11 !pl-5 !pr-1.5 w-full justify-between sm:w-auto";
  const onTrack = () =>
    track("cta_click", { seccion: "caminos", camino, accion: accion.label });

  if (accion.kind === "link") {
    return (
      <Link href={accion.href} className={className} onClick={onTrack}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onTrack();
        abrirConcierge(accion.mode);
      }}
    >
      {content}
    </button>
  );
}

function AccionSecundaria({ accion, camino }: { accion: Accion; camino: string }) {
  const className =
    "group/sec inline-flex min-h-11 items-center gap-2 font-body text-[13px] font-semibold text-[#161513] underline decoration-[#9A783C]/40 underline-offset-[6px] transition-colors hover:text-[#9A783C] hover:decoration-[#9A783C]";
  const onTrack = () =>
    track("cta_click", { seccion: "caminos", camino, accion: accion.label });
  const inner = (
    <>
      {accion.label}
      <ArrowUpRight
        className="h-3.5 w-3.5 text-[#9A783C] transition-transform duration-500 group-hover/sec:-translate-y-0.5 group-hover/sec:translate-x-0.5"
        strokeWidth={1.6}
      />
    </>
  );
  if (accion.kind === "link") {
    return (
      <Link href={accion.href} className={className} onClick={onTrack}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onTrack();
        abrirConcierge(accion.mode);
      }}
    >
      {inner}
    </button>
  );
}

function CaminoCard({ camino }: { camino: Camino }) {
  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] lux-light-surface lux-light-surface-hover p-6 sm:p-7 lg:p-8"
      aria-labelledby={`camino-${camino.id}`}
    >
      {/* Brillo superior bronce al hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-transparent via-[#9A783C]/70 to-transparent transition-transform duration-700 group-hover:scale-x-100"
      />

      <div className="flex items-baseline justify-between gap-4">
        <span className="lux-metric text-[2.1rem] text-[#9A783C] lg:text-[2.6rem]">
          {camino.num}
        </span>
        <span className="lux-eyebrow text-right text-[10px] text-[#5E584F]">
          {camino.publico}
        </span>
      </div>

      <h3
        id={`camino-${camino.id}`}
        className="lux-display mt-3 text-[2rem] text-[#161513] lg:mt-5 lg:text-[2.5rem]"
      >
        {camino.titulo}{" "}
        <em className="rd-serif text-[#9A783C]">{camino.clave}</em>
      </h3>

      <p className="mt-3 font-body text-[15px] leading-[1.55] text-[#4E4A43]">
        {camino.promesa}
      </p>

      <ul className="mt-5 space-y-2.5 border-t border-[#161513]/[0.08] pt-5">
        {camino.beneficios.map((b) => (
          <li
            key={b}
            className="flex gap-3 font-body text-[15px] leading-[1.45] text-[#161513] lg:text-[14.5px]"
          >
            <span className="mt-[3px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#9A783C]/[0.12] text-[#9A783C]">
              <Check className="h-3 w-3" strokeWidth={2.2} />
            </span>
            {b}
          </li>
        ))}
      </ul>

      <p className="mt-5 rounded-2xl bg-[#EFEAE0]/70 px-4 py-3 font-body text-[14px] leading-[1.5] text-[#4E4A43]">
        <span className="font-semibold text-[#161513]">Ideal si </span>
        {camino.idealSi}
      </p>

      <div className="mt-auto flex flex-col gap-1 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 lg:flex-col lg:items-start xl:flex-row xl:items-center">
        <AccionPrimaria accion={camino.primaria} camino={camino.id} />
        <AccionSecundaria accion={camino.secundaria} camino={camino.id} />
      </div>
    </article>
  );
}

/** Tarjeta desktop que converge desde izquierda / abajo / derecha ligada al scroll. */
function TarjetaConvergente({
  camino,
  index,
  progress,
  enabled,
}: {
  camino: Camino;
  index: number;
  progress: MotionValue<number>;
  enabled: boolean;
}) {
  const fromX = index === 0 ? -160 : index === 2 ? 160 : 0;
  const fromY = index === 1 ? 140 : 48;
  const fromRotate = index === 0 ? -3.5 : index === 2 ? 3.5 : 0;

  const x = useTransform(progress, [0, 1], [fromX, 0]);
  const y = useTransform(progress, [0, 1], [fromY, 0]);
  const rotate = useTransform(progress, [0, 1], [fromRotate, 0]);
  const opacity = useTransform(progress, [0, 0.55, 1], [0.15, 0.85, 1]);

  return (
    <m.div
      style={{ x, y, rotate, opacity }}
      className={cn(
        "h-full w-[84vw] max-w-[400px] shrink-0 snap-start sm:w-[60vw] lg:w-auto lg:max-w-none",
        // La convergencia sólo aplica en desktop; en el carrusel mobile se neutraliza.
        enabled
          ? "max-lg:![transform:none] max-lg:!opacity-100 lg:will-change-transform"
          : "![transform:none] !opacity-100",
      )}
    >
      <KineticCard3D className="h-full rounded-[22px]" maxTilt={3}>
        <CaminoCard camino={camino} />
      </KineticCard3D>
    </m.div>
  );
}

export default function CaminosValor() {
  const reduced = useSafeReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);

  const { scrollYProgress } = useScroll({
    target: scrollerRef,
    offset: ["start end", "start 0.38"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });

  // Mobile: el carrusel entero se desliza desde la derecha al entrar.
  const trackX = useTransform(progress, [0, 1], [72, 0]);
  const trackOpacity = useTransform(progress, [0, 0.6, 1], [0.2, 0.9, 1]);

  // Indicador de progreso del carrusel (mobile)
  const [barra, setBarra] = useState(1 / CAMINOS.length);
  const onScroller = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const ratio = max > 0 ? el.scrollLeft / max : 0;
    setBarra(1 / CAMINOS.length + ratio * (1 - 1 / CAMINOS.length));
    setActive(Math.round(ratio * (CAMINOS.length - 1)));
    if (el.scrollLeft > 8) setTouched(true);
  };

  const irA = (i: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.children[i] as HTMLElement | undefined;
    if (!card) return;
    el.scrollTo({
      left: card.offsetLeft - el.offsetLeft - 20,
      behavior: reduced ? "auto" : "smooth",
    });
  };


  return (
    <section
      id="sec-caminos"
      aria-labelledby="caminos-titulo"
      className="relative overflow-hidden border-t border-[#161513]/[0.06] bg-[#FCFBF8] text-[#161513]"
    >
      {/* Halo cálido de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(223,194,125,0.16),transparent)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-28">
        <header className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <div className="mb-3 flex items-center gap-3 lg:mb-4">
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                Qué hacemos
              </span>
            </div>
            <h2
              id="caminos-titulo"
              className="lux-display text-[#161513]"
              style={{ fontSize: "clamp(2.15rem, 4.6vw, 4.1rem)" }}
            >
              <SplitLineReveal>Tres caminos,</SplitLineReveal>
              <SplitLineReveal delay={0.1}>
                <em className="rd-serif text-[#9A783C]">
                  una sola firma responsable.
                </em>
              </SplitLineReveal>
            </h2>
          </div>
          <p className="font-body text-[15px] leading-relaxed text-[#4E4A43] lg:col-span-4 lg:pb-2">
            Vender, comprar o tasar en Río Negro con la misma martillera
            colegiada de principio a fin. Elija su camino.
          </p>
        </header>

        <m.div
          style={{ x: trackX, opacity: trackOpacity }}
          className={cn(
            "mt-8 lg:mt-14",
            // En desktop la pista queda fija: convergen las tarjetas.
            reduced
              ? "![transform:none] !opacity-100"
              : "max-lg:will-change-transform lg:![transform:none] lg:!opacity-100",
          )}
        >
          <div
            ref={scrollerRef}
            onScroll={onScroller}
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            {CAMINOS.map((c, i) => (
              <TarjetaConvergente
                key={c.id}
                camino={c}
                index={i}
                progress={progress}
                enabled={!reduced}
              />
            ))}
          </div>
        </m.div>

        {/* Indicador del carrusel (mobile / tablet) */}
        <div className="mt-4 lg:hidden">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#161513]/[0.08]">
            <div
              className="h-full origin-left rounded-full bg-[#9A783C] transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${barra})` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between">
            <div className="flex" role="tablist" aria-label="Caminos">
              {CAMINOS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active === i}
                  onClick={() => irA(i)}
                  className={cn(
                    "min-h-11 px-2.5 font-body text-[13px] font-semibold transition-colors first:pl-0",
                    active === i ? "text-[#161513]" : "text-[#5E584F]/70",
                  )}
                >
                  {c.titulo}
                </button>
              ))}
            </div>
            <span
              aria-hidden="true"
              className={cn(
                "font-body text-[12px] font-medium text-[#9A783C] transition-opacity duration-500",
                touched ? "opacity-0" : "opacity-100",
              )}
            >
              Deslizá →
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
