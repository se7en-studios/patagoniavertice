"use client";

import { useState, useRef } from "react";
import {
  Building2,
  FileSignature,
  KeyRound,
  Scale,
  ShieldCheck,
  Users,
  Globe2,
  Award,
  ArrowUpRight,
} from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { LUX_EASE } from "@/lib/animation-config";
import {
  SplitLineReveal,
  HairlineReveal,
  SpotlightCard,
  ScrollLateralGlide,
} from "@/components/ui/LuxuryMotion";

const WA = WHATSAPP_NUMBER;

const PROPUESTA_VALOR = [
  {
    num: "01",
    titulo: "Dirección Personal",
    detalle: "Trato directo con titular matriculada, sin intermediarios",
    Icon: Users,
  },
  {
    num: "02",
    titulo: "Auditoría Dominial",
    detalle: "Títulos, planos y certificados verificados previamente",
    Icon: ShieldCheck,
  },
  {
    num: "03",
    titulo: "Operatoria Remota",
    detalle: "Recorridos privados en vivo y gestión notarial asistida",
    Icon: Globe2,
  },
  {
    num: "04",
    titulo: "Discreción Absoluta",
    detalle: "Cartera reservada y confidencialidad en cada etapa",
    Icon: Award,
  },
];

const serviciosBase = [
  {
    num: "01",
    tag: "Comercialización Privada",
    titulo: "Compra & Venta de Propiedades Exclusivas",
    descripcion:
      "Representación personalizada de residencias, chacras y desarrollos seleccionados en Cipolletti, Bariloche, General Roca y toda la Provincia de Río Negro.",
    waText:
      "Hola%20Estela%2C%20me%20interesa%20comprar%20o%20vender%20una%20propiedad%20en%20R%C3%ADo%20Negro.",
  },
  {
    num: "02",
    tag: "Gestión Integral",
    titulo: "Administración & Locaciones Seleccionadas",
    descripcion:
      "Gestión llave en mano de propiedades residenciales y ejecutivas en Río Negro: calificación rigurosa, resguardo contractual y seguimiento permanente.",
    waText:
      "Hola%20Estela%2C%20me%20interesa%20consultar%20por%20gesti%C3%B3n%20y%20administraci%C3%B3n%20de%20propiedades%20en%20R%C3%ADo%20Negro.",
  },
  {
    num: "03",
    tag: "Peritaje Colegiado",
    titulo: "Tasaciones Oficiales & Consultoría",
    descripcion:
      "Dictámenes técnicos de valuación con validez notarial, judicial y bancaria respaldados por firma colegiada en la Provincia de Río Negro.",
    waText:
      "Hola%20Estela%2C%20quisiera%20solicitar%20una%20tasaci%C3%B3n%20oficial%20en%20R%C3%ADo%20Negro.",
  },
  {
    num: "04",
    tag: "Seguridad Jurídica",
    titulo: "Estructuración Legal & Contratos",
    descripcion:
      "Redacción y auditoría de reservas, boletos de compraventa y cesiones bajo supervisión colegiada y coordinación directa con escribanía.",
    waText:
      "Hola%20Estela%2C%20necesito%20asesoramiento%20legal%20y%20contractual%20en%20R%C3%ADo%20Negro.",
  },
];

const PASOS_OPERACION = [
  {
    num: "01",
    etiqueta: "Inicio Reservado",
    titulo: "Entrevista & Criterio",
    desc: "Definimos objetivos patrimoniales, requerimientos arquitectónicos y grado de confidencialidad en reunión directa con Estela.",
    entregable: "Hoja de ruta y perfil patrimonial",
  },
  {
    num: "02",
    etiqueta: "Selección & Auditoría",
    titulo: "Curaduría & Visita Privada",
    desc: "Presentamos activos auditados con dossier técnico completo y coordinamos visitas privadas presenciales o por videollamada.",
    entregable: "Dossier técnico e informe dominial",
  },
  {
    num: "03",
    etiqueta: "Cierre Colegiado",
    titulo: "Estructuración & Escritura",
    desc: "Instrumentamos reserva y boleto con auditoría dominial integral hasta la firma notarial y entrega efectiva de posesión.",
    entregable: "Boleto certificado y acompañamiento notarial",
  },
];

const ICONOS = [Building2, KeyRound, Scale, FileSignature];

export interface ServicioProp {
  id?: string;
  titulo: string;
  descripcion: string;
  activo?: boolean;
}

export default function Servicios({
  serviciosCustom,
}: {
  serviciosCustom?: ServicioProp[];
}) {
  const [pasoActivo, setPasoActivo] = useState(0);
  const protocolRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: protocolScroll } = useScroll({
    target: protocolRef,
    offset: ["start 82%", "end 55%"],
  });
  const protocolBeam = useSpring(protocolScroll, {
    stiffness: 85,
    damping: 26,
    mass: 0.4,
  });

  const cleanCustom = (serviciosCustom ?? []).filter((s) => {
    if (s.activo === false) return false;
    const hay = `${s.titulo} ${s.descripcion}`.toLowerCase();
    return (
      !hay.includes("neuqu") &&
      !hay.includes("menuco") &&
      !hay.includes("bahía de las playas") &&
      !hay.includes("usd")
    );
  });

  const listaServicios =
    cleanCustom.length > 0
      ? cleanCustom.slice(0, 4).map((s, idx) => {
          const base = serviciosBase[idx % serviciosBase.length];
          return {
            ...base,
            num: String(idx + 1).padStart(2, "0"),
            titulo: s.titulo,
            descripcion: s.descripcion,
            waText: encodeURIComponent(
              `Hola Estela, me interesa consultar por el servicio de ${s.titulo} en Río Negro.`,
            ),
          };
        })
      : serviciosBase;

  return (
    <section
      className="py-24 lg:py-32 bg-[#0A0E17] border-y border-white/[0.06] overflow-hidden"
      id="propuesta-servicios"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Cabecera */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, ease: LUX_EASE }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="h-px w-8 bg-dorado/75" />
              <span className="lux-eyebrow text-[10px] text-champagne">
                Práctica Profesional · Mat. 35 RP 2026
              </span>
            </motion.div>
            <h2
              className="lux-display text-[#F4EFE6]"
              style={{ fontSize: "clamp(2.4rem, 4.6vw, 4rem)" }}
            >
              <SplitLineReveal>Acompañamiento</SplitLineReveal>
              <SplitLineReveal delay={0.1}>
                <em className="rd-serif text-champagne">de principio a fin.</em>
              </SplitLineReveal>
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.14, ease: LUX_EASE }}
            className="font-body text-[#F4EFE6]/60 text-sm lg:text-base leading-relaxed max-w-md font-light"
          >
            Representación inmobiliaria boutique en la Provincia de Río Negro,
            con rigor notarial y atención personal de su titular.
          </motion.p>
        </div>

        <HairlineReveal className="mb-14" />

        {/* 4 Pilares de Valor */}
        <div className="rounded-3xl lux-surface overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07] mb-14">
          {PROPUESTA_VALOR.map((item, i) => {
            const Icon = item.Icon;
            return (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.75,
                  delay: i * 0.08,
                  ease: LUX_EASE,
                }}
                className="group p-7 lg:p-8 flex flex-col justify-between hover:bg-white/[0.025] transition-colors duration-500"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] border border-dorado/25 text-champagne group-hover:bg-dorado group-hover:text-[#070A10] transition-colors duration-500">
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </span>
                  <span className="font-display text-[#F4EFE6]/25 text-xl">
                    {item.num}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl text-[#F4EFE6] leading-snug group-hover:text-champagne transition-colors duration-400">
                    {item.titulo}
                  </h3>
                  <p className="font-body text-xs text-[#F4EFE6]/55 mt-2 leading-relaxed font-light">
                    {item.detalle}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Grilla de Servicios con convergencia lateral (columna izq desde izquierda, columna der desde derecha) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-16">
          {listaServicios.map((s, i) => {
            const Icon = ICONOS[i % ICONOS.length];
            return (
              <ScrollLateralGlide
                key={s.num}
                direction={i % 2 === 0 ? "left" : "right"}
                distance={48}
                className="h-full"
              >
                <SpotlightCard
                  delay={(i % 2) * 0.08}
                  className="rounded-3xl p-8 lg:p-10 h-full"
                >
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between mb-8 pb-5 border-b border-white/[0.08]">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.03] border border-dorado/25 text-champagne group-hover:bg-dorado group-hover:text-[#070A10] transition-colors duration-500">
                          <Icon className="h-5 w-5" strokeWidth={1.5} />
                        </span>
                        <span className="font-body text-[10px] uppercase tracking-[0.22em] text-champagne/85">
                          {s.tag}
                        </span>
                      </div>

                      <h3 className="font-display text-[#F4EFE6] text-2xl lg:text-[1.9rem] leading-snug mb-3.5 group-hover:text-champagne transition-colors duration-500">
                        {s.titulo}
                      </h3>

                      <p className="font-body text-sm lg:text-base leading-relaxed text-[#F4EFE6]/62 mb-8 font-light">
                        {s.descripcion}
                      </p>
                    </div>

                    <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between">
                      <a
                        href={`https://wa.me/${WA}?text=${s.waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lux-btn lux-btn-outline !h-10 !pl-5 !pr-1.5 !text-[10px]"
                      >
                        <span className="rd-roll">
                          <span>Solicitar Asesoría</span>
                          <span aria-hidden="true">Solicitar Asesoría</span>
                        </span>
                        <span className="rd-btn__icon !w-7 !h-7">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </a>
                      <span className="font-display text-2xl text-[#F4EFE6]/20">
                        {s.num}
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              </ScrollLateralGlide>
            );
          })}
        </div>

        {/* Protocolo Interactivo en 3 Etapas + Haz champán trazado al scroll */}
        <div
          ref={protocolRef}
          className="rounded-3xl bg-[#060910] text-[#F4EFE6] border border-dorado/20 p-7 sm:p-11 lg:p-14 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.85)]"
        >
          <div className="mb-12 pb-12 border-b border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
              <div>
                <span className="lux-eyebrow text-[10px] text-champagne block mb-2.5">
                  Protocolo de Ejecución
                </span>
                <h3 className="lux-display text-2xl sm:text-4xl text-[#F4EFE6]">
                  Su operación en{" "}
                  <em className="rd-serif text-champagne">tres etapas</em>
                </h3>
              </div>
              <span className="lux-eyebrow text-[10px] text-[#F4EFE6]/45">
                Trazabilidad Colegiada · Río Negro
              </span>
            </div>

            {/* Línea de progreso impulsada directamente por el scroll */}
            <div className="hidden md:block relative h-[2px] bg-white/10 mb-6 overflow-hidden rounded-full">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-dorado via-champagne to-dorado origin-left w-full will-change-transform"
                style={{ scaleX: protocolBeam }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PASOS_OPERACION.map((paso, idx) => {
                const active = idx === pasoActivo;
                return (
                  <button
                    key={paso.num}
                    type="button"
                    onMouseEnter={() => setPasoActivo(idx)}
                    onClick={() => setPasoActivo(idx)}
                    className={`text-left p-7 rounded-2xl border transition-all duration-500 flex flex-col justify-between ${
                      active
                        ? "bg-[#111828] border-champagne/50 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]"
                        : "bg-white/[0.02] border-white/[0.08] hover:border-dorado/30"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`font-display text-3xl transition-colors duration-400 ${
                            active ? "text-champagne" : "text-[#F4EFE6]/30"
                          }`}
                        >
                          {paso.num}
                        </span>
                        <span className="font-body text-[9.5px] uppercase tracking-[0.2em] text-champagne/75">
                          {paso.etiqueta}
                        </span>
                      </div>
                      <h4 className="font-display text-xl text-[#F4EFE6] mb-2.5">
                        {paso.titulo}
                      </h4>
                      <p className="font-body text-xs sm:text-sm text-[#F4EFE6]/62 leading-relaxed font-light">
                        {paso.desc}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-white/[0.08] text-[10px] font-body uppercase tracking-[0.18em] text-champagne/85">
                      ✦ {paso.entregable}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <span className="lux-eyebrow text-[10px] text-champagne block mb-2">
                Presentación Institucional
              </span>
              <h3 className="lux-display text-2xl sm:text-3xl text-[#F4EFE6]">
                El estándar de{" "}
                <em className="rd-serif text-champagne">ALTUM SCI</em>
              </h3>
            </div>
            <a
              href={`https://wa.me/${WA}?text=Vi%20su%20presentaci%C3%B3n%20institucional%20y%20quiero%20coordinar%20una%20reuni%C3%B3n%20privada.`}
              target="_blank"
              rel="noopener noreferrer"
              className="lux-btn self-start lg:self-auto !h-11 !pl-6 !pr-2"
            >
              <span className="rd-roll">
                <span>Coordinar Reunión</span>
                <span aria-hidden="true">Coordinar Reunión</span>
              </span>
              <span className="rd-btn__icon !w-7 !h-7">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </a>
          </div>

          <div className="flex justify-center">
            <VideoPlayer
              src="/videos/ALTUMSCI.mp4"
              poster="/videos/altumsci-poster.jpg"
              title="Presentación Institucional ALTUM SCI"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
