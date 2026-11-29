"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Calculator,
  FileCheck2,
  Home,
  Info,
  Landmark,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { track } from "@/lib/analytics";
import { useSiteConfig } from "@/components/marketing/SiteConfigContext";
import { focusRing } from "@/components/catalogo/ui";

type TipoOperacion = "vivienda_unica" | "inversion_lote";

const MIN_USD = 80_000;
const MAX_USD = 1_500_000;
const STEP_USD = 10_000;
const PRESETS_USD = [120_000, 250_000, 500_000, 1_000_000] as const;

interface RubroCalculo {
  id: string;
  titulo: string;
  detalle: string;
  porcentaje: number;
  montoUsd: number;
  colorBar: string;
}

function formatUsd(value: number): string {
  return `USD ${Math.round(value).toLocaleString("es-AR")}`;
}

function formatPct(value: number): string {
  return `${value.toLocaleString("es-AR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })}%`;
}

export function CalculadoraEscrituracionRN() {
  const config = useSiteConfig();
  const [valorUsd, setValorUsd] = useState<number>(250_000);
  const [inputTexto, setInputTexto] = useState<string>("250000");
  const [operacion, setOperacion] = useState<TipoOperacion>("vivienda_unica");

  const handleSliderChange = (next: number) => {
    const clamped = Math.min(MAX_USD, Math.max(MIN_USD, next));
    setValorUsd(clamped);
    setInputTexto(String(clamped));
  };

  const handleInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, "");
    setInputTexto(digitsOnly);
    const parsed = Number(digitsOnly);
    if (Number.isFinite(parsed) && parsed > 0) {
      setValorUsd(Math.min(MAX_USD, Math.max(MIN_USD, parsed)));
    }
  };

  const handleInputBlur = () => {
    const parsed = Number(inputTexto);
    const clamped = Number.isFinite(parsed)
      ? Math.min(MAX_USD, Math.max(MIN_USD, parsed))
      : MIN_USD;
    setValorUsd(clamped);
    setInputTexto(String(clamped));
  };

  const calculo = useMemo(() => {
    const sellosPct = operacion === "vivienda_unica" ? 0.75 : 1.75;
    const escribaniaPct = 2.0;
    const registralesPct = 0.8;
    const corretajePct = 3.0;

    const rubros: RubroCalculo[] = [
      {
        id: "sellos",
        titulo: "Impuesto de Sellos Provincial (ART Río Negro)",
        detalle:
          operacion === "vivienda_unica"
            ? "Cuota parte compradora orientativa. Puede aplicar exención total o parcial para vivienda única según tope fiscal vigente."
            : "Cuota parte compradora orientativa (50% de la alícuota provincial general de compraventa en Río Negro).",
        porcentaje: sellosPct,
        montoUsd: (valorUsd * sellosPct) / 100,
        colorBar: "bg-[#9A783C]",
      },
      {
        id: "escribania",
        titulo: "Honorarios de Escribanía",
        detalle:
          "Referencia orientativa según aranceles del Colegio Notarial de Río Negro por estudio de títulos y escritura traslativa.",
        porcentaje: escribaniaPct,
        montoUsd: (valorUsd * escribaniaPct) / 100,
        colorBar: "bg-[#161513]",
      },
      {
        id: "registrales",
        titulo: "Gastos Registrales, Certificados y Diligencias",
        detalle:
          "Informes de dominio e inhibiciones (RPI Río Negro), certificados catastrales, municipales, tasas e inscripción.",
        porcentaje: registralesPct,
        montoUsd: (valorUsd * registralesPct) / 100,
        colorBar: "bg-[#4E4A43]",
      },
      {
        id: "corretaje",
        titulo: "Honorarios de Corretaje Colegiado",
        detalle:
          "Intervención profesional, auditoría dominial previa y acompañamiento integral hasta la escritura (Mat. 35 RP 2026).",
        porcentaje: corretajePct,
        montoUsd: (valorUsd * corretajePct) / 100,
        colorBar: "bg-[#B89552]",
      },
    ];

    const totalPorcentaje = rubros.reduce((acc, r) => acc + r.porcentaje, 0);
    const totalGastosUsd = rubros.reduce((acc, r) => acc + r.montoUsd, 0);
    const totalDesembolsoUsd = valorUsd + totalGastosUsd;

    return {
      rubros,
      totalPorcentaje,
      totalGastosUsd,
      totalDesembolsoUsd,
    };
  }, [valorUsd, operacion]);

  const sliderProgress =
    ((valorUsd - MIN_USD) / (MAX_USD - MIN_USD)) * 100;

  const waDigits =
    (config.perfil?.whatsapp || WHATSAPP_NUMBER).replace(/\D/g, "") ||
    WHATSAPP_NUMBER;
  const labelOperacion =
    operacion === "vivienda_unica"
      ? "Compraventa vivienda única"
      : "Inversión / Lote";

  const waMensaje = `Hola Estela Mari Rojas (ALTUM SCI · Mat. 35 RP 2026), utilicé la calculadora orientativa de escrituración en Río Negro para una operación de tipo "${labelOperacion}" con valor hipotético de ${formatUsd(valorUsd)} (gastos orientativos aprox. ${formatUsd(calculo.totalGastosUsd)}). Quisiera solicitar un presupuesto exacto y asesoramiento notarial.`;
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMensaje)}`;

  return (
    <div className="space-y-10">
      {/* ── Encabezado Editorial ── */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-4 max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Herramienta de Planificación · Provincia de Río Negro
            </span>
          </div>
          <h2 className="lux-display text-3xl sm:text-4xl lg:text-5xl text-[#161513] leading-tight">
            Calculadora orientativa de{" "}
            <em className="rd-serif text-[#9A783C]">gastos de escrituración</em>
          </h2>
          <p className="font-body text-[#4E4A43] text-sm sm:text-base leading-relaxed font-normal max-w-2xl">
            Simulá el costo integral aproximado de escritura e impuestos provinciales
            en Río Negro a partir de un valor hipotético de inversión en dólares.
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#EFEAE0] border border-[#161513]/[0.09] shrink-0 self-start lg:self-end">
          <ShieldCheck className="w-4 h-4 text-[#9A783C]" />
          <span className="font-body text-[10px] tracking-[0.18em] uppercase text-[#4E4A43]">
            Jurisdicción exclusiva · Río Negro
          </span>
        </div>
      </div>

      {/* ── Cuerpo Interactivo (2 columnas) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Columna Izquierda: Controles */}
        <div className="lg:col-span-5 p-7 sm:p-9 rounded-3xl bg-[#FCFBF8] border border-[#161513]/[0.09] shadow-sm space-y-8">
          {/* Tipo de Operación */}
          <div className="space-y-3">
            <span className="block font-body text-[10px] tracking-[0.22em] uppercase text-[#9A783C] font-medium">
              1. Tipo de operación
            </span>
            <div
              role="radiogroup"
              aria-label="Tipo de operación inmobiliaria"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3"
            >
              <button
                type="button"
                role="radio"
                aria-checked={operacion === "vivienda_unica"}
                onClick={() => setOperacion("vivienda_unica")}
                className={`text-left p-4 rounded-2xl border transition-all ${focusRing} ${
                  operacion === "vivienda_unica"
                    ? "bg-[#EFEAE0] border-[#9A783C] shadow-sm"
                    : "bg-[#F7F4EE] border-[#161513]/[0.09] hover:border-[#9A783C]/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      operacion === "vivienda_unica"
                        ? "bg-[#9A783C] text-[#FCFBF8]"
                        : "bg-[#FCFBF8] text-[#5E584F] border border-[#161513]/10"
                    }`}
                  >
                    <Home className="w-4 h-4" />
                  </span>
                  <div className="space-y-1">
                    <span className="block font-display text-xl text-[#161513] leading-snug">
                      Compraventa vivienda única
                    </span>
                    <span className="block font-body text-xs text-[#5E584F] leading-relaxed">
                      Destino residencial permanente en Río Negro (sujeto a
                      encuadre de exención ART en Sellos).
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={operacion === "inversion_lote"}
                onClick={() => setOperacion("inversion_lote")}
                className={`text-left p-4 rounded-2xl border transition-all ${focusRing} ${
                  operacion === "inversion_lote"
                    ? "bg-[#EFEAE0] border-[#9A783C] shadow-sm"
                    : "bg-[#F7F4EE] border-[#161513]/[0.09] hover:border-[#9A783C]/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      operacion === "inversion_lote"
                        ? "bg-[#9A783C] text-[#FCFBF8]"
                        : "bg-[#FCFBF8] text-[#5E584F] border border-[#161513]/10"
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                  </span>
                  <div className="space-y-1">
                    <span className="block font-display text-xl text-[#161513] leading-snug">
                      Inversión / Lote
                    </span>
                    <span className="block font-body text-xs text-[#5E584F] leading-relaxed">
                      Lotes exclusivos, chacras, desarrollos o segunda propiedad
                      con alícuota general provincial.
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Valor Hipotético de Inversión */}
          <div className="space-y-4 pt-6 border-t border-[#161513]/[0.09]">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="calc-valor-usd"
                className="font-body text-[10px] tracking-[0.22em] uppercase text-[#9A783C] font-medium"
              >
                2. Valor hipotético (USD)
              </label>
              <span className="font-display text-2xl sm:text-3xl text-[#161513]">
                {formatUsd(valorUsd)}
              </span>
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-body text-xs tracking-[0.16em] uppercase text-[#5E584F]">
                USD
              </span>
              <input
                id="calc-valor-usd"
                type="text"
                inputMode="numeric"
                value={inputTexto}
                onChange={(e) => handleInputChange(e.target.value)}
                onBlur={handleInputBlur}
                aria-describedby="calc-rango-ayuda"
                className={`w-full rounded-2xl bg-[#F7F4EE] border border-[#161513]/15 pl-14 pr-4 py-3.5 font-body text-base text-[#161513] font-medium focus:outline-none focus:border-[#9A783C] transition-colors ${focusRing}`}
              />
            </div>

            {/* Slider */}
            <div className="space-y-2 pt-1">
              <input
                type="range"
                min={MIN_USD}
                max={MAX_USD}
                step={STEP_USD}
                value={valorUsd}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                aria-label="Seleccionar valor hipotético de inversión en dólares"
                className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#9A783C]"
                style={{
                  background: `linear-gradient(to right, #9A783C 0%, #9A783C ${sliderProgress}%, #EFEAE0 ${sliderProgress}%, #EFEAE0 100%)`,
                }}
              />
              <div
                id="calc-rango-ayuda"
                className="flex items-center justify-between font-body text-[11px] text-[#5E584F]"
              >
                <span>USD 80.000</span>
                <span>USD 1.500.000</span>
              </div>
            </div>

            {/* Presets rápidos */}
            <div className="flex flex-wrap gap-2 pt-1">
              {PRESETS_USD.map((preset) => {
                const activo = valorUsd === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSliderChange(preset)}
                    className={`px-3.5 py-1.5 rounded-full border font-body text-[10.5px] tracking-[0.12em] transition-colors ${focusRing} ${
                      activo
                        ? "bg-[#161513] text-[#FCFBF8] border-[#161513]"
                        : "bg-[#F7F4EE] text-[#4E4A43] border-[#161513]/15 hover:border-[#9A783C] hover:text-[#9A783C]"
                    }`}
                  >
                    {formatUsd(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Resumen Rápido de Desembolso */}
          <div className="p-5 rounded-2xl bg-[#EFEAE0] border border-[#161513]/[0.09] space-y-2">
            <div className="flex items-center justify-between text-xs font-body text-[#4E4A43]">
              <span>Valor hipotético elegido</span>
              <span className="font-medium text-[#161513]">
                {formatUsd(valorUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-body text-[#4E4A43]">
              <span>Gastos estimados ({formatPct(calculo.totalPorcentaje)})</span>
              <span className="font-medium text-[#9A783C]">
                + {formatUsd(calculo.totalGastosUsd)}
              </span>
            </div>
            <div className="pt-2.5 mt-2 border-t border-[#161513]/10 flex items-baseline justify-between gap-2">
              <span className="font-body text-[10px] tracking-[0.18em] uppercase text-[#5E584F] font-medium">
                Total proyectado
              </span>
              <span className="font-display text-2xl text-[#161513]">
                {formatUsd(calculo.totalDesembolsoUsd)}
              </span>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Desglose + Aclaración + CTA */}
        <div className="lg:col-span-7 p-7 sm:p-9 rounded-3xl bg-[#FCFBF8] border border-[#161513]/[0.09] shadow-sm space-y-7">
          {/* Encabezado de resultados */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#161513]/[0.09]">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 font-body text-[10px] tracking-[0.22em] uppercase text-[#9A783C]">
                <Calculator className="w-3.5 h-3.5" />
                Desglose Orientativo · {labelOperacion}
              </span>
              <h3 className="font-display text-3xl sm:text-4xl text-[#161513]">
                {formatUsd(calculo.totalGastosUsd)}
              </h3>
            </div>

            <div className="px-4 py-2 rounded-2xl bg-[#EFEAE0] border border-[#161513]/[0.09] text-left sm:text-right">
              <span className="block font-body text-[9.5px] tracking-[0.2em] uppercase text-[#5E584F]">
                Incidencia estimada
              </span>
              <span className="font-display text-2xl text-[#9A783C]">
                {formatPct(calculo.totalPorcentaje)}
              </span>
            </div>
          </div>

          {/* Barra proporcional visual */}
          <div className="space-y-2">
            <div
              className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#EFEAE0]"
              aria-hidden="true"
            >
              {calculo.rubros.map((r) => (
                <div
                  key={r.id}
                  className={`${r.colorBar} h-full transition-all duration-300`}
                  style={{
                    width: `${(r.porcentaje / calculo.totalPorcentaje) * 100}%`,
                  }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] font-body text-[#5E584F]">
              {calculo.rubros.map((r) => (
                <span key={r.id} className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${r.colorBar}`} />
                  <span>{formatPct(r.porcentaje)}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Lista de Rubros */}
          <ul className="divide-y divide-[#161513]/[0.09]">
            {calculo.rubros.map((r) => {
              const Icon =
                r.id === "sellos"
                  ? Landmark
                  : r.id === "escribania"
                    ? FileCheck2
                    : r.id === "registrales"
                      ? Scale
                      : ShieldCheck;

              return (
                <li
                  key={r.id}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 max-w-lg">
                    <span className="w-8 h-8 rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.09] text-[#9A783C] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-body text-sm font-medium text-[#161513]">
                          {r.titulo}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#EFEAE0] text-[#5E584F] font-body text-[10px] font-medium">
                          {formatPct(r.porcentaje)}
                        </span>
                      </div>
                      <p className="font-body text-xs text-[#5E584F] leading-relaxed">
                        {r.detalle}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right pl-11 sm:pl-0 shrink-0">
                    <span className="font-display text-xl sm:text-2xl text-[#161513]">
                      {formatUsd(r.montoUsd)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Aclaración Legal */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F4EE] border border-[#161513]/[0.09] flex items-start gap-3">
            <Info className="w-4 h-4 text-[#9A783C] shrink-0 mt-0.5" />
            <p className="font-body text-[11.5px] text-[#4E4A43] leading-relaxed">
              <strong className="text-[#161513] font-medium">
                Aclaración legal:
              </strong>{" "}
              Los valores exhibidos son estimaciones estrictamente orientativas
              calculadas sobre un monto hipotético para la Provincia de Río Negro.
              Las alícuotas efectivas, exenciones por vivienda única, valuaciones
              fiscales de la Agencia de Recaudación Tributaria (ART), tasas
              registrales y aranceles están sujetos a normativa vigente y al
              dictamen definitivo de la escribanía interviniente.
            </p>
          </div>

          {/* CTA WhatsApp */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <span className="block font-display text-xl text-[#161513]">
                ¿Necesitás un cálculo exacto?
              </span>
              <span className="block font-body text-xs text-[#5E584F]">
                Atención directa con Estela Mari Rojas · Mat. 35 RP 2026
              </span>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                track("whatsapp_click", { origen: "calculadora_escrituracion_rn" })
              }
              className={`btn-shimmer-ink inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-[#F7F4EE] font-body text-[10.5px] font-medium tracking-[0.18em] uppercase text-center shrink-0 ${focusRing}`}
            >
              <span>Pedir presupuesto exacto por WhatsApp</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalculadoraEscrituracionRN;
