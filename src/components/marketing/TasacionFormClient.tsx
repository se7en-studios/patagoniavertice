"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, MessageCircle, ShieldCheck, ArrowRight } from "lucide-react";
import { guardarLeadAltum } from "@/app/actions/leads-altum";
import { track } from "@/lib/analytics";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { captureUtmAttribution, getUtmAttribution } from "@/lib/utm";

const LOCALIDADES_RN = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
  "Otra localidad de Río Negro",
] as const;

const TIPOLOGIAS = [
  "Casa / Residencia",
  "Lote / Terreno",
  "Chacra / Campo",
  "Departamento",
  "Desarrollo",
] as const;

const ESTADOS_DOCUMENTALES = [
  "Escritura inmediata",
  "Boleto",
  "Sucesión / En trámite",
] as const;

const FINALIDADES = [
  "Venta confidencial",
  "Valuación bancaria / notarial",
  "Partición / Sucesión",
] as const;

const FIELD =
  "w-full bg-[#F7F4EE] border border-[#161513]/15 rounded-2xl px-4 py-3 font-body text-[#161513] text-sm focus:outline-none focus:border-[#9A783C] transition-colors placeholder:text-[#5E584F]/70 [&>option]:bg-[#FCFBF8] [&>option]:text-[#161513]";

const LABEL =
  "font-body text-[#9A783C] font-medium text-[10px] tracking-[0.22em] uppercase mb-2 block";

function readDirectUrlUtms(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const sp = new URLSearchParams(window.location.search);
    const out: Record<string, string> = {};
    for (const key of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
    ]) {
      const val = sp.get(key)?.trim();
      if (val) out[key] = val.slice(0, 160);
    }
    return out;
  } catch {
    return {};
  }
}

interface ResumenEnvio {
  nombre: string;
  localidad: string;
  tipologia: string;
  superficie: string;
  estadoDocumental: string;
  finalidad: string;
}

export default function TasacionFormClient() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [localidad, setLocalidad] = useState<string>(LOCALIDADES_RN[0]);
  const [tipologia, setTipologia] = useState<string>(TIPOLOGIAS[0]);
  const [superficie, setSuperficie] = useState("");
  const [estadoDocumental, setEstadoDocumental] = useState<string>(
    ESTADOS_DOCUMENTALES[0],
  );
  const [finalidad, setFinalidad] = useState<string>(FINALIDADES[0]);
  const [notas, setNotas] = useState("");

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumen, setResumen] = useState<ResumenEnvio | null>(null);

  const honeypotRef = useRef<HTMLInputElement>(null);
  const renderedAt = useRef<number>(Date.now());

  useEffect(() => {
    captureUtmAttribution();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreTrim = nombre.trim();
    const telTrim = telefono.trim();
    const emailTrim = email.trim();
    const supTrim = superficie.trim();
    const notasTrim = notas.trim();

    if (nombreTrim.length < 2) {
      setError("Ingresá tu nombre completo para coordinar la tasación.");
      return;
    }
    if (!telTrim && !emailTrim) {
      setError("Dejanos un teléfono/WhatsApp o un email de contacto.");
      return;
    }

    const detalle: Record<string, string | number> = {
      ...getUtmAttribution(),
      ...readDirectUrlUtms(),
      localidad,
      tipologia,
      estado_documental: estadoDocumental,
      finalidad,
      ...(supTrim ? { superficie_m2: supTrim.slice(0, 60) } : {}),
    };

    const partesMensaje = [
      `Solicitud de Tasación Oficial`,
      `Tipología: ${tipologia}`,
      `Localidad: ${localidad} (Río Negro)`,
      supTrim ? `Superficie aprox.: ${supTrim} m²` : null,
      `Documentación: ${estadoDocumental}`,
      `Finalidad: ${finalidad}`,
      notasTrim ? `Notas: ${notasTrim}` : null,
    ].filter(Boolean);

    setSending(true);
    try {
      const res = await guardarLeadAltum({
        nombre: nombreTrim,
        telefono: telTrim || undefined,
        email: emailTrim || undefined,
        tipo_consulta: "tasacion",
        origen: "tasacion_oficial",
        mensaje: partesMensaje.join(" · "),
        detalle,
        empresa_web: honeypotRef.current?.value ?? "",
        renderedAt: renderedAt.current,
      });

      if (!res.success) {
        setError(
          res.error ??
            "No pudimos registrar tu solicitud. Intentá nuevamente o escribinos por WhatsApp.",
        );
        return;
      }

      track("lead_submit", {
        origen: "tasacion_oficial",
        tipo_consulta: "tasacion",
        localidad,
        tipologia,
      });

      setResumen({
        nombre: nombreTrim,
        localidad,
        tipologia,
        superficie: supTrim,
        estadoDocumental,
        finalidad,
      });
    } catch {
      setError(
        "No pudimos registrar tu solicitud en este momento. Podés escribirnos directamente por WhatsApp.",
      );
    } finally {
      setSending(false);
    }
  }

  if (resumen) {
    const waText = encodeURIComponent(
      `Hola Estela (ALTUM SCI), soy ${resumen.nombre}. Acabo de solicitar una Tasación Oficial para ${resumen.tipologia} en ${resumen.localidad}${resumen.superficie ? ` (${resumen.superficie} m²)` : ""} — Finalidad: ${resumen.finalidad}. Quisiera coordinar el relevamiento.`,
    );

    return (
      <div className="rounded-3xl border border-[#9A783C]/35 bg-[#FCFBF8] p-8 sm:p-10 shadow-[0_18px_46px_-28px_rgba(22,21,19,0.2)] space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#9A783C]/15 border border-[#9A783C]/35 flex items-center justify-center text-[#9A783C]">
            <CheckCircle2 className="w-6 h-6" strokeWidth={1.6} />
          </div>
          <div>
            <p className="font-body text-[10px] uppercase tracking-[0.22em] text-[#9A783C] font-medium">
              Solicitud Registrada
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#161513]">
              Recibimos su pedido de tasación
            </h3>
          </div>
        </div>

        <p className="font-body text-sm text-[#4E4A43] leading-relaxed">
          Gracias, <strong className="text-[#161513] font-medium">{resumen.nombre}</strong>.
          Estela Mari Rojas (Mat. 35 RP 2026) revisará los antecedentes de su inmueble y
          se comunicará personalmente en un plazo de 24 a 48 horas hábiles bajo estricta
          confidencialidad.
        </p>

        <div className="rounded-2xl border border-[#161513]/[0.09] bg-[#F7F4EE] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-body">
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F] block">
              Plaza
            </span>
            <span className="text-[#161513] font-medium">
              {resumen.localidad}, Río Negro
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F] block">
              Tipología
            </span>
            <span className="text-[#161513] font-medium">
              {resumen.tipologia}
              {resumen.superficie ? ` · ${resumen.superficie} m²` : ""}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F] block">
              Documentación
            </span>
            <span className="text-[#161513] font-medium">
              {resumen.estadoDocumental}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F] block">
              Finalidad
            </span>
            <span className="text-[#161513] font-medium">{resumen.finalidad}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#161513] px-7 py-3.5 font-body text-[11px] font-medium uppercase tracking-[0.2em] text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enviar fotos o planos por WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setResumen(null);
              setNotas("");
              setSuperficie("");
            }}
            className="inline-flex items-center justify-center rounded-full border border-[#161513]/15 bg-[#F7F4EE] px-6 py-3.5 font-body text-[11px] uppercase tracking-[0.18em] text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513] transition-colors"
          >
            Tasar otro inmueble
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-7 sm:p-10 shadow-[0_18px_46px_-28px_rgba(22,21,19,0.16)] flex flex-col gap-6"
    >
      {/* Honeypot anti-bots */}
      <input
        ref={honeypotRef}
        type="text"
        name="empresa_web"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        defaultValue=""
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="tasacion-nombre" className={LABEL}>
            Nombre y apellido <span className="text-[#9A783C]">*</span>
          </label>
          <input
            id="tasacion-nombre"
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Su nombre completo"
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="tasacion-telefono" className={LABEL}>
            Teléfono / WhatsApp <span className="text-[#9A783C]">*</span>
          </label>
          <input
            id="tasacion-telefono"
            type="tel"
            required
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="+54 9 299 000 0000"
            className={FIELD}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="tasacion-email" className={LABEL}>
            Email
          </label>
          <input
            id="tasacion-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="propietario@dominio.com"
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="tasacion-localidad" className={LABEL}>
            Localidad de Río Negro <span className="text-[#9A783C]">*</span>
          </label>
          <select
            id="tasacion-localidad"
            required
            value={localidad}
            onChange={(e) => setLocalidad(e.target.value)}
            className={FIELD}
          >
            {LOCALIDADES_RN.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="tasacion-tipologia" className={LABEL}>
            Tipología del inmueble <span className="text-[#9A783C]">*</span>
          </label>
          <select
            id="tasacion-tipologia"
            required
            value={tipologia}
            onChange={(e) => setTipologia(e.target.value)}
            className={FIELD}
          >
            {TIPOLOGIAS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tasacion-superficie" className={LABEL}>
            Superficie aproximada (m²)
          </label>
          <input
            id="tasacion-superficie"
            type="text"
            inputMode="decimal"
            value={superficie}
            onChange={(e) => setSuperficie(e.target.value)}
            placeholder="Ej: 240 cubiertos / 800 totales"
            className={FIELD}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="tasacion-documental" className={LABEL}>
            Estado documental <span className="text-[#9A783C]">*</span>
          </label>
          <select
            id="tasacion-documental"
            required
            value={estadoDocumental}
            onChange={(e) => setEstadoDocumental(e.target.value)}
            className={FIELD}
          >
            {ESTADOS_DOCUMENTALES.map((est) => (
              <option key={est} value={est}>
                {est}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tasacion-finalidad" className={LABEL}>
            Finalidad de la tasación <span className="text-[#9A783C]">*</span>
          </label>
          <select
            id="tasacion-finalidad"
            required
            value={finalidad}
            onChange={(e) => setFinalidad(e.target.value)}
            className={FIELD}
          >
            {FINALIDADES.map((fin) => (
              <option key={fin} value={fin}>
                {fin}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="tasacion-notas" className={LABEL}>
          Notas adicionales del inmueble
        </label>
        <textarea
          id="tasacion-notas"
          rows={4}
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder="Barrio o zona, antigüedad, estado general, mejoras relevantes o disponibilidad para coordinar el relevamiento..."
          className={`${FIELD} resize-none`}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-[#9A783C]/40 bg-[#EFEAE0] px-4 py-3 font-body text-xs text-[#161513]"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#161513]/[0.09]">
        <div className="flex items-center gap-2 text-[11px] font-body text-[#5E584F]">
          <ShieldCheck className="w-4 h-4 text-[#9A783C] shrink-0" />
          <span>Tratamiento 100% confidencial · Dictamen en 24–48 hs</span>
        </div>

        <button
          type="submit"
          disabled={sending}
          className="btn-shimmer-ink w-full sm:w-auto px-9 py-4 rounded-full text-[#FCFBF8] font-body text-[11px] tracking-[0.2em] font-semibold uppercase disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
        >
          <span>{sending ? "Registrando..." : "Solicitar Tasación Oficial"}</span>
          {!sending && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </form>
  );
}
