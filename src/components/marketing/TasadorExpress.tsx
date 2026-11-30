"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  m,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Home,
  Building2,
  Compass,
  Trees,
  Store,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { guardarLeadAltum } from "@/app/actions/leads-altum";
import { track } from "@/lib/analytics";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { LUX_EASE } from "@/lib/animation-config";
import { SplitLineReveal, HairlineReveal } from "@/components/ui/LuxuryMotion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";

const TIPOS_INMUEBLE = [
  { id: "casa", label: "Residencia / Casa", corto: "Casa", Icon: Home },
  {
    id: "depto",
    label: "Departamento",
    corto: "Departamento",
    Icon: Building2,
  },
  { id: "terreno", label: "Lote / Terreno", corto: "Lote", Icon: Compass },
  { id: "chacra", label: "Chacra / Finca", corto: "Chacra", Icon: Trees },
  {
    id: "comercial",
    label: "Activo Comercial",
    corto: "Comercial",
    Icon: Store,
  },
];

const LOCALIDADES_RN = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
  "Otras localidades de Río Negro",
];

// Etiquetas compactas sólo para la grilla móvil (el valor enviado no cambia)
const LOCALIDAD_CORTA: Record<string, string> = {
  "San Carlos de Bariloche": "Bariloche",
  "Viedma / Las Grutas": "Viedma / Grutas",
  "Otras localidades de Río Negro": "Otra localidad",
};

const RANGOS_SUPERFICIE = [
  "Hasta 100 m²",
  "100 a 250 m²",
  "250 a 500 m²",
  "500 a 1.500 m²",
  "Más de 1.500 m² / Chacra",
];

const PERFIL_ZONA: Record<
  string,
  { demanda: string; enfoque: string; modalidad: string }
> = {
  Cipolletti: {
    demanda: "Demanda sostenida en barrios cerrados y residencias",
    enfoque: "Comparables reales de escritura en Alto Valle",
    modalidad: "Relevamiento presencial y dictamen colegiado",
  },
  "San Carlos de Bariloche": {
    demanda: "Segmento exclusivo cordillerano e internacional",
    enfoque: "Análisis de entorno, vistas y normativa urbana",
    modalidad: "Informe técnico firmado · Mat. 35 RP 2026",
  },
  "General Roca": {
    demanda: "Alta valoración de chacras y sectores residenciales",
    enfoque: "Estudio dominial, mejoras y aptitud territorial",
    modalidad: "Valuación confidencial en 24–48 hs hábiles",
  },
  Catriel: {
    demanda: "Interés residencial y corporativo en el norte provincial",
    enfoque: "Proyección productiva y calidad constructiva",
    modalidad: "Dictamen técnico oficial en Río Negro",
  },
  "Viedma / Las Grutas": {
    demanda: "Activos costeros y residenciales en consolidación",
    enfoque: "Ubicación estratégica y potencial patrimonial",
    modalidad: "Asesoría personalizada presencial o remota",
  },
  "Otras localidades de Río Negro": {
    demanda: "Evaluación a medida según micro-zona rionegrina",
    enfoque: "Análisis comparativo de mercado provincial",
    modalidad: "Dictamen pericial colegiado",
  },
};

export default function TasadorExpress() {
  const [tipo, setTipo] = useState("casa");
  const [localidad, setLocalidad] = useState("Cipolletti");
  const [superficie, setSuperficie] = useState("100 a 250 m²");
  const [operacion, setOperacion] = useState<"vender" | "alquilar">("vender");
  const [step, setStep] = useState<1 | 2>(1);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviadoOk, setEnviadoOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const iniciado = useRef(false);
  const [criterioAbierto, setCriterioAbierto] = useState(false);

  // Desktop: título entra desde la izquierda y formulario desde la derecha (ligado al scroll)
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const [esDesktop, setEsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setEsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const lateralActivo = esDesktop && !reduced;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 20%"],
  });
  const entrada = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    mass: 0.5,
  });
  const xTitulo = useTransform(entrada, [0, 1], [-90, 0]);
  const xForm = useTransform(entrada, [0, 1], [90, 0]);
  const opTitulo = useTransform(entrada, [0, 0.6], [0.35, 1]);
  const opForm = useTransform(entrada, [0.1, 0.7], [0.35, 1]);

  // Al pasar al paso 2 en móvil, alinear el inicio del formulario (el paso 2 es más corto)
  const irAPaso2 = () => {
    setStep(2);
    if (esDesktop) return;
    const top = formRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) {
      formRef.current?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const perfilZona =
    PERFIL_ZONA[localidad] || PERFIL_ZONA["Otras localidades de Río Negro"];

  const marcarInicio = () => {
    if (iniciado.current) return;
    iniciado.current = true;
    track("tasador_start");
  };

  const generarMensajeWhatsApp = () => {
    const tipoStr = TIPOS_INMUEBLE.find((t) => t.id === tipo)?.label || tipo;
    const texto = `Hola Estela Mari Rojas (ALTUM SCI). Quisiera solicitar la tasación oficial confidencial de mi propiedad en Río Negro:
• Tipología: ${tipoStr}
• Localidad: ${localidad}, Provincia de Río Negro
• Superficie aproximada: ${superficie}
• Objetivo: ${operacion === "vender" ? "Venta Privada" : "Gestión / Locación"}
Mi nombre es ${nombre.trim()}. ¿Cuándo podríamos coordinar el relevamiento?`;

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
  };

  const solicitarTasacion = async () => {
    if (!nombre.trim() || !telefono.trim()) {
      setError(
        "Por favor completá tu nombre y WhatsApp para coordinar el dictamen.",
      );
      return;
    }
    setError(null);
    setEnviando(true);
    const tipoStr = TIPOS_INMUEBLE.find((t) => t.id === tipo)?.label || tipo;
    const result = await guardarLeadAltum({
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      tipo_consulta: "tasacion",
      origen: "tasador",
      mensaje: `Solicitud de tasación (${operacion}): ${tipoStr}, ${localidad} (Río Negro), ${superficie}.`,
      detalle: { tipo: tipoStr, localidad, superficie, operacion },
    });
    setEnviando(false);
    setEnviadoOk(true);
    track("tasador_complete", { tipo, localidad, operacion });
    if (result.success) track("lead_submit", { origen: "tasador" });
    track("whatsapp_click", { origen: "tasador" });
    window.open(generarMensajeWhatsApp(), "_blank", "noopener,noreferrer");
  };

  const chipBase =
    "min-h-[44px] rounded-xl border font-body text-[13px] sm:text-xs leading-tight transition-all duration-400";
  const chipEstado = (activo: boolean) =>
    activo
      ? "border-[#161513] bg-[#161513] text-[#F7F4EE] font-medium"
      : "border-[#161513]/[0.12] bg-[#F7F4EE]/70 text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]";
  const rotulo =
    "block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-2 sm:mb-3";

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        className="py-14 lg:py-28 relative overflow-clip bg-[#EFEAE0] text-[#161513] border-t border-[#161513]/[0.08]"
        id="sec-tasador"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(760px circle at 15% 40%, rgba(154,120,60,0.08), transparent 60%)",
          }}
        />

        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-start">
            {/* Columna Izquierda (en móvil sus bloques se reordenan alrededor del formulario) */}
            <m.div
              style={
                lateralActivo ? { x: xTitulo, opacity: opTitulo } : undefined
              }
              className={`contents lg:block lg:col-span-5 lg:space-y-7 lg:sticky lg:top-28 ${
                lateralActivo ? "lg:will-change-transform" : ""
              }`}
            >
              <div className="order-1 space-y-3 lg:space-y-7">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#9A783C]" />
                  <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                    Tasación confidencial
                  </span>
                </div>

                <h2
                  className="lux-display text-[#161513]"
                  style={{ fontSize: "clamp(2.1rem, 4.2vw, 3.6rem)" }}
                >
                  <SplitLineReveal>¿Cuánto vale hoy</SplitLineReveal>
                  <SplitLineReveal delay={0.1}>
                    su <em className="rd-serif text-[#9A783C]">propiedad?</em>
                  </SplitLineReveal>
                </h2>

                <HairlineReveal variant="light" className="hidden lg:block" />

                <p className="font-body text-[15px] lg:text-base text-[#4E4A43] leading-relaxed font-normal">
                  Informe firmado por Martillera colegiada, con relevamiento
                  real del inmueble.{" "}
                  <span className="hidden sm:inline">
                    Sin estimaciones automáticas.
                  </span>
                </p>
              </div>

              <div className="order-3 space-y-4 lg:space-y-7">
                {/* Ficha cualitativa de la localidad seleccionada: plegable en móvil */}
                <div className="lux-light-surface rounded-2xl px-5 py-1 lg:p-6 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCriterioAbierto((v) => !v)}
                    aria-expanded={criterioAbierto}
                    aria-controls="tasador-criterio"
                    className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left lg:pointer-events-none lg:min-h-0 lg:pb-3 lg:border-b lg:border-[#161513]/[0.09]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#9A783C] shrink-0" />
                      <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                        Criterio en {localidad.split(" / ")[0]}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-4 h-4 text-[#5E584F] lg:hidden transition-transform duration-400 ${
                        criterioAbierto ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    id="tasador-criterio"
                    className={`${criterioAbierto ? "block" : "hidden"} lg:block pb-4 lg:pb-0 lg:pt-4`}
                  >
                    <AnimatePresence mode="wait">
                      <m.div
                        key={localidad}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.4, ease: LUX_EASE }}
                        className="space-y-3 text-[14px] lg:text-xs font-body"
                      >
                        <div>
                          <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#5E584F]">
                            Mercado
                          </span>
                          <span className="text-[#161513] mt-0.5 block">
                            {perfilZona.demanda}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#5E584F]">
                            Metodología
                          </span>
                          <span className="text-[#161513] mt-0.5 block">
                            {perfilZona.enfoque}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#5E584F]">
                            Entregable
                          </span>
                          <span className="text-[#9A783C] font-medium mt-0.5 block">
                            {perfilZona.modalidad}
                          </span>
                        </div>
                      </m.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Firma + acceso a tasaciones oficiales */}
                <div className="flex items-center gap-3.5 lg:pt-2">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden ring-1 ring-[#9A783C]/70 shrink-0">
                    <Image
                      src="/estela-avatar.jpg"
                      alt="Estela Mari Rojas"
                      fill
                      sizes="44px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base text-[#161513] leading-tight">
                      Estela Mari Rojas
                    </p>
                    <p className="font-body text-xs text-[#5E584F]">
                      Martillera Pública · Mat. 35 RP 2026
                    </p>
                  </div>
                </div>

                <Link
                  href="/tasaciones"
                  className="inline-flex items-center gap-2 min-h-[44px] font-body text-[11px] uppercase tracking-[0.18em] text-[#9A783C] hover:text-[#161513] transition-colors"
                >
                  <span>¿Para banco o sucesión? Tasaciones oficiales</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </m.div>

            {/* Columna Derecha: Formulario Elegante en 2 Pasos */}
            <m.div
              ref={formRef}
              style={lateralActivo ? { x: xForm, opacity: opForm } : undefined}
              className={`order-2 lg:order-none lg:col-span-7 scroll-mt-24 ${
                lateralActivo ? "will-change-transform" : ""
              }`}
            >
              <div className="lux-light-surface rounded-3xl p-5 sm:p-10">
                <div className="flex items-center justify-between gap-4 border-b border-[#161513]/[0.09] pb-4 mb-5 sm:pb-5 sm:mb-7">
                  <div>
                    <span className="lux-eyebrow text-[10px] text-[#9A783C] block">
                      Paso {step} de 2
                    </span>
                    <h3 className="font-display text-[1.4rem] sm:text-2xl text-[#161513] mt-1 leading-tight">
                      {step === 1
                        ? "Su propiedad"
                        : "¿A quién enviamos el informe?"}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`h-1 rounded-full transition-all duration-500 ${
                        step === 1 ? "w-8 bg-[#9A783C]" : "w-3 bg-[#9A783C]/40"
                      }`}
                    />
                    <span
                      className={`h-1 rounded-full transition-all duration-500 ${
                        step === 2 ? "w-8 bg-[#9A783C]" : "w-3 bg-[#161513]/15"
                      }`}
                    />
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {enviadoOk ? (
                    <m.div
                      key="ok"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, ease: LUX_EASE }}
                      className="py-10 text-center space-y-4"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="inline-flex w-12 h-12 rounded-full bg-[#EFEAE0] border border-[#9A783C]/40 text-[#9A783C] items-center justify-center text-lg">
                        ✓
                      </span>
                      <h4 className="font-display text-3xl text-[#161513]">
                        Solicitud registrada
                      </h4>
                      <p className="font-body text-[15px] sm:text-sm text-[#4E4A43] max-w-md mx-auto leading-relaxed">
                        Abrimos su conversación directa con Estela Mari Rojas
                        para coordinar el relevamiento confidencial en{" "}
                        {localidad}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEnviadoOk(false);
                          setStep(1);
                        }}
                        className="mt-2 inline-flex items-center gap-2 min-h-[44px] rounded-full border border-[#161513]/20 px-5 py-2 font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors"
                      >
                        Nueva consulta
                      </button>
                    </m.div>
                  ) : step === 1 ? (
                    <m.div
                      key="step1"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.45, ease: LUX_EASE }}
                      className="space-y-5 sm:space-y-7"
                    >
                      {/* Objetivo */}
                      <div>
                        <span className={rotulo}>Objetivo</span>
                        <div className="grid grid-cols-2 gap-2 sm:gap-3">
                          {(
                            [
                              {
                                id: "vender",
                                label: "Comercialización / Venta",
                                corto: "Vender",
                              },
                              {
                                id: "alquilar",
                                label: "Gestión / Locación",
                                corto: "Alquilar",
                              },
                            ] as const
                          ).map((op) => (
                            <button
                              key={op.id}
                              type="button"
                              aria-pressed={operacion === op.id}
                              onClick={() => {
                                marcarInicio();
                                setOperacion(op.id);
                              }}
                              className={`${chipBase} py-2.5 px-3 sm:px-4 ${chipEstado(
                                operacion === op.id,
                              )}`}
                            >
                              <span className="sm:hidden">{op.corto}</span>
                              <span className="hidden sm:inline">
                                {op.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Tipología */}
                      <div>
                        <span className={rotulo}>Tipología</span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                          {TIPOS_INMUEBLE.map(({ id, label, corto, Icon }) => {
                            const active = tipo === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  marcarInicio();
                                  setTipo(id);
                                }}
                                className={`${chipBase} flex items-center gap-2 sm:gap-2.5 px-3 py-2 sm:p-3.5 text-left ${chipEstado(
                                  active,
                                )}`}
                              >
                                <Icon
                                  className={`w-4 h-4 shrink-0 ${
                                    active ? "text-[#DFC27D]" : "text-[#9A783C]"
                                  }`}
                                  strokeWidth={1.6}
                                />
                                <span className="truncate sm:hidden">
                                  {corto}
                                </span>
                                <span className="truncate hidden sm:inline">
                                  {label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Localidad en Río Negro */}
                      <div>
                        <span className={rotulo}>Localidad</span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {LOCALIDADES_RN.map((loc) => (
                            <button
                              key={loc}
                              type="button"
                              aria-pressed={localidad === loc}
                              onClick={() => {
                                marcarInicio();
                                setLocalidad(loc);
                              }}
                              className={`${chipBase} py-2 px-3 ${chipEstado(
                                localidad === loc,
                              )}`}
                            >
                              <span className="sm:hidden">
                                {LOCALIDAD_CORTA[loc] ?? loc}
                              </span>
                              <span className="hidden sm:inline">{loc}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Superficie */}
                      <div>
                        <span className={rotulo}>Superficie aproximada</span>
                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                          {RANGOS_SUPERFICIE.map((r, i) => (
                            <button
                              key={r}
                              type="button"
                              aria-pressed={superficie === r}
                              onClick={() => {
                                marcarInicio();
                                setSuperficie(r);
                              }}
                              className={`${chipBase} py-2 px-3 sm:px-3.5 sm:rounded-full ${
                                i === RANGOS_SUPERFICIE.length - 1
                                  ? "col-span-2"
                                  : ""
                              } ${chipEstado(superficie === r)}`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* CTA: en móvil queda fijo sobre la barra inferior mientras se completa el paso */}
                      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+80px)] lg:static z-10 pt-1 sm:pt-2">
                        <button
                          type="button"
                          onClick={irAPaso2}
                          className="btn-shimmer-ink w-full min-h-[52px] py-4 px-6 rounded-full text-[#F7F4EE] font-body text-[11px] font-medium uppercase tracking-[0.22em] inline-flex items-center justify-center gap-2 shadow-[0_18px_40px_-16px_rgba(22,21,19,0.45)] lg:shadow-none"
                        >
                          <span>Continuar</span>
                          <ArrowRight className="w-4 h-4 text-[#DFC27D]" />
                        </button>
                      </div>
                    </m.div>
                  ) : (
                    <m.div
                      key="step2"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.45, ease: LUX_EASE }}
                      className="space-y-4 sm:space-y-5"
                    >
                      <div className="p-4 rounded-2xl bg-[#F4F0E8] border border-[#161513]/[0.09] flex items-center justify-between gap-3 text-[14px] sm:text-xs font-body text-[#4E4A43]">
                        <span className="min-w-0">
                          {TIPOS_INMUEBLE.find((t) => t.id === tipo)?.label} ·{" "}
                          <strong className="text-[#9A783C] font-medium">
                            {localidad}
                          </strong>{" "}
                          · {superficie}
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="shrink-0 min-h-[44px] text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A783C] hover:text-[#161513] underline underline-offset-4"
                        >
                          Editar
                        </button>
                      </div>

                      <div>
                        <label
                          htmlFor="tasador-nombre"
                          className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-2"
                        >
                          Nombre y Apellido
                        </label>
                        <input
                          id="tasador-nombre"
                          type="text"
                          autoComplete="name"
                          value={nombre}
                          onChange={(e) => setNombre(e.target.value)}
                          placeholder="Ej: Martín Echeverría"
                          className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.14] px-4 py-3.5 text-base sm:text-sm font-body text-[#161513] placeholder:text-[#5E584F] focus:border-[#9A783C] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="tasador-tel"
                          className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-2"
                        >
                          Teléfono / WhatsApp
                        </label>
                        <input
                          id="tasador-tel"
                          type="tel"
                          autoComplete="tel"
                          value={telefono}
                          onChange={(e) => setTelefono(e.target.value)}
                          placeholder="+54 9 299 ..."
                          className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.14] px-4 py-3.5 text-base sm:text-sm font-body text-[#161513] placeholder:text-[#5E584F] focus:border-[#9A783C] focus:outline-none"
                        />
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="font-body text-sm sm:text-xs text-red-700"
                        >
                          {error}
                        </p>
                      )}

                      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-1 sm:pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="min-h-[48px] px-6 py-3 rounded-full border border-[#161513]/[0.18] bg-[#FCFBF8] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] font-body text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors"
                        >
                          ← Volver
                        </button>
                        <button
                          type="button"
                          onClick={solicitarTasacion}
                          disabled={enviando}
                          className="btn-shimmer-ink flex-1 min-h-[52px] py-4 px-6 rounded-full text-[#F7F4EE] font-body text-[11px] font-medium uppercase tracking-[0.22em] disabled:opacity-60"
                        >
                          {enviando
                            ? "Registrando..."
                            : "Solicitar tasación confidencial"}
                        </button>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </m.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
