"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { m } from "framer-motion";
import { LUX_EASE } from "@/lib/animation-config";
import { AuraSpotlightCard } from "@/components/ui/AuraSpotlightCard";
import {
  SplitLineReveal,
  HairlineReveal,
  ParallaxImageFrame,
  ScrollLateralGlide,
} from "@/components/ui/LuxuryMotion";
import { GsapApertureReveal } from "@/components/ui/GsapApertureReveal";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";

export interface PerfilProps {
  nombre?: string;
  titulo?: string;
  matricula?: string;
  colegio?: string;
  foto?: string;
  bio?: string;
  cobertura?: string;
  whatsapp?: string;
  fraseConfianza?: string;
  subfraseConfianza?: string;
}

const PRACTICA_EJES = [
  {
    num: "01",
    titulo: "Comercialización Privada",
    detalle:
      "Residencias, lotes exclusivos y chacras en Río Negro bajo calificación previa y confidencialidad.",
    href: "/proyectos",
    cta: "Ver cartera",
  },
  {
    num: "02",
    titulo: "Tasaciones Periciales · 48 hs",
    detalle:
      "Dictámenes técnicos oficiales con firma colegiada sobre escrituras reales del Alto Valle y Cordillera.",
    href: "/contacto?tipo=tasacion",
    cta: "Solicitar valuación",
  },
  {
    num: "03",
    titulo: "Auditoría & Gestión Remota",
    detalle:
      "Revisión dominial previa, recorridos en vivo en alta definición y acompañamiento notarial hasta escritura.",
    href: "/servicios",
    cta: "Conocer práctica",
  },
];

export default function Nosotros({ perfil }: { perfil?: PerfilProps }) {
  const nombreEstela = perfil?.nombre || "Estela Mari Rojas";
  const matriculaEstela = perfil?.matricula || "Mat. 35 RP 2026";
  const colegioEstela =
    perfil?.colegio ||
    "Colegio de Martilleros y Corredores Públicos de Río Negro";
  const fotoEstela =
    perfil?.foto && perfil.foto !== "/estela.jpg"
      ? perfil.foto
      : "/estela-avatar.jpg";

  const whatsappEstela = (perfil?.whatsapp || "5492996095742").replace(
    /\D/g,
    "",
  );
  const fraseConfianza =
    perfil?.fraseConfianza ||
    "El verdadero lujo inmobiliario es la certeza jurídica y la discreción.";

  return (
    <section
      className="py-20 lg:py-28 bg-[#F7F4EE] text-[#161513] border-t border-[#161513]/[0.08] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Cierre Ejecutivo Minimalista: Dirección Titular */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Retrato Editorial con Apertura GSAP + Tilt 3D */}
          <div className="lg:col-span-4 flex justify-center lg:justify-start">
            <div className="w-full max-w-[330px] relative">
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -inset-2.5 rounded-3xl border border-[#9A783C]/25 pointer-events-none"
              />
              <GsapApertureReveal direction="left">
                <KineticCard3D maxTilt={3.5} className="rounded-2xl">
                  <ParallaxImageFrame
                    className="aspect-[4/5] w-full rounded-2xl bg-[#EFEAE0] border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.22)]"
                    intensity={12}
                    horizontalShift={10}
                  >
                    <Image
                      src={fotoEstela}
                      alt={`${nombreEstela} — Martillera Colegiada ALTUM SCI`}
                      fill
                      sizes="(max-width: 768px) 320px, 340px"
                      className="object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#161513]/45 via-transparent to-transparent" />
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.1] shadow-sm">
                      <span className="font-body text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#161513]">
                        Titular
                      </span>
                      <span className="font-mono text-[10px] text-[#9A783C] font-medium">
                        {matriculaEstela}
                      </span>
                    </div>
                  </ParallaxImageFrame>
                </KineticCard3D>
              </GsapApertureReveal>
            </div>
          </div>

          {/* Dirección & Contacto Directo (desliza desde la derecha) */}
          <ScrollLateralGlide
            direction="right"
            distance={44}
            className="lg:col-span-8"
          >
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-3.5">
                  <span className="h-px w-8 bg-[#9A783C]" />
                  <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                    Dirección Titular · Provincia de Río Negro
                  </span>
                </div>

                <h2
                  className="lux-display text-[#161513]"
                  style={{ fontSize: "clamp(2.25rem, 4vw, 3.5rem)" }}
                >
                  <SplitLineReveal>
                    {nombreEstela.split(" ")[0]}{" "}
                    {nombreEstela.split(" ")[1] || ""}{" "}
                    <em className="rd-serif text-[#9A783C]">
                      {nombreEstela.split(" ").slice(2).join(" ") || "Rojas"}
                    </em>
                  </SplitLineReveal>
                </h2>

                <p className="font-body text-[11px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mt-2">
                  {perfil?.titulo || "Martillera y Corredora Pública Colegiada"}{" "}
                  · {colegioEstela}
                </p>
              </div>

              <blockquote className="pl-5 border-l-2 border-[#9A783C]/70">
                <p className="font-editorial italic text-[#161513] text-2xl sm:text-[1.75rem] leading-snug">
                  &ldquo;{fraseConfianza}&rdquo;
                </p>
              </blockquote>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <MagneticPull strength={0.18}>
                  <a
                    href={`https://wa.me/${whatsappEstela}?text=Hola%20Estela%20Mari%20Rojas%20(ALTUM%20SCI)%2C%20quisiera%20coordinar%20una%20entrevista%20privada%20en%20R%C3%ADo%20Negro.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lux-btn lux-btn-ink !h-12 !pl-6 !pr-2"
                  >
                    <span className="rd-roll">
                      <span>Hablar con Estela</span>
                      <span aria-hidden="true">Hablar con Estela</span>
                    </span>
                    <span className="rd-btn__icon !w-8 !h-8">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </a>
                </MagneticPull>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("altum:open-concierge", {
                        detail: { mode: "tasacion" },
                      }),
                    )
                  }
                  className="inline-flex items-center justify-center px-6 h-12 rounded-full border border-[#161513]/[0.16] bg-[#FCFBF8]/80 text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] font-body text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors duration-400"
                >
                  Solicitar Tasación Confidencial
                </button>
              </div>
            </div>
          </ScrollLateralGlide>
        </div>

        <HairlineReveal variant="light" className="my-14" />

        {/* Franja Minimalista de Práctica Profesional (3 Ejes Clave sin ruido visual) */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#161513]/[0.1]">
          {PRACTICA_EJES.map((eje) => (
            <Link
              key={eje.num}
              href={eje.href}
              className="group py-6 md:py-2 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#9A783C] block mb-2">
                  {eje.num}
                </span>
                <h3 className="font-display text-xl sm:text-[1.35rem] text-[#161513] group-hover:text-[#9A783C] transition-colors duration-400 mb-2">
                  {eje.titulo}
                </h3>
                <p className="font-body text-xs sm:text-sm text-[#4E4A43] leading-relaxed font-normal">
                  {eje.detalle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A783C] group-hover:text-[#161513] transition-colors">
                <span>{eje.cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          ))}
        </div>

        {/* Prueba social discreta · Experiencias Reservadas */}
        <div className="mt-14 pt-12 border-t border-[#161513]/[0.1]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="lux-eyebrow text-[10px] text-[#9A783C] block mb-2">
                Confianza Verificada · Identidad Reservada
              </span>
              <h3 className="font-display text-2xl sm:text-3xl text-[#161513]">
                <SplitLineReveal>
                  Experiencias en{" "}
                  <em className="rd-serif text-[#9A783C]">Río Negro.</em>
                </SplitLineReveal>
              </h3>
            </div>
            <p className="font-body text-xs text-[#5E584F] max-w-md">
              Por política de confidencialidad de oficina privada, reservamos
              los apellidos y direcciones exactas de cada operación cerrada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                cita: "Vendimos nuestra casa en barrio cerrado sin exponer fotos ni valores en portales. Estela filtró cada interesado y llegamos a la escritura con toda la documentación auditada.",
                cliente: "Familia M. R.",
                operacion: "Cipolletti · Residencia privada",
              },
              {
                cita: "Compramos en Bariloche viviendo fuera de la provincia. Coordinó recorridas en vivo, revisión dominial con escribanía local y firma con total tranquilidad.",
                cliente: "Arq. S. L.",
                operacion: "San Carlos de Bariloche · Operación remota",
              },
              {
                cita: "Necesitábamos una tasación oficial seria para una sucesión familiar de chacra. El dictamen colegiado en 48 hs ordenó el acuerdo entre herederos sin conflictos.",
                cliente: "Dr. C. G.",
                operacion: "General Roca · Tasación pericial",
              },
            ].map((item, idx) => (
              <m.div
                key={item.cliente}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.75,
                  delay: idx * 0.12,
                  ease: LUX_EASE,
                }}
              >
                <AuraSpotlightCard className="h-full rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8]/90 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.14)] hover:border-[#9A783C]/40 transition-colors duration-500">
                  <figure className="flex h-full flex-col justify-between p-6">
                    <blockquote className="font-display italic text-lg leading-relaxed text-[#161513]">
                      “{item.cita}”
                    </blockquote>
                    <figcaption className="mt-5 pt-4 border-t border-[#161513]/[0.08]">
                      <p className="font-body text-xs font-semibold text-[#161513]">
                        {item.cliente}
                      </p>
                      <p className="font-body text-[10.5px] uppercase tracking-[0.16em] text-[#9A783C] mt-0.5">
                        {item.operacion}
                      </p>
                    </figcaption>
                  </figure>
                </AuraSpotlightCard>
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
