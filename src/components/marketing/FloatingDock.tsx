"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Phone, ShieldCheck, X } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { track } from "@/lib/analytics";
import { LUX_EASE } from "@/lib/animation-config";
import {
  guardarLeadAltum,
  type TipoConsulta,
} from "@/app/actions/leads-altum";

export type ConciergeMode = "adquirir" | "vender" | "tasacion";

export const CONCIERGE_EVENT = "altum:open-concierge";

interface OpenConciergeDetail {
  mode?: ConciergeMode;
}

export function openPrivateConcierge(mode?: ConciergeMode): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<OpenConciergeDetail>(CONCIERGE_EVENT, {
      detail: mode ? { mode } : undefined,
    }),
  );
}

const MODES: ReadonlyArray<{
  id: ConciergeMode;
  label: string;
  eyebrow: string;
  headline: string;
  ctaLabel: string;
  tipoConsulta: TipoConsulta;
}> = [
  {
    id: "adquirir",
    label: "Adquirir",
    eyebrow: "Cartera Privada · Río Negro",
    headline: "Búsqueda confidencial a medida",
    ctaLabel: "Consultar por WhatsApp Privado",
    tipoConsulta: "inversion",
  },
  {
    id: "vender",
    label: "Vender Off-Market",
    eyebrow: "Representación Exclusiva",
    headline: "Comercialización reservada de su activo",
    ctaLabel: "Coordinar Representación Privada",
    tipoConsulta: "venta",
  },
  {
    id: "tasacion",
    label: "Tasación 48 hs",
    eyebrow: "Dictamen Oficial · Mat. 35 RP 2026",
    headline: "Valuación pericial colegiada en 48 hs",
    ctaLabel: "Solicitar Dictamen por WhatsApp",
    tipoConsulta: "tasacion",
  },
];

const LOCALIDADES_RIO_NEGRO = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
] as const;

type LocalidadRioNegro = (typeof LOCALIDADES_RIO_NEGRO)[number];

const TIPOLOGIAS = [
  "Residencia",
  "Lote Exclusivo",
  "Chacra / Finca",
  "Desarrollo",
] as const;

type Tipologia = (typeof TIPOLOGIAS)[number];

const PHONE_ALLOWED_RE = /^[0-9 +()-]+$/;

function buildConfidentialMessage(
  mode: ConciergeMode,
  localidad: LocalidadRioNegro,
  tipologia: Tipologia,
  nombre: string,
): string {
  const saludoNombre = nombre ? ` Mi nombre es ${nombre}.` : "";

  if (mode === "vender") {
    return `Hola Estela Mari Rojas (ALTUM SCI), deseo conversar de forma confidencial sobre la representación off-market de una propiedad (${tipologia}) en ${localidad}, Provincia de Río Negro.${saludoNombre}`;
  }

  if (mode === "tasacion") {
    return `Hola Estela Mari Rojas (ALTUM SCI), solicito una tasación pericial colegiada en 48 hs para un inmueble (${tipologia}) en ${localidad}, Provincia de Río Negro.${saludoNombre}`;
  }

  return `Hola Estela Mari Rojas (ALTUM SCI), deseo consultar de manera reservada por la adquisición de ${tipologia} en ${localidad}, Provincia de Río Negro.${saludoNombre}`;
}

export default function FloatingDock() {
  const prefersReducedMotion = useReducedMotion();
  const mountedAtRef = useRef<number>(Date.now());

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mode, setMode] = useState<ConciergeMode>("adquirir");
  const [localidad, setLocalidad] = useState<LocalidadRioNegro>("Cipolletti");
  const [tipologia, setTipologia] = useState<Tipologia>("Residencia");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "note";
    text: string;
  } | null>(null);

  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];

  useEffect(() => {
    const handleOpenEvent = (event: Event) => {
      const customEvent = event as CustomEvent<OpenConciergeDetail | undefined>;
      const requestedMode = customEvent.detail?.mode;
      if (
        requestedMode === "adquirir" ||
        requestedMode === "vender" ||
        requestedMode === "tasacion"
      ) {
        setMode(requestedMode);
      }
      setFeedback(null);
      setDrawerOpen(true);
    };

    window.addEventListener(CONCIERGE_EVENT, handleOpenEvent);
    return () => {
      window.removeEventListener(CONCIERGE_EVENT, handleOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const cleanNombre = nombre.trim();
    const cleanTelefono = telefono.trim();
    const message = buildConfidentialMessage(
      mode,
      localidad,
      tipologia,
      cleanNombre,
    );
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message,
    )}`;

    // Launch WhatsApp synchronously inside the user gesture to avoid popup blocking
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    track("whatsapp_click", {
      origen: "concierge_drawer",
      modalidad: mode,
      localidad,
      tipologia,
    });

    const hasValidPhone =
      cleanTelefono.length >= 6 && PHONE_ALLOWED_RE.test(cleanTelefono);
    const hasContactData = cleanNombre.length >= 2 || cleanTelefono.length > 0;

    if (!hasContactData) {
      setFeedback({
        tone: "ok",
        text: "Canal directo de WhatsApp abierto con su selección.",
      });
      return;
    }

    if (!hasValidPhone) {
      setFeedback({
        tone: "note",
        text: "WhatsApp abierto. Ingrese un WhatsApp válido si desea registro en despacho.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await guardarLeadAltum({
        nombre:
          cleanNombre.length >= 2
            ? cleanNombre
            : "Consulta Privada Concierge",
        telefono: cleanTelefono,
        tipo_consulta: activeMode.tipoConsulta,
        mensaje: message,
        origen: "concierge_drawer",
        detalle: {
          modalidad: activeMode.label,
          localidad,
          tipologia,
        },
        empresa_web: honeypot,
        renderedAt: mountedAtRef.current,
      });

      if (result.success) {
        track("lead_submit", {
          origen: "concierge_drawer",
          modalidad: mode,
          localidad,
          tipologia,
        });
        setNombre("");
        setTelefono("");
        setFeedback({
          tone: "ok",
          text: "Solicitud registrada en despacho privado · WhatsApp abierto.",
        });
      } else {
        setFeedback({
          tone: "note",
          text: result.error ?? "WhatsApp abierto para atención inmediata.",
        });
      }
    } catch {
      setFeedback({
        tone: "note",
        text: "WhatsApp abierto para atención directa con Estela Mari Rojas.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Desktop Floating Trigger Pill */}
      <div className="hidden lg:block fixed bottom-6 right-6 z-50">
        <motion.button
          type="button"
          onClick={() => {
            setFeedback(null);
            setDrawerOpen((prev) => !prev);
          }}
          aria-label={
            drawerOpen ? "Cerrar Concierge Privado" : "Abrir Concierge Privado"
          }
          aria-expanded={drawerOpen}
          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.35, ease: LUX_EASE }
          }
          className="flex items-center gap-3 pl-2 pr-4 py-2 rounded-full bg-[#0C121E]/[0.92] backdrop-blur-xl text-[#F4EFE6] border border-dorado/35 shadow-[0_20px_48px_-14px_rgba(0,0,0,0.85)] hover:border-champagne transition-colors duration-500"
        >
          <div className="relative w-8 h-8 rounded-full overflow-hidden ring-1 ring-dorado/75 shrink-0">
            <Image
              src="/estela-avatar.jpg"
              alt="Estela Mari Rojas"
              fill
              sizes="32px"
              className="object-cover"
            />
          </div>
          <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/90">
            {drawerOpen ? "Cerrar" : "Concierge Privado"}
          </span>
          <span className="w-6 h-6 rounded-full bg-dorado/20 text-champagne flex items-center justify-center">
            {drawerOpen ? (
              <X className="w-3 h-3" />
            ) : (
              <ArrowUpRight className="w-3.5 h-3.5" />
            )}
          </span>
        </motion.button>
      </div>

      {/* Slide-Over Private Office Drawer (accessible on all viewports) */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="altum-concierge-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.35, ease: LUX_EASE }
              }
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-[80] bg-[#04060B]/[0.72] backdrop-blur-sm"
            />

            <motion.aside
              key="altum-concierge-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="altum-concierge-title"
              initial={
                prefersReducedMotion ? { opacity: 0 } : { x: "100%" }
              }
              animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.55, ease: LUX_EASE }
              }
              className="fixed inset-y-0 right-0 z-[90] w-full max-w-md bg-[#080C15]/[0.96] backdrop-blur-2xl border-l border-dorado/25 text-[#F4EFE6] shadow-[-24px_0_80px_rgba(0,0,0,0.88)] flex flex-col"
            >
              {/* Architectural top champagne hairline */}
              <div
                aria-hidden="true"
                className="h-px w-full bg-gradient-to-r from-transparent via-champagne/45 to-transparent shrink-0"
              />

              {/* Drawer Header */}
              <div className="px-6 pt-6 pb-5 border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden ring-1 ring-dorado/75 shrink-0">
                    <Image
                      src="/estela-avatar.jpg"
                      alt="Estela Mari Rojas"
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-body text-[9.5px] uppercase tracking-[0.24em] text-champagne truncate">
                      Mat. 35 RP 2026 · Despacho Privado
                    </span>
                    <h2
                      id="altum-concierge-title"
                      className="font-display text-2xl text-[#F4EFE6] leading-tight truncate mt-0.5"
                    >
                      Estela Mari Rojas
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Cerrar despacho privado"
                  className="w-8 h-8 rounded-full border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] hover:border-champagne/50 flex items-center justify-center text-[#F4EFE6]/65 hover:text-champagne transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Scrollable Body */}
              <form
                onSubmit={handleSubmit}
                className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
              >
                {/* Animated 3-Mode Pill Switcher */}
                <div
                  role="tablist"
                  aria-label="Modalidad de atención privada"
                  className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.08]"
                >
                  {MODES.map((tab) => {
                    const isActive = tab.id === mode;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setMode(tab.id);
                          setFeedback(null);
                        }}
                        className={`relative py-2 px-2 rounded-full font-body text-[10px] uppercase tracking-[0.14em] transition-colors duration-300 ${
                          isActive
                            ? "text-champagne"
                            : "text-[#F4EFE6]/55 hover:text-[#F4EFE6]/85"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="drawer-mode"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.01 }
                                : { duration: 0.42, ease: LUX_EASE }
                            }
                            className="absolute inset-0 rounded-full bg-dorado/[0.18] border border-champagne/45 shadow-[inset_0_1px_0_rgba(223,194,125,0.18)]"
                          />
                        )}
                        <span className="relative z-10 block truncate">
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Editorial Context Heading */}
                <div className="space-y-1">
                  <span className="block font-body text-[10px] uppercase tracking-[0.24em] text-dorado">
                    {activeMode.eyebrow}
                  </span>
                  <p className="font-display text-2xl text-[#F4EFE6] font-light leading-snug">
                    {activeMode.headline}
                  </p>
                </div>

                {/* Exclusive Provincia de Río Negro Locality Chips */}
                <fieldset className="space-y-2.5">
                  <legend className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/55">
                    Jurisdicción · Provincia de Río Negro
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {LOCALIDADES_RIO_NEGRO.map((loc) => {
                      const selected = localidad === loc;
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => setLocalidad(loc)}
                          aria-pressed={selected}
                          className={`px-3.5 py-1.5 rounded-full font-body text-xs tracking-[0.02em] border transition-colors duration-300 ${
                            selected
                              ? "bg-dorado/[0.18] border-champagne/65 text-champagne"
                              : "bg-white/[0.02] border-white/[0.09] text-[#F4EFE6]/70 hover:border-dorado/40 hover:text-[#F4EFE6]"
                          }`}
                        >
                          {loc}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Property Type Chips */}
                <fieldset className="space-y-2.5">
                  <legend className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/55">
                    Tipología del Activo
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {TIPOLOGIAS.map((tipo) => {
                      const selected = tipologia === tipo;
                      return (
                        <button
                          key={tipo}
                          type="button"
                          onClick={() => setTipologia(tipo)}
                          aria-pressed={selected}
                          className={`px-3.5 py-2.5 rounded-xl font-body text-xs text-left border transition-colors duration-300 ${
                            selected
                              ? "bg-dorado/[0.16] border-champagne/65 text-champagne"
                              : "bg-white/[0.02] border-white/[0.08] text-[#F4EFE6]/[0.72] hover:border-dorado/40 hover:text-[#F4EFE6]"
                          }`}
                        >
                          {tipo}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Minimalist Contact Inputs (Optional / Quick-Submit) */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/55">
                      Contacto Directo
                    </span>
                    <span className="font-body text-[10px] text-[#F4EFE6]/40">
                      Opcional · Envío rápido
                    </span>
                  </div>

                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="empresa_web"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div className="space-y-2.5">
                    <input
                      type="text"
                      name="nombre"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Nombre y apellido"
                      autoComplete="name"
                      maxLength={120}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.1] focus:border-champagne/65 focus:outline-none font-body text-sm text-[#F4EFE6] placeholder:text-[#F4EFE6]/35 transition-colors"
                    />
                    <input
                      type="tel"
                      name="telefono"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="WhatsApp (ej. +54 9 299 ...)"
                      autoComplete="tel"
                      maxLength={40}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.1] focus:border-champagne/65 focus:outline-none font-body text-sm text-[#F4EFE6] placeholder:text-[#F4EFE6]/35 transition-colors"
                    />
                  </div>
                </div>

                {/* Submit Action */}
                <div className="space-y-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-5 rounded-full btn-shimmer text-[#070A10] font-body text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Registrando solicitud..."
                        : activeMode.ctaLabel}
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </button>

                  {feedback && (
                    <div
                      role="status"
                      className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-body text-xs ${
                        feedback.tone === "ok"
                          ? "bg-dorado/10 border-champagne/35 text-champagne"
                          : "bg-white/[0.03] border-white/[0.1] text-[#F4EFE6]/75"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0 text-champagne" />
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  <p className="flex items-center gap-2 font-body text-[11px] text-[#F4EFE6]/45">
                    <ShieldCheck className="w-3.5 h-3.5 text-dorado/80 shrink-0" />
                    <span>
                      Absoluta reserva profesional · Jurisdicción exclusiva
                      Provincia de Río Negro.
                    </span>
                  </p>
                </div>
              </form>

              {/* Drawer Footer: Direct Click-to-Call */}
              <div className="px-6 py-4 border-t border-white/[0.08] bg-[#060911]/85 flex items-center justify-between gap-3 shrink-0">
                <span className="font-body text-[10px] uppercase tracking-[0.2em] text-[#F4EFE6]/50">
                  Línea Directa · Río Negro
                </span>
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  onClick={() =>
                    track("cta_click", {
                      origen: "concierge_drawer",
                      accion: "llamar",
                    })
                  }
                  className="text-champagne hover:text-[#F4EFE6] font-body text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>+54 9 299 609-5742</span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
