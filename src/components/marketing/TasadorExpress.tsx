"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m, AnimatePresence, MotionConfig } from "framer-motion";
import {
  Home,
  Building2,
  Compass,
  Trees,
  Store,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { guardarLeadAltum } from "@/app/actions/leads-altum";
import { track } from "@/lib/analytics";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { LUX_EASE } from "@/lib/animation-config";
import { SplitLineReveal, HairlineReveal } from "@/components/ui/LuxuryMotion";

const TIPOS_INMUEBLE = [
  { id: "casa", label: "Residencia / Casa", Icon: Home },
  { id: "depto", label: "Departamento", Icon: Building2 },
  { id: "terreno", label: "Lote / Terreno", Icon: Compass },
  { id: "chacra", label: "Chacra / Finca", Icon: Trees },
  { id: "comercial", label: "Activo Comercial", Icon: Store },
];

const LOCALIDADES_RN = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
  "Otras localidades de Río Negro",
];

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

  return (
    <MotionConfig reducedMotion="user">
      <section
        className="py-20 lg:py-28 relative overflow-hidden bg-[#EFEAE0] text-[#161513] border-t border-[#161513]/[0.08]"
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Columna Izquierda */}
            <div className="lg:col-span-5 space-y-7 lg:sticky lg:top-28">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#9A783C]" />
                <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                  Tasación Pericial Confidencial
                </span>
              </div>

              <h2
                className="lux-display text-[#161513]"
                style={{ fontSize: "clamp(2.35rem, 4.2vw, 3.6rem)" }}
              >
                <SplitLineReveal>Valuación real de su</SplitLineReveal>
                <SplitLineReveal delay={0.1}>
                  patrimonio en{" "}
                  <em className="rd-serif text-[#9A783C]">Río Negro.</em>
                </SplitLineReveal>
              </h2>

              <HairlineReveal variant="light" />

              <p className="font-body text-sm lg:text-base text-[#4E4A43] leading-relaxed font-normal">
                Cada inmueble único requiere un estudio técnico individual.
                Elaboramos dictámenes confidenciales con firma colegiada, sin
                estimaciones genéricas automáticas.
              </p>

              {/* Ficha cualitativa de la localidad seleccionada con crossfade */}
              <div className="lux-light-surface rounded-2xl p-6 space-y-4 overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#161513]/[0.09] pb-3">
                  <span className="lux-eyebrow text-[9.5px] text-[#9A783C]">
                    Criterio Territorial · {localidad}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#9A783C]" />
                </div>
                <AnimatePresence mode="wait">
                  <m.div
                    key={localidad}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.4, ease: LUX_EASE }}
                    className="space-y-3 text-xs font-body"
                  >
                    <div>
                      <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#5E584F]">
                        Dinámica del sector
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

              <div className="flex items-center gap-3.5 pt-2">
                <div className="relative w-11 h-11 rounded-full overflow-hidden ring-1 ring-[#9A783C]/70 shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="44px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <p className="font-display text-base text-[#161513]">
                    Estela Mari Rojas
                  </p>
                  <p className="font-body text-xs text-[#5E584F]">
                    Martillera Pública · Mat. 35 RP 2026 · Río Negro
                  </p>
                </div>
              </div>

              <Link
                href="/tasaciones"
                className="inline-flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.2em] text-[#9A783C] hover:text-[#161513] transition-colors pt-1"
              >
                <span>¿Dictamen para banco o sucesión? Ir a Tasaciones Oficiales</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Columna Derecha: Formulario Elegante en 2 Pasos */}
            <div className="lg:col-span-7">
              <div className="lux-light-surface rounded-3xl p-7 sm:p-10">
                <div className="flex items-center justify-between border-b border-[#161513]/[0.09] pb-5 mb-7">
                  <div>
                    <span className="lux-eyebrow text-[10px] text-[#9A783C] block">
                      Solicitud Privada · Paso 0{step} de 02
                    </span>
                    <h3 className="font-display text-2xl text-[#161513] mt-1">
                      {step === 1
                        ? "Características del inmueble"
                        : "Datos para recibir su informe"}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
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
                      <p className="font-body text-sm text-[#4E4A43] max-w-md mx-auto leading-relaxed">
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
                        className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#161513]/20 px-5 py-2 font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors"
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
                      className="space-y-7"
                    >
                      {/* Objetivo */}
                      <div>
                        <span className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-3">
                          Objetivo de la valuación
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                          {(
                            [
                              {
                                id: "vender",
                                label: "Comercialización / Venta",
                              },
                              { id: "alquilar", label: "Gestión / Locación" },
                            ] as const
                          ).map((op) => (
                            <button
                              key={op.id}
                              type="button"
                              onClick={() => {
                                marcarInicio();
                                setOperacion(op.id);
                              }}
                              className={`py-3 px-4 rounded-xl border font-body text-xs transition-all duration-400 ${
                                operacion === op.id
                                  ? "border-[#161513] bg-[#161513] text-[#F7F4EE] font-medium"
                                  : "border-[#161513]/[0.12] bg-[#F7F4EE]/70 text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]"
                              }`}
                            >
                              {op.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Tipología */}
                      <div>
                        <span className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-3">
                          Tipología
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {TIPOS_INMUEBLE.map(({ id, label, Icon }) => {
                            const active = tipo === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => {
                                  marcarInicio();
                                  setTipo(id);
                                }}
                                className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-left transition-all duration-400 ${
                                  active
                                    ? "border-[#161513] bg-[#161513] text-[#F7F4EE]"
                                    : "border-[#161513]/[0.12] bg-[#F7F4EE]/70 text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]"
                                }`}
                              >
                                <Icon
                                  className={`w-4 h-4 shrink-0 ${
                                    active ? "text-[#DFC27D]" : "text-[#9A783C]"
                                  }`}
                                  strokeWidth={1.6}
                                />
                                <span className="font-body text-xs truncate">
                                  {label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Localidad en Río Negro */}
                      <div>
                        <span className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-3">
                          Localidad (Provincia de Río Negro)
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {LOCALIDADES_RN.map((loc) => (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => {
                                marcarInicio();
                                setLocalidad(loc);
                              }}
                              className={`py-2.5 px-3 rounded-xl border font-body text-xs transition-all duration-400 ${
                                localidad === loc
                                  ? "border-[#161513] bg-[#161513] text-[#F7F4EE] font-medium"
                                  : "border-[#161513]/[0.12] bg-[#F7F4EE]/70 text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]"
                              }`}
                            >
                              {loc}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Superficie */}
                      <div>
                        <span className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#5E584F] mb-3">
                          Superficie aproximada
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {RANGOS_SUPERFICIE.map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => {
                                marcarInicio();
                                setSuperficie(r);
                              }}
                              className={`py-2 px-3.5 rounded-full border font-body text-xs transition-all duration-400 ${
                                superficie === r
                                  ? "border-[#161513] bg-[#161513] text-[#F7F4EE] font-medium"
                                  : "border-[#161513]/[0.12] bg-[#F7F4EE]/70 text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]"
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="btn-shimmer-ink w-full py-4 px-6 rounded-full text-[#F7F4EE] font-body text-[11px] font-medium uppercase tracking-[0.22em] inline-flex items-center justify-center gap-2"
                        >
                          <span>Continuar con la Solicitud</span>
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
                      className="space-y-5"
                    >
                      <div className="p-4 rounded-2xl bg-[#F4F0E8] border border-[#161513]/[0.09] flex flex-wrap items-center justify-between gap-2 text-xs font-body text-[#4E4A43]">
                        <span>
                          {TIPOS_INMUEBLE.find((t) => t.id === tipo)?.label} ·{" "}
                          <strong className="text-[#9A783C] font-medium">
                            {localidad}
                          </strong>{" "}
                          · {superficie}
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A783C] hover:text-[#161513] underline underline-offset-4"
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
                          value={nombre}
                          onChange={(e) => setNombre(e.target.value)}
                          placeholder="Ej: Martín Echeverría"
                          className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.14] px-4 py-3.5 text-sm font-body text-[#161513] placeholder:text-[#5E584F] focus:border-[#9A783C] focus:outline-none"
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
                          value={telefono}
                          onChange={(e) => setTelefono(e.target.value)}
                          placeholder="+54 9 299 ..."
                          className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.14] px-4 py-3.5 text-sm font-body text-[#161513] placeholder:text-[#5E584F] focus:border-[#9A783C] focus:outline-none"
                        />
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="font-body text-xs text-red-700"
                        >
                          {error}
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="px-6 py-3.5 rounded-full border border-[#161513]/[0.18] bg-[#FCFBF8] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] font-body text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors"
                        >
                          ← Volver
                        </button>
                        <button
                          type="button"
                          onClick={solicitarTasacion}
                          disabled={enviando}
                          className="btn-shimmer-ink flex-1 py-4 px-6 rounded-full text-[#F7F4EE] font-body text-[11px] font-medium uppercase tracking-[0.22em] disabled:opacity-60"
                        >
                          {enviando
                            ? "Registrando..."
                            : "Solicitar Tasación Confidencial"}
                        </button>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
