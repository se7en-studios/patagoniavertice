"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  SplitLineReveal,
  HairlineReveal,
  ScrollLateralGlide,
  KineticTypoRibbon,
} from "@/components/ui/LuxuryMotion";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";
import { GsapApertureReveal } from "@/components/ui/GsapApertureReveal";
import { RioNegroBlueprintRoute } from "@/components/ui/RioNegroBlueprintRoute";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { AuraSpotlightCard } from "@/components/ui/AuraSpotlightCard";
import { LUX_EASE } from "@/lib/animation-config";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import type { StatManifiesto } from "@/lib/site-config-types";

const RIBBON_TOP = [
  "ALTUM SCI",
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
];

const RIBBON_BOTTOM = [
  "Provincia de Río Negro",
  "Patrimonio Reservado",
  "Auditoría Dominial",
  "Firma Colegiada · Mat. 35 RP",
];

interface ValorPilar {
  id: string;
  num: string;
  eyebrow: string;
  titulo: string;
  descripcion: string;
  garantia: string;
  imagen: string;
  pie: string;
}

const PILARES: ValorPilar[] = [
  {
    id: "discrecion",
    num: "01",
    eyebrow: "Discreción Patrimonial",
    titulo: "Sin exposición masiva ni precios públicos",
    descripcion:
      "Operamos bajo estándar de oficina privada: valores reservados para entrevistas directas, compradores previamente calificados y cartera off-market en toda la Provincia de Río Negro.",
    garantia: "Reserva absoluta para propietarios e inversores",
    imagen: "/luxury/private-salon.jpg",
    pie: "Private Office · Acceso bajo entrevista",
  },
  {
    id: "auditoria",
    num: "02",
    eyebrow: "Auditoría Jurídica Previa",
    titulo: "Certeza dominial antes de la primera visita",
    descripcion:
      "Cada propiedad se verifica antes de presentarse: escritura, planos, mensuras y libre deuda auditados personalmente por dirección colegiada (Mat. 35 RP 2026).",
    garantia: "Cero sorpresas jurídicas hasta la escritura",
    imagen: "/luxury/cipolletti-villa.jpg",
    pie: "Estándar ALTUM · Verificación previa integral",
  },
  {
    id: "territorio",
    num: "03",
    eyebrow: "Dominio Provincial",
    titulo: "Especialización exclusiva en Río Negro",
    descripcion:
      "Foco dedicado en Cipolletti, San Carlos de Bariloche, General Roca y Catriel. Valuaciones basadas en escrituras reales, red local de escribanos y lectura fina de cada enclave.",
    garantia: "Del Alto Valle a la Cordillera rionegrina",
    imagen: "/luxury/bariloche-estate.jpg",
    pie: "Provincia de Río Negro · Presencia territorial",
  },
  {
    id: "direccion",
    num: "04",
    eyebrow: "Dirección Titular Directa",
    titulo: "Trato personal con la titular, presencial o remoto",
    descripcion:
      "Sin rotación de agentes ni sub-franquicias. Estela Mari Rojas conduce cada etapa —desde la entrevista inicial o recorrido remoto en vivo hasta la entrega de posesión.",
    garantia: "Interlocución única con firma matriculada",
    imagen: "/luxury/roca-chacra.jpg",
    pie: "Estela Mari Rojas · Mat. 35 RP 2026",
  },
];

const METRICAS_BASE = [
  { value: 100, prefix: "", suffix: "%", label: "Provincia de Río Negro" },
  { value: 12, prefix: "+", suffix: " años", label: "Práctica Colegiada" },
  { value: 48, prefix: "", suffix: " hs", label: "Dictamen Pericial" },
  { value: 0, prefix: "", suffix: "", label: "Intermediarios · Trato Directo" },
];

const DIFERENCIAL_MINIMAL = [
  {
    eje: "Dirección",
    altum: "Titular matriculada en cada etapa (Mat. 35 RP)",
    convencional: "Agentes rotativos o sub-franquicias",
  },
  {
    eje: "Privacidad",
    altum: "Valores privados y compradores calificados",
    convencional: "Exposición masiva sin filtro previo",
  },
  {
    eje: "Seguridad Legal",
    altum: "Auditoría dominial previa a la visita",
    convencional: "Revisión recién al momento de reservar",
  },
];

function parseStat(raw: string) {
  const m = raw.trim().match(/^([^0-9]*)(\d+)(.*)$/);
  if (!m) return { prefix: "", num: null as number | null, suffix: raw };
  return { prefix: m[1] || "", num: Number(m[2]), suffix: m[3] || "" };
}

export default function PropuestaValor({
  statsCustom,
}: {
  statsCustom?: StatManifiesto[];
}) {
  const [activeId, setActiveId] = useState(PILARES[0].id);
  const current = PILARES.find((p) => p.id === activeId) ?? PILARES[0];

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
      : METRICAS_BASE.map((m) => ({
          ...m,
          raw: `${m.prefix}${m.value}${m.suffix}`,
        }));

  return (
    <section
      id="sec-propuesta"
      className="relative bg-[#EFEAE0] text-[#161513] overflow-hidden"
    >
      {/* Topografía patagónica interactiva sutil */}
      <PatagoniaTopographyCanvas variant="light" className="opacity-55" />

      {/* Banda tipográfica cinética en direcciones opuestas impulsada por el scroll */}
      <KineticTypoRibbon
        variant="light"
        topWords={RIBBON_TOP}
        bottomWords={RIBBON_BOTTOM}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 lg:py-28">
        {/* Cabecera Minimalista · Tesis Central de ALTUM SCI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                Propuesta de Valor · Private Real Estate Office
              </span>
            </div>
            <h2
              className="lux-display text-[#161513]"
              style={{ fontSize: "clamp(2.35rem, 4.4vw, 3.9rem)" }}
            >
              <SplitLineReveal>No gestionamos volumen.</SplitLineReveal>
              <SplitLineReveal delay={0.1}>
                Representamos{" "}
                <em className="rd-serif text-[#9A783C]">patrimonio.</em>
              </SplitLineReveal>
            </h2>
          </div>

          <p className="lg:col-span-4 font-body text-sm lg:text-[15px] text-[#4E4A43] leading-relaxed font-normal">
            Una oficina inmobiliaria privada en la Provincia de Río Negro:
            discreción absoluta, auditoría legal previa y dirección directa de
            su titular.
          </p>
        </div>

        <HairlineReveal variant="light" className="mb-12" />

        {/* Escenario Minimalista en 2 Columnas con Convergencia Lateral al Scroll */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-14">
          {/* Lista Editorial de 4 Pilares (Izquierda) */}
          <ScrollLateralGlide
            direction="left"
            distance={42}
            className="lg:col-span-5"
          >
            <div className="divide-y divide-[#161513]/[0.1] border-y border-[#161513]/[0.1]">
              {PILARES.map((pilar) => {
                const isActive = pilar.id === activeId;
                return (
                  <button
                    key={pilar.id}
                    type="button"
                    onClick={() => setActiveId(pilar.id)}
                    onMouseEnter={() => setActiveId(pilar.id)}
                    className="group relative w-full text-left py-5 sm:py-6 flex items-start justify-between gap-4 transition-colors duration-400"
                  >
                    {isActive && (
                      <m.span
                        layoutId="propuesta-hairline"
                        className="absolute left-0 top-3 bottom-3 w-[2px] bg-[#9A783C]"
                        transition={{ duration: 0.5, ease: LUX_EASE }}
                      />
                    )}
                    <div
                      className={`transition-all duration-400 ${
                        isActive ? "pl-5" : "pl-1 group-hover:pl-3"
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] tracking-[0.22em] mb-1.5 ${
                          isActive ? "text-[#9A783C]" : "text-[#5E584F]"
                        }`}
                      >
                        {pilar.num} · {pilar.eyebrow.toUpperCase()}
                      </span>
                      <h3
                        className={`font-display text-xl sm:text-[1.45rem] leading-snug transition-colors duration-400 ${
                          isActive
                            ? "text-[#161513]"
                            : "text-[#161513]/45 group-hover:text-[#161513]/85"
                        }`}
                      >
                        {pilar.titulo}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 mt-1 transition-all duration-400 ${
                        isActive
                          ? "text-[#9A783C] translate-x-0.5 -translate-y-0.5"
                          : "text-[#161513]/25 group-hover:text-[#9A783C]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </ScrollLateralGlide>

          {/* Escenario Visual con Apertura GSAP ScrollTrigger + Tilt 3D (Derecha) */}
          <div className="lg:col-span-7 space-y-6">
            <GsapApertureReveal direction="right">
              <KineticCard3D maxTilt={3} className="rounded-2xl">
                <div
                  data-cursor="PRIVATE OFFICE"
                  className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-[#E5DEC9] border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.22)]"
                >
                  <AnimatePresence mode="wait">
                    <m.div
                      key={current.id}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.01 }}
                      transition={{ duration: 0.75, ease: LUX_EASE }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={current.imagen}
                        alt={current.titulo}
                        fill
                        sizes="(max-width: 1024px) 100vw, 720px"
                        className="object-cover"
                      />
                    </m.div>
                  </AnimatePresence>
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#161513]/75 via-[#161513]/25 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
                    <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F7F4EE]">
                      {current.pie}
                    </span>
                    <span className="font-mono text-xs text-[#DFC27D]">
                      {current.num} / 04
                    </span>
                  </div>
                </div>
              </KineticCard3D>
            </GsapApertureReveal>

            <AnimatePresence mode="wait">
              <m.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: LUX_EASE }}
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-1"
              >
                <div className="max-w-xl space-y-2.5">
                  <p className="font-body text-sm sm:text-[15px] text-[#4E4A43] leading-relaxed font-normal">
                    {current.descripcion}
                  </p>
                  <p className="font-body text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A783C]">
                    ✦ {current.garantia}
                  </p>
                </div>

                <MagneticPull className="shrink-0 self-start sm:self-end">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hola Estela (ALTUM SCI), quisiera agendar una entrevista privada sobre ${current.eyebrow} en Río Negro.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lux-btn lux-btn-ink !h-11 !pl-5 !pr-2"
                  >
                    <span className="rd-roll">
                      <span>Entrevista Privada</span>
                      <span aria-hidden="true">Entrevista Privada</span>
                    </span>
                    <span className="rd-btn__icon !w-7 !h-7">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </a>
                </MagneticPull>
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Trazado Arquitectónico SVG Interactivo de la Provincia de Río Negro */}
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
          className="mb-12"
        />

        {/* Franja Minimalista de 4 Cifras Clave con halo bronce reactivo */}
        <AuraSpotlightCard className="border-y border-[#161513]/[0.1] mb-12 bg-[#FCFBF8]/75 rounded-2xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#161513]/[0.1]">
            {metricas.map((m, i) => (
              <div key={i} className="py-7 px-5 text-center">
                <div className="lux-metric text-[#9A783C] text-3xl sm:text-4xl lg:text-[2.75rem]">
                  {m.value !== null ? (
                    <AnimatedNumber
                      value={m.value}
                      prefix={m.prefix}
                      suffix={m.suffix}
                    />
                  ) : (
                    m.raw
                  )}
                </div>
                <p className="font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#4E4A43] mt-2.5">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </AuraSpotlightCard>

        {/* Comparativa Minimalista de 3 Líneas con Convergencia Alternada Izquierda/Derecha */}
        <div className="divide-y divide-[#161513]/[0.09] border-b border-[#161513]/[0.09]">
          <div className="hidden md:grid grid-cols-12 pb-3 font-body text-[9.5px] font-medium uppercase tracking-[0.24em] text-[#5E584F]">
            <div className="col-span-3">Estándar</div>
            <div className="col-span-5 text-[#9A783C]">
              ALTUM SCI · Firma Privada
            </div>
            <div className="col-span-4">Modelo Tradicional</div>
          </div>

          {DIFERENCIAL_MINIMAL.map((row, idx) => (
            <ScrollLateralGlide
              key={row.eje}
              direction={idx % 2 === 0 ? "left" : "right"}
              distance={32}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-4 items-center">
                <div className="md:col-span-3 font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#5E584F]">
                  {row.eje}
                </div>
                <div className="md:col-span-5 font-body text-sm text-[#161513] font-medium flex items-center gap-2.5">
                  <span className="text-[#9A783C] text-xs">✦</span>
                  <span>{row.altum}</span>
                </div>
                <div className="md:col-span-4 font-body text-xs sm:text-sm text-[#5E584F] font-normal">
                  {row.convencional}
                </div>
              </div>
            </ScrollLateralGlide>
          ))}
        </div>

        <div className="mt-7 flex justify-end">
          <Link
            href="/servicios"
            className="font-body text-[10.5px] font-medium uppercase tracking-[0.24em] text-[#9A783C] hover:text-[#161513] transition-colors"
          >
            Ver metodología completa →
          </Link>
        </div>
      </div>
    </section>
  );
}
