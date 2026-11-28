"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Compass,
  FileCheck2,
  ArrowUpRight,
  Check,
} from "lucide-react";
import {
  SplitLineReveal,
  HairlineReveal,
} from "@/components/ui/LuxuryMotion";
import { LUX_EASE } from "@/lib/animation-config";
import { WHATSAPP_NUMBER } from "@/lib/constants";

interface ValorTab {
  id: string;
  num: string;
  eyebrow: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  puntos: string[];
  imagen: string;
  pieFoto: string;
  Icon: typeof ShieldCheck;
}

const PROPUESTA_TABS: ValorTab[] = [
  {
    id: "discrecion",
    num: "01",
    eyebrow: "Política de Confidencialidad",
    titulo: "Privacidad patrimonial sin exposición masiva",
    subtitulo: "Sus activos, su identidad y sus valores permanecen reservados.",
    descripcion:
      "A diferencia de los portales masivos, en ALTUM SCI protegemos cada propiedad bajo criterios de banca privada: no exponemos valores públicos y calificamos previamente a cada interesado antes de coordinar una visita.",
    puntos: [
      "Valores comerciales reservados exclusivamente para entrevistas directas",
      "Cartera off-market para propietarios que priorizan reserva absoluta",
      "Calificación previa de solvencia y perfil del comprador",
    ],
    imagen: "/luxury/private-salon.jpg",
    pieFoto: "Private Office · Atención exclusiva con cita previa",
    Icon: Lock,
  },
  {
    id: "certeza",
    num: "02",
    eyebrow: "Auditoría Jurídica Previa",
    titulo: "Certeza notarial antes de la primera visita",
    subtitulo: "Cada propiedad se audita dominialmente antes de presentarse.",
    descripcion:
      "Cada operación está dirigida personalmente por Estela Mari Rojas (Martillera y Corredora Pública Colegiada Mat. 35 RP 2026). Revisamos títulos, mensuras y gravámenes antes de comprometer tiempo o capital.",
    puntos: [
      "Verificación previa de escritura, planos y libre deuda en Río Negro",
      "Redacción colegiada de reservas, boletos y cesiones sin ambigüedades",
      "Coordinación directa con escribanía hasta la entrega de posesión",
    ],
    imagen: "/luxury/cipolletti-villa.jpg",
    pieFoto: "Estándar ALTUM · Auditoría dominial integral",
    Icon: FileCheck2,
  },
  {
    id: "territorio",
    num: "03",
    eyebrow: "Especialización Provincial",
    titulo: "Dominio exclusivo de la Provincia de Río Negro",
    subtitulo: "Del Alto Valle a la Cordillera y la Costa Atlántica.",
    descripcion:
      "Concentramos nuestra práctica exclusivamente en la Provincia de Río Negro —Cipolletti, San Carlos de Bariloche, General Roca, Catriel y Viedma— para ofrecer conocimiento preciso de cada micro-mercado y escrituras reales.",
    puntos: [
      "Especialización profunda en barrios cerrados, cordillera y chacras",
      "Valuaciones basadas en cierres efectivos reales, no en publicaciones",
      "Red local de escribanos, agrimensores y estudios de arquitectura",
    ],
    imagen: "/luxury/bariloche-estate.jpg",
    pieFoto: "Provincia de Río Negro · Presencia territorial directa",
    Icon: Compass,
  },
  {
    id: "remoto",
    num: "04",
    eyebrow: "Dirección Personal & Remota",
    titulo: "Trato directo con titular, presencial o a distancia",
    subtitulo: "Sin intermediarios, sin rotación de agentes ni franquicias.",
    descripcion:
      "Quien recibe su consulta es quien audita la documentación, conduce la negociación y firma junto a usted. Para compradores fuera de la provincia o en el exterior, ejecutamos un protocolo remoto impecable.",
    puntos: [
      "Interlocución única y permanente con Estela Mari Rojas",
      "Recorridos privados en vivo en alta definición para no residentes",
      "Gestión integral de poderes notariales y seguimiento post-cierre",
    ],
    imagen: "/luxury/roca-chacra.jpg",
    pieFoto: "Representación Titular · Presencial y a distancia",
    Icon: ShieldCheck,
  },
];

const COMPARATIVA_ESTANDAR = [
  {
    criterio: "Interlocutor",
    altum: "Dirección directa de Martillera Titular (Mat. 35 RP 2026)",
    tradicional: "Agentes rotativos o sub-franquicias sin matrícula propia",
  },
  {
    criterio: "Exposición & Valores",
    altum: "Valores privados, cartera off-market y compradores calificados",
    tradicional: "Publicación masiva y turismo inmobiliario sin filtro",
  },
  {
    criterio: "Revisión Legal",
    altum: "Auditoría dominial y técnica previa a la comercialización",
    tradicional: "Revisión tardía recién al momento de reservar",
  },
  {
    criterio: "Cobertura",
    altum: "Foco exclusivo y profundo en la Provincia de Río Negro",
    tradicional: "Catálogo genérico sin conocimiento territorial real",
  },
];

export default function PropuestaValor() {
  const [activeId, setActiveId] = useState(PROPUESTA_TABS[0].id);
  const current =
    PROPUESTA_TABS.find((t) => t.id === activeId) ?? PROPUESTA_TABS[0];

  return (
    <section
      id="sec-propuesta"
      className="relative py-24 lg:py-32 bg-[#070A10] text-[#F4EFE6] overflow-hidden border-t border-white/[0.06]"
    >
      {/* Luz ambiental cálida */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(900px circle at 18% 20%, rgba(201,168,92,0.08), transparent 60%), radial-gradient(700px circle at 88% 80%, rgba(25,37,61,0.28), transparent 60%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Cabecera */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, ease: LUX_EASE }}
              className="flex items-center gap-3 mb-5"
            >
              <span className="h-px w-8 bg-dorado/75" />
              <span className="lux-eyebrow text-[10px] text-champagne">
                Por qué ALTUM SCI · Propuesta de Valor
              </span>
            </motion.div>

            <h2
              className="lux-display text-[#F4EFE6]"
              style={{ fontSize: "clamp(2.4rem, 4.6vw, 4.1rem)" }}
            >
              <SplitLineReveal>El estándar de una</SplitLineReveal>
              <SplitLineReveal delay={0.12}>
                <em className="rd-serif text-champagne">
                  firma inmobiliaria privada.
                </em>
              </SplitLineReveal>
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.16, ease: LUX_EASE }}
            className="lg:col-span-4 font-body text-sm lg:text-base text-[#F4EFE6]/60 leading-relaxed font-light"
          >
            No gestionamos volumen: representamos patrimonios seleccionados en
            la Provincia de Río Negro con método, confidencialidad y respaldo
            colegiado directo.
          </motion.p>
        </div>

        <HairlineReveal className="mb-14" />

        {/* Selector interactivo de los 4 diferenciales */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
          {PROPUESTA_TABS.map((tab) => {
            const Icon = tab.Icon;
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`relative text-left p-5 rounded-2xl border transition-all duration-500 overflow-hidden ${
                  isActive
                    ? "bg-[#111828] border-champagne/55 shadow-[0_20px_50px_-22px_rgba(0,0,0,0.85)]"
                    : "bg-white/[0.02] border-white/[0.07] hover:bg-white/[0.04] hover:border-dorado/30"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="propuesta-active-bar"
                    className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-dorado via-champagne to-dorado/40"
                    transition={{ duration: 0.6, ease: LUX_EASE }}
                  />
                )}
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`font-display text-lg ${
                      isActive ? "text-champagne" : "text-[#F4EFE6]/30"
                    }`}
                  >
                    {tab.num}
                  </span>
                  <Icon
                    className={`w-4 h-4 transition-colors duration-400 ${
                      isActive ? "text-champagne" : "text-[#F4EFE6]/35"
                    }`}
                    strokeWidth={1.5}
                  />
                </div>
                <span
                  className={`block font-display text-base sm:text-lg leading-snug transition-colors duration-400 ${
                    isActive ? "text-[#F4EFE6]" : "text-[#F4EFE6]/65"
                  }`}
                >
                  {tab.eyebrow}
                </span>
              </button>
            );
          })}
        </div>

        {/* Escenario Editorial de la Propuesta Activa */}
        <div className="lux-surface rounded-3xl overflow-hidden mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Fotografía con crossfade suave */}
            <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] bg-[#070A10] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.85, ease: LUX_EASE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={current.imagen}
                    alt={current.titulo}
                    fill
                    sizes="(max-width: 1024px) 100vw, 640px"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/20 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0B101B]/60 hidden lg:block" />

              {/* Pie de foto arquitectónico */}
              <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between gap-3">
                <span className="font-body text-[10px] uppercase tracking-[0.22em] text-champagne">
                  {current.pieFoto}
                </span>
                <span className="font-display text-2xl text-[#F4EFE6]/35">
                  {current.num}
                </span>
              </div>
            </div>

            {/* Texto editorial */}
            <div className="lg:col-span-6 p-8 sm:p-10 lg:p-14 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.55, ease: LUX_EASE }}
                  className="space-y-5"
                >
                  <span className="lux-eyebrow text-[10px] text-champagne block">
                    {current.num} · {current.eyebrow}
                  </span>

                  <h3 className="font-display text-3xl sm:text-4xl text-[#F4EFE6] leading-[1.1]">
                    {current.titulo}
                  </h3>

                  <p className="font-display italic text-xl text-champagne/90">
                    {current.subtitulo}
                  </p>

                  <p className="font-body text-sm sm:text-base text-[#F4EFE6]/65 leading-relaxed font-light">
                    {current.descripcion}
                  </p>

                  <ul className="space-y-3 pt-3 border-t border-white/[0.08]">
                    {current.puntos.map((punto) => (
                      <li
                        key={punto}
                        className="flex items-start gap-3 font-body text-xs sm:text-sm text-[#F4EFE6]/82"
                      >
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-dorado/15 border border-dorado/40 text-champagne flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                        </span>
                        <span>{punto}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="pt-8 mt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    `Hola Estela (ALTUM SCI), me interesa conversar sobre ${current.eyebrow} para una operación en Río Negro.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lux-btn !h-11 !pl-6 !pr-2"
                >
                  <span className="rd-roll">
                    <span>Agendar Entrevista Privada</span>
                    <span aria-hidden="true">Agendar Entrevista Privada</span>
                  </span>
                  <span className="rd-btn__icon !w-7 !h-7">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>

                <Link
                  href="/servicios"
                  className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/55 hover:text-champagne transition-colors"
                >
                  Ver metodología →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Matriz Comparativa: Firma Boutique vs. Modelo Tradicional */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.85, ease: LUX_EASE }}
          className="rounded-3xl lux-surface overflow-hidden"
        >
          <div className="px-7 sm:px-10 py-6 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="lux-eyebrow text-[9.5px] text-champagne block">
                Diferencial Estructural
              </span>
              <h3 className="font-display text-2xl sm:text-3xl text-[#F4EFE6] mt-1">
                ALTUM SCI frente al modelo{" "}
                <em className="rd-serif text-champagne">convencional</em>
              </h3>
            </div>
            <span className="font-body text-[10px] uppercase tracking-[0.2em] text-[#F4EFE6]/45">
              Estándar Mat. 35 RP 2026
            </span>
          </div>

          <div className="divide-y divide-white/[0.07]">
            <div className="hidden md:grid grid-cols-12 px-10 py-3.5 bg-white/[0.02] font-body text-[9.5px] uppercase tracking-[0.22em] text-[#F4EFE6]/45">
              <div className="col-span-3">Dimensión</div>
              <div className="col-span-5 text-champagne">ALTUM SCI · Firma Privada</div>
              <div className="col-span-4">Inmobiliaria Tradicional</div>
            </div>

            {COMPARATIVA_ESTANDAR.map((row, idx) => (
              <motion.div
                key={row.criterio}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.07,
                  ease: LUX_EASE,
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 px-7 sm:px-10 py-5 hover:bg-white/[0.02] transition-colors duration-400 items-center"
              >
                <div className="md:col-span-3 font-body text-[10.5px] uppercase tracking-[0.2em] text-[#F4EFE6]/55">
                  {row.criterio}
                </div>
                <div className="md:col-span-5 flex items-start gap-2.5 font-body text-sm text-[#F4EFE6]">
                  <span className="text-champagne mt-0.5 shrink-0">✦</span>
                  <span>{row.altum}</span>
                </div>
                <div className="md:col-span-4 font-body text-xs sm:text-sm text-[#F4EFE6]/40 font-light">
                  {row.tradicional}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
