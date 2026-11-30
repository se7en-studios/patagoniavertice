"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  m,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  Compass,
  Handshake,
  KeyRound,
  LoaderCircle,
  Lock,
  MessageCircle,
  Phone,
  Scale,
} from "lucide-react";
import { guardarLeadAltum, type TipoConsulta } from "@/app/actions/leads-altum";
import { track } from "@/lib/analytics";
import { WHATSAPP_NUMBER, WHATSAPP_URL } from "@/lib/constants";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";

/* ── Datos ─────────────────────────────────────────────────────────────── */

type Intencion = "vender" | "comprar" | "tasar";

const INTENCIONES: {
  id: Intencion;
  label: string;
  tipo: TipoConsulta;
  Icon: typeof KeyRound;
}[] = [
  { id: "vender", label: "Vender", tipo: "venta", Icon: KeyRound },
  { id: "comprar", label: "Comprar o invertir", tipo: "inversion", Icon: Compass },
  { id: "tasar", label: "Tasar", tipo: "tasacion", Icon: Scale },
];

const LOCALIDADES = [
  "Cipolletti",
  "Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
  "Otra",
] as const;

const GARANTIAS = [
  { Icon: Clock, texto: "Respuesta personal en el día hábil", corto: "Respuesta en el día hábil" },
  { Icon: Lock, texto: "Sus datos no se comparten con terceros", corto: "Datos reservados" },
  { Icon: Handshake, texto: "Sin costo ni compromiso de contratación", corto: "Sin costo ni compromiso" },
];

const TEL_HREF = "tel:+5492996095742";
const TEL_RE = /^[0-9 +()-]*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ORIGEN = "landing_cierre";

type Campo = "intencion" | "nombre" | "telefono" | "email";
type Errores = Partial<Record<Campo, string>>;
type Estado = "idle" | "enviando" | "ok" | "error";

/* ── Componente ────────────────────────────────────────────────────────── */

export default function CierreConsulta() {
  const uid = useId();
  const ids = {
    intencion: `${uid}-intencion`,
    nombre: `${uid}-nombre`,
    telefono: `${uid}-telefono`,
    email: `${uid}-email`,
    localidad: `${uid}-localidad`,
    mensaje: `${uid}-mensaje`,
  };
  const errId = (c: Campo) => `${ids[c]}-error`;

  const [intencion, setIntencion] = useState<Intencion | null>(null);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [localidad, setLocalidad] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [mensajeAbierto, setMensajeAbierto] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>("idle");
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const renderedAt = useRef(0);
  const resultadoRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    renderedAt.current = Date.now();
  }, []);

  /* Movimiento v12: encabezado desde la izquierda, tarjeta desde la derecha */
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useSafeReducedMotion();
  const [amplitud, setAmplitud] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setAmplitud(mq.matches ? 80 : 28);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const lateral = !reduced && amplitud > 0;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 25%"],
  });
  const entrada = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    mass: 0.5,
  });
  const xHeader = useTransform(entrada, [0, 1], [-amplitud, 0]);
  const xCard = useTransform(entrada, [0.1, 1], [amplitud, 0]);
  const opHeader = useTransform(entrada, [0, 0.6], [0.3, 1]);
  const opCard = useTransform(entrada, [0.15, 0.75], [0.3, 1]);
  const estilo = (x: MotionValue<number>, opacity: MotionValue<number>) =>
    lateral ? { x, opacity } : undefined;

  /* ── Validación ── */
  const validar = (): Errores => {
    const e: Errores = {};
    if (!intencion) e.intencion = "Elija qué desea hacer.";
    if (nombre.trim().length < 2) e.nombre = "Ingrese su nombre.";
    const tel = telefono.trim();
    const digitos = tel.replace(/\D/g, "").length;
    if (!tel) e.telefono = "Ingrese un WhatsApp o teléfono.";
    else if (!TEL_RE.test(tel))
      e.telefono = "Use sólo números, espacios y + - ( ).";
    else if (digitos < 8 || tel.length > 40)
      e.telefono = "Revise el número: incluya la característica (ej. 299 609 5742).";
    const mail = email.trim();
    if (mail && !EMAIL_RE.test(mail))
      e.email = "El email no parece válido (o déjelo vacío).";
    return e;
  };

  const limpiarError = (c: Campo) =>
    setErrores((prev) => {
      if (!prev[c]) return prev;
      const next = { ...prev };
      delete next[c];
      return next;
    });

  const intencionSel = INTENCIONES.find((i) => i.id === intencion);

  const textoWhatsApp = () => {
    const partes = [
      `Hola Estela, soy ${nombre.trim() || "—"}.`,
      intencionSel
        ? `Quisiera ${intencionSel.label.toLowerCase()}${
            localidad ? ` en ${localidad}` : ""
          }.`
        : localidad
          ? `Mi consulta es sobre ${localidad}.`
          : "",
      mensaje.trim(),
      telefono.trim() ? `Mi teléfono: ${telefono.trim()}.` : "",
      email.trim() ? `Mi email: ${email.trim()}.` : "",
    ].filter(Boolean);
    return partes.join(" ");
  };
  const whatsappConDatos = () =>
    nombre.trim() || intencion
      ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(textoWhatsApp())}`
      : WHATSAPP_URL;

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (estado === "enviando") return;
    const e = validar();
    setErrores(e);
    const primero = (["intencion", "nombre", "telefono", "email"] as Campo[]).find(
      (c) => e[c],
    );
    if (primero) {
      const el =
        primero === "intencion"
          ? formRef.current?.querySelector<HTMLInputElement>(
              'input[name="intencion"]',
            )
          : document.getElementById(ids[primero]);
      el?.focus();
      return;
    }
    if (!intencionSel) return;

    setEstado("enviando");
    setErrorServidor(null);
    const cuerpo = [
      `Consulta desde la landing (cierre): ${intencionSel.label}${
        localidad ? ` · ${localidad}` : ""
      }.`,
      mensaje.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const res = await guardarLeadAltum({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        email: email.trim() || undefined,
        tipo_consulta: intencionSel.tipo,
        mensaje: cuerpo,
        origen: ORIGEN,
        detalle: {
          intencion: intencionSel.label,
          localidad: localidad || "Sin especificar",
          seccion: "cierre",
        },
        empresa_web: honeypot,
        renderedAt: renderedAt.current,
      });
      if (!res?.success) {
        // Mensaje de validación del servidor (corto, en español)
        const msg = res?.error ?? "";
        setErrorServidor(msg && msg.length < 140 ? msg : null);
        setEstado("error");
        requestAnimationFrame(() => resultadoRef.current?.focus());
        return;
      }
      setEstado("ok");
      track("lead_submit", {
        origen: ORIGEN,
        intencion: intencionSel.id,
        localidad: localidad || "sin_especificar",
      });
    } catch {
      // Red caída o servidor sin base configurada: mensaje genérico + WhatsApp
      setErrorServidor(null);
      setEstado("error");
    }
    requestAnimationFrame(() => resultadoRef.current?.focus());
  };

  const nuevaConsulta = () => {
    setEstado("idle");
    setNombre("");
    setTelefono("");
    setEmail("");
    setMensaje("");
    setMensajeAbierto(false);
    setIntencion(null);
    renderedAt.current = Date.now();
  };

  /* ── Estilos compartidos ── */
  const label =
    "block font-body text-[13px] font-medium text-[#4E4A43] mb-1.5";
  const input = (conError: boolean) =>
    `block w-full min-h-[48px] rounded-xl border bg-[#FCFBF8] px-4 py-3 font-body text-[16px] text-[#161513] placeholder:text-[#8A8378] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5E29]/40 ${
      conError
        ? "border-[#A23B2A]"
        : "border-[#161513]/[0.16] hover:border-[#161513]/30 focus:border-[#7D5E29]"
    }`;
  const errorCls =
    "mt-1.5 flex items-start gap-1.5 font-body text-[13px] leading-snug text-[#A23B2A]";
  const describe = (c: Campo, extra?: string) =>
    [errores[c] ? errId(c) : null, extra].filter(Boolean).join(" ") || undefined;

  return (
    <section
      ref={sectionRef}
      id="sec-cierre"
      aria-labelledby={`${uid}-titulo`}
      className="relative overflow-clip border-t border-[#161513]/[0.08] bg-[#FCFBF8] py-12 text-[#161513] lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(720px circle at 85% 30%, rgba(154,120,60,0.07), transparent 62%)",
        }}
      />

      {/* Región viva persistente: anuncia el resultado del envío */}
      <p role="status" aria-live="polite" className="sr-only">
        {estado === "enviando"
          ? "Enviando su consulta…"
          : estado === "ok"
            ? "Consulta enviada. Estela le responderá dentro del día hábil."
            : estado === "error"
              ? "No pudimos registrar su consulta. Sus datos se conservaron; puede enviarlos por WhatsApp."
              : ""}
      </p>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-16">
          {/* ── Columna formulario ── */}
          <div className="lg:col-span-7">
            <m.header
              style={estilo(xHeader, opHeader)}
              className={`mb-5 lg:mb-10 ${lateral ? "will-change-transform" : ""}`}
            >
              <div className="mb-3 flex items-center gap-3 lg:mb-5">
                <span aria-hidden="true" className="h-px w-8 bg-[#9A783C]" />
                <span className="lux-eyebrow text-[11px] text-[#7D5E29]">
                  Consulta en 30 segundos
                </span>
              </div>
              <h2
                id={`${uid}-titulo`}
                className="lux-display text-[#161513]"
                style={{ fontSize: "clamp(2rem, 4vw, 3.4rem)" }}
              >
                El primer paso es{" "}
                <em className="rd-serif text-[#7D5E29]">
                  una conversación reservada.
                </em>
              </h2>
              <p className="mt-3 max-w-xl font-body text-[15px] leading-relaxed text-[#5E584F] lg:mt-5 lg:text-base">
                Estela le responde personalmente dentro del día hábil.
                Confidencial y sin compromiso.
              </p>
            </m.header>

            {estado === "ok" ? (
              <div
                ref={resultadoRef}
                tabIndex={-1}
                className="rounded-2xl border border-[#161513]/[0.1] bg-[#F7F4EE] p-6 focus:outline-none sm:p-8"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#161513] text-[#F7F4EE]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-[1.75rem] font-light leading-tight">
                  Gracias, {nombre.trim().split(" ")[0]}. Su consulta ya está en
                  manos de Estela.
                </p>
                <p className="mt-2 font-body text-[15px] leading-relaxed text-[#5E584F]">
                  Le escribirá al {telefono.trim()} dentro del día hábil. Si
                  prefiere no esperar, puede abrir la conversación ahora.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href={whatsappConDatos()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track("whatsapp_click", { origen: `${ORIGEN}_ok` })
                    }
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#161513] px-6 font-body text-[15px] font-medium text-[#F7F4EE] transition-colors hover:bg-[#7D5E29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5E29]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Escribir por WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={nuevaConsulta}
                    className="min-h-[48px] px-2 font-body text-[15px] text-[#4E4A43] underline decoration-[#161513]/25 underline-offset-4 hover:text-[#161513]"
                  >
                    Enviar otra consulta
                  </button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                noValidate
                onSubmit={onSubmit}
                className="space-y-4 lg:space-y-5"
                aria-describedby={`${uid}-oblig`}
              >
                <p id={`${uid}-oblig`} className="sr-only">
                  Los campos marcados con asterisco son obligatorios.
                </p>

                {/* Intención */}
                <fieldset
                  aria-describedby={describe("intencion")}
                  aria-invalid={errores.intencion ? true : undefined}
                >
                  <legend className={label}>
                    ¿Qué desea hacer?{" "}
                    <span aria-hidden="true" className="text-[#7D5E29]">
                      *
                    </span>
                  </legend>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {INTENCIONES.map(({ id, label: l, Icon }) => {
                      const activo = intencion === id;
                      return (
                        <label
                          key={id}
                          className={`relative flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center font-body text-[14px] leading-tight transition-colors duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#7D5E29]/50 has-[:focus-visible]:ring-offset-2 sm:flex-row sm:gap-2.5 sm:text-[15px] ${
                            activo
                              ? "border-[#161513] bg-[#161513] font-medium text-[#F7F4EE]"
                              : errores.intencion
                                ? "border-[#A23B2A] bg-[#FCFBF8] text-[#4E4A43]"
                                : "border-[#161513]/[0.16] bg-[#FCFBF8] text-[#4E4A43] hover:border-[#7D5E29]/60 hover:text-[#161513]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="intencion"
                            value={id}
                            checked={activo}
                            onChange={() => {
                              setIntencion(id);
                              limpiarError("intencion");
                            }}
                            className="sr-only"
                          />
                          <Icon
                            className={`hidden h-[18px] w-[18px] shrink-0 min-[400px]:block sm:block ${
                              activo ? "text-[#DFC27D]" : "text-[#7D5E29]"
                            }`}
                            aria-hidden="true"
                          />
                          {l}
                        </label>
                      );
                    })}
                  </div>
                  {errores.intencion && (
                    <p id={errId("intencion")} className={errorCls}>
                      <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errores.intencion}
                    </p>
                  )}
                </fieldset>

                {/* Nombre */}
                <div>
                  <label htmlFor={ids.nombre} className={label}>
                    Nombre y apellido{" "}
                    <span aria-hidden="true" className="text-[#7D5E29]">
                      *
                    </span>
                  </label>
                  <input
                    id={ids.nombre}
                    name="nombre"
                    type="text"
                    autoComplete="name"
                    autoCapitalize="words"
                    enterKeyHint="next"
                    required
                    aria-required="true"
                    maxLength={120}
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      limpiarError("nombre");
                    }}
                    aria-invalid={errores.nombre ? true : undefined}
                    aria-describedby={describe("nombre")}
                    className={input(!!errores.nombre)}
                  />
                  {errores.nombre && (
                    <p id={errId("nombre")} className={errorCls}>
                      <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errores.nombre}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
                  {/* Teléfono */}
                  <div>
                    <label htmlFor={ids.telefono} className={label}>
                      WhatsApp o teléfono{" "}
                      <span aria-hidden="true" className="text-[#7D5E29]">
                        *
                      </span>
                    </label>
                    <input
                      id={ids.telefono}
                      name="telefono"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      placeholder="299 609 5742"
                      required
                      aria-required="true"
                      maxLength={40}
                      value={telefono}
                      onChange={(e) => {
                        setTelefono(e.target.value);
                        limpiarError("telefono");
                      }}
                      aria-invalid={errores.telefono ? true : undefined}
                      aria-describedby={describe("telefono")}
                      className={input(!!errores.telefono)}
                    />
                    {errores.telefono && (
                      <p id={errId("telefono")} className={errorCls}>
                        <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {errores.telefono}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor={ids.email} className={label}>
                      Email{" "}
                      <span className="font-normal text-[#5E584F]">(opcional)</span>
                    </label>
                    <input
                      id={ids.email}
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      maxLength={254}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        limpiarError("email");
                      }}
                      aria-invalid={errores.email ? true : undefined}
                      aria-describedby={describe("email")}
                      className={input(!!errores.email)}
                    />
                    {errores.email && (
                      <p id={errId("email")} className={errorCls}>
                        <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {errores.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Localidad */}
                <div>
                  <label htmlFor={ids.localidad} className={label}>
                    Localidad{" "}
                    <span className="font-normal text-[#5E584F]">(opcional)</span>
                  </label>
                  <div className="relative">
                    <select
                      id={ids.localidad}
                      name="localidad"
                      value={localidad}
                      onChange={(e) => setLocalidad(e.target.value)}
                      className={`${input(false)} appearance-none pr-11 ${
                        localidad ? "" : "text-[#5E584F]"
                      }`}
                    >
                      <option value="">Elegir localidad</option>
                      {LOCALIDADES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E584F]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Mensaje opcional colapsado */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mensajeAbierto}
                    aria-controls={ids.mensaje}
                    onClick={() => setMensajeAbierto((v) => !v)}
                    className="inline-flex min-h-[44px] items-center gap-2 font-body text-[15px] text-[#4E4A43] underline decoration-[#161513]/25 underline-offset-4 hover:text-[#161513]"
                  >
                    {mensajeAbierto ? "Ocultar mensaje" : "Agregar un mensaje (opcional)"}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ${
                        mensajeAbierto ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div id={ids.mensaje} hidden={!mensajeAbierto} className="mt-2">
                    <label htmlFor={`${ids.mensaje}-campo`} className="sr-only">
                      Mensaje
                    </label>
                    <textarea
                      id={`${ids.mensaje}-campo`}
                      name="mensaje"
                      rows={3}
                      maxLength={2000}
                      placeholder="Por ejemplo: casa de 3 dormitorios, plazos, presupuesto orientativo…"
                      value={mensaje}
                      onChange={(e) => setMensaje(e.target.value)}
                      className={`${input(false)} resize-y`}
                    />
                  </div>
                </div>

                {/* Honeypot: invisible para personas */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Empresa
                    <input
                      type="text"
                      name="empresa_web"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
                  <button
                    type="submit"
                    disabled={estado === "enviando"}
                    aria-disabled={estado === "enviando"}
                    className="group inline-flex min-h-[52px] w-full scroll-mb-28 items-center justify-center gap-3 rounded-full bg-[#161513] px-7 font-body text-[15px] font-medium text-[#F7F4EE] transition-colors duration-300 hover:bg-[#7D5E29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5E29] disabled:cursor-wait disabled:opacity-80 sm:w-auto"
                  >
                    {estado === "enviando" ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        Enviar consulta
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
                  <p className="hidden font-body text-[13px] text-[#5E584F] sm:block">
                    <Lock className="mr-1 inline h-3.5 w-3.5 -translate-y-px" aria-hidden="true" />
                    Sólo Estela verá sus datos.
                  </p>
                </div>

                {/* Resultado (error) */}
                <div>
                  {estado === "error" && (
                    <div
                      ref={resultadoRef}
                      tabIndex={-1}
                      className="rounded-2xl border border-[#A23B2A]/30 bg-[#FBF1EE] p-5 focus:outline-none"
                    >
                      <p className="flex items-start gap-2 font-body text-[15px] font-medium text-[#7A2A1D]">
                        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        {errorServidor ||
                          "No pudimos registrar su consulta en este momento."}
                      </p>
                      <p className="mt-1.5 font-body text-[14px] leading-relaxed text-[#4E4A43]">
                        Sus datos siguen aquí. Puede enviarlos ya mismo por
                        WhatsApp con un toque, o reintentar.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <a
                          href={whatsappConDatos()}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            track("whatsapp_click", { origen: `${ORIGEN}_error` })
                          }
                          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#161513] px-6 font-body text-[15px] font-medium text-[#F7F4EE] transition-colors hover:bg-[#7D5E29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5E29]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          Enviar por WhatsApp
                        </a>
                        <button
                          type="submit"
                          className="min-h-[48px] px-2 font-body text-[15px] text-[#4E4A43] underline decoration-[#161513]/25 underline-offset-4 hover:text-[#161513]"
                        >
                          Reintentar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* ── Tarjeta de Estela ── */}
          <m.aside
            aria-label="Contacto directo con Estela Mari Rojas"
            style={estilo(xCard, opCard)}
            className={`lg:col-span-5 lg:self-start lg:sticky lg:top-28 ${
              lateral ? "will-change-transform" : ""
            }`}
          >
            <div className="rounded-2xl border border-[#161513]/[0.1] bg-[#EFEAE0] p-4 sm:p-7 lg:p-8">
              <div className="flex items-center gap-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-1 ring-[#9A783C] ring-offset-2 ring-offset-[#EFEAE0] lg:h-20 lg:w-20">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="80px"
                    placeholder="blur"
                    blurDataURL={LUXURY_BLUR_DATA_URL}
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <p className="font-display text-[1.5rem] font-light leading-tight text-[#161513] lg:text-[1.75rem]">
                    Estela Mari Rojas
                  </p>
                  <p className="mt-0.5 font-body text-[13px] text-[#4E4A43]">
                    Martillera y Corredora Pública
                    <br />
                    <span className="text-[#7D5E29]">Mat. 35 RP 2026</span>
                  </p>
                </div>
              </div>

              <p className="mt-5 hidden font-body text-[13px] font-medium text-[#4E4A43] lg:block">
                ¿Prefiere hablar directamente?
              </p>
              <ul className="mt-4 grid grid-cols-3 gap-2 lg:mt-2">
                <li>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("whatsapp_click", { origen: ORIGEN })}
                    className="flex min-h-[56px] flex-col lg:min-h-[64px] items-center justify-center gap-1 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-1 font-body text-[13px] text-[#161513] transition-colors duration-300 hover:border-[#161513] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5E29]"
                  >
                    <MessageCircle className="h-[18px] w-[18px] text-[#7D5E29]" aria-hidden="true" />
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a
                    href={TEL_HREF}
                    onClick={() =>
                      track("cta_click", { origen: ORIGEN, accion: "llamar" })
                    }
                    className="flex min-h-[56px] flex-col lg:min-h-[64px] items-center justify-center gap-1 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-1 font-body text-[13px] text-[#161513] transition-colors duration-300 hover:border-[#161513] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5E29]"
                  >
                    <Phone className="h-[18px] w-[18px] text-[#7D5E29]" aria-hidden="true" />
                    Llamar
                  </a>
                </li>
                <li>
                  <Link
                    href="/contacto#agendar"
                    onClick={() =>
                      track("cta_click", { origen: ORIGEN, accion: "agendar" })
                    }
                    className="flex min-h-[56px] flex-col lg:min-h-[64px] items-center justify-center gap-1 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-1 font-body text-[13px] text-[#161513] transition-colors duration-300 hover:border-[#161513] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5E29]"
                  >
                    <CalendarDays className="h-[18px] w-[18px] text-[#7D5E29]" aria-hidden="true" />
                    Agendar
                  </Link>
                </li>
              </ul>

              <ul className="mt-4 grid grid-cols-3 gap-2 border-t border-[#161513]/[0.1] pt-4 lg:mt-5 lg:grid-cols-1 lg:gap-0 lg:space-y-2.5 lg:pt-5">
                {GARANTIAS.map(({ Icon, texto, corto }) => (
                  <li
                    key={texto}
                    className="flex flex-col items-center gap-1.5 text-center font-body text-[13px] leading-snug text-[#4E4A43] lg:flex-row lg:gap-3 lg:text-left lg:text-[14px]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCFBF8] text-[#7D5E29]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="lg:hidden">{corto}</span>
                    <span className="hidden lg:inline">{texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          </m.aside>
        </div>
      </div>
    </section>
  );
}
