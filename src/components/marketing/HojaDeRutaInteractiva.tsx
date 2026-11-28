"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Globe2,
  Home,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";

interface Etapa {
  paso: string;
  titulo: string;
  detalle: string;
}

interface Escenario {
  id: string;
  label: string;
  eyebrow: string;
  titulo: string;
  plazo: string;
  documentacion: string[];
  etapas: Etapa[];
  waTexto: string;
}

const ESCENARIOS: Escenario[] = [
  {
    id: "comprar",
    label: "Comprar en Río Negro",
    eyebrow: "Adquisición Privada",
    titulo: "De la búsqueda reservada a la escritura pública",
    plazo: "Protocolo habitual: 30 a 60 días según estado parcelario",
    documentacion: [
      "Informe de dominio e inhibiciones (RPI Río Negro)",
      "Plano de mensura y estado parcelario vigente",
      "Libre deuda municipal y de servicios",
      "Boleto de compraventa / escritura con escribanía local",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Perfil patrimonial y selección curada",
        detalle:
          "Definimos plaza (Cipolletti, Bariloche, Gral. Roca, Catriel o Costa), tipología y criterio de inversión para presentar opciones filtradas — incluidas propiedades off-market.",
      },
      {
        paso: "02",
        titulo: "Visitas privadas y valores confidenciales",
        detalle:
          "Coordinamos recorridas presenciales o en vivo sin intermediarios, con informe técnico y condiciones económicas comunicadas exclusivamente en privado.",
      },
      {
        paso: "03",
        titulo: "Auditoría dominial previa a la reserva",
        detalle:
          "Verificamos títulos, mensuras y gravámenes antes de comprometer capital, junto a nuestra red de escribanos en la Provincia de Río Negro.",
      },
      {
        paso: "04",
        titulo: "Negociación, boleto y escritura",
        detalle:
          "Acompañamiento titular de Estela Mari Rojas (Mat. 35 RP 2026) hasta la entrega de posesión y firma de escritura traslativa de dominio.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), revisé la hoja de ruta de compra en Río Negro y quisiera coordinar una reunión privada para definir mi búsqueda.",
  },
  {
    id: "vender",
    label: "Vender off-market",
    eyebrow: "Comercialización Discreta",
    titulo: "Cómo vender un activo de categoría sin sobreexponerlo",
    plazo: "Valuación pericial en 48 hs · Plan privado a medida",
    documentacion: [
      "Escritura o boleto y antecedentes de titularidad",
      "Plano conforme a obra / mensura actualizada",
      "Últimos comprobantes municipales y de expensas",
      "Autorización de comercialización colegiada",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Tasación pericial con comparables reales",
        detalle:
          "Establecemos un rango técnico defendible basado en operaciones efectivamente escrituradas en Río Negro, sin inflar expectativas ni subvaluar el activo.",
      },
      {
        paso: "02",
        titulo: "Producción editorial y dossier privado",
        detalle:
          "Preparamos fotografía arquitectónica de luz natural y memoria descriptiva reservada, sin publicar precios numéricos en portales masivos.",
      },
      {
        paso: "03",
        titulo: "Presentación a compradores calificados",
        detalle:
          "Activamos nuestra cartera de inversores verificados y filtramos cada consulta antes de coordinar una visita en tu propiedad.",
      },
      {
        paso: "04",
        titulo: "Cierre notarial protegido",
        detalle:
          "Negociación reservada de condiciones, verificación de fondos y coordinación integral con escribanía hasta el cobro y la escritura.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), me interesa vender una propiedad en Río Negro bajo modalidad reservada / off-market y quisiera coordinar una tasación.",
  },
  {
    id: "distancia",
    label: "Comprar a distancia",
    eyebrow: "No Residentes & Exterior",
    titulo: "Invertir en Patagonia sin viajar en cada instancia",
    plazo: "Coordinación remota integral con escribanía rionegrina",
    documentacion: [
      "DNI / Pasaporte y CDI (Clave de Identificación) si residís en el exterior",
      "Poder especial notarial (con Apostilla de La Haya si aplica)",
      "Estudio de títulos e informes registrales digitales",
      "Justificación de origen de fondos para escritura",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Videollamada de estrategia territorial",
        detalle:
          "Analizamos en vivo las diferencias entre Alto Valle, Cordillera y Costa Atlántica rionegrina según tu objetivo patrimonial o de renta.",
      },
      {
        paso: "02",
        titulo: "Inspección técnica y recorrida en vivo",
        detalle:
          "Recorremos cada inmueble por videollamada en alta definición con verificación de entorno, orientación, servicios y estado constructivo.",
      },
      {
        paso: "03",
        titulo: "Instrumentación notarial a distancia",
        detalle:
          "Coordinamos con escribanía local el poder especial o la firma programada, auditando previamente toda la cadena dominial.",
      },
      {
        paso: "04",
        titulo: "Posesión y gestión posterior",
        detalle:
          "Si lo necesitás, continuamos con la administración patrimonial y seguimiento de tu propiedad en Río Negro.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), estoy evaluando comprar una propiedad en Río Negro a distancia y quisiera conocer el protocolo notarial.",
  },
  {
    id: "tasacion",
    label: "Tasación pericial",
    eyebrow: "Dictamen Colegiado",
    titulo: "Valuación oficial firmada por Martillera Colegiada",
    plazo: "Entrega estimada: 48 a 72 hs hábiles tras relevamiento",
    documentacion: [
      "Datos catastrales / nomenclatura o escritura",
      "Superficie cubierta, semicubierta y de terreno",
      "Relevamiento fotográfico o visita in situ",
      "Finalidad del informe (venta, sucesión, empresa o partición)",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Relevamiento físico y documental",
        detalle:
          "Inspeccionamos calidad constructiva, ubicación, orientación, normativa urbanística y potencial de desarrollo del inmueble.",
      },
      {
        paso: "02",
        titulo: "Matriz de comparables efectivos",
        detalle:
          "Contrastamos con valores reales de cierre en la misma plaza de Río Negro — no solo valores pedidos en avisos públicos.",
      },
      {
        paso: "03",
        titulo: "Informe técnico firmado",
        detalle:
          "Entregamos dictamen formal respaldado por Matrícula 35 RP 2026 del Colegio de Martilleros y Corredores Públicos de Río Negro.",
      },
      {
        paso: "04",
        titulo: "Devolución estratégica en privado",
        detalle:
          "Revisamos juntos escenarios de salida al mercado, mejoras de alto retorno o estrategia sucesoria/patrimonial.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), necesito una tasación pericial oficial en la Provincia de Río Negro.",
  },
];

export default function HojaDeRutaInteractiva() {
  const [activeId, setActiveId] = useState<string>(ESCENARIOS[0].id);
  const current =
    ESCENARIOS.find((e) => e.id === activeId) ?? ESCENARIOS[0];

  const iconFor = (id: string) => {
    const cls = "h-3.5 w-3.5 shrink-0";
    switch (id) {
      case "comprar":
        return <Home className={cls} />;
      case "vender":
        return <ShieldCheck className={cls} />;
      case "distancia":
        return <Globe2 className={cls} />;
      default:
        return <Scale className={cls} />;
    }
  };

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    current.waTexto,
  )}`;

  return (
    <section
      id="sec-hoja-ruta"
      className="relative py-24 lg:py-32 bg-[#F7F4EE] text-[#161513] border-y border-[#161513]/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Encabezado */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                Simulador de Protocolo Operativo
              </span>
            </div>
            <h2
              className="lux-display text-[#161513]"
              style={{ fontSize: "clamp(2.2rem, 4.4vw, 3.6rem)" }}
            >
              Tu hoja de ruta{" "}
              <em className="rd-serif text-[#9A783C]">paso a paso.</em>
            </h2>
          </div>
          <p className="font-body text-sm text-[#4E4A43] max-w-md leading-relaxed font-light">
            Seleccioná tu escenario para conocer las etapas reales, la
            documentación requerida y cómo resguardamos cada instancia bajo
            matrícula colegiada en Río Negro.
          </p>
        </div>

        {/* Selector de escenarios */}
        <div
          role="tablist"
          aria-label="Escenarios operativos"
          className="flex flex-wrap gap-2.5 mb-10"
        >
          {ESCENARIOS.map((esc) => {
            const active = esc.id === activeId;
            return (
              <button
                key={esc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(esc.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-body text-[11px] uppercase tracking-[0.18em] transition-all duration-300 ${
                  active
                    ? "bg-[#161513] text-[#F7F4EE] shadow-[0_14px_30px_-16px_rgba(22,21,19,0.45)]"
                    : "border border-[#161513]/15 bg-[#FCFBF8] text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]"
                }`}
              >
                <span className={active ? "text-[#DFC27D]" : "text-[#9A783C]"}>
                  {iconFor(esc.id)}
                </span>
                <span>{esc.label}</span>
              </button>
            );
          })}
        </div>

        {/* Panel activo */}
        <div
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* 4 etapas */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {current.etapas.map((etapa) => (
              <article
                key={etapa.paso}
                className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 sm:p-7 space-y-3 shadow-[0_14px_36px_-28px_rgba(22,21,19,0.18)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.26em] text-[#9A783C]">
                    ETAPA {etapa.paso}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-[#9A783C]/70" />
                </div>
                <h3 className="font-display text-2xl text-[#161513] leading-snug">
                  {etapa.titulo}
                </h3>
                <p className="font-body text-xs sm:text-[13px] text-[#4E4A43] leading-relaxed font-light">
                  {etapa.detalle}
                </p>
              </article>
            ))}
          </div>

          {/* Ficha lateral: Checklist documental + CTAs */}
          <aside className="lg:col-span-4 rounded-3xl border border-[#9A783C]/30 bg-[#EFEAE0] p-7 space-y-6">
            <div>
              <span className="lux-eyebrow text-[9.5px] text-[#9A783C] block mb-2">
                {current.eyebrow}
              </span>
              <h3 className="font-display text-2xl text-[#161513] leading-snug">
                {current.titulo}
              </h3>
              <p className="mt-2 font-body text-xs text-[#5E584F]">
                {current.plazo}
              </p>
            </div>

            <div className="border-t border-[#161513]/10 pt-5 space-y-3">
              <p className="inline-flex items-center gap-2 font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#161513]">
                <FileCheck2 className="h-3.5 w-3.5 text-[#9A783C]" />
                Checklist clave
              </p>
              <ul className="space-y-2.5">
                {current.documentacion.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-start gap-2.5 font-body text-xs text-[#4E4A43] leading-relaxed"
                  >
                    <span className="text-[#9A783C] mt-0.5">✦</span>
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#161513]/10 pt-5 space-y-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer-ink w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-5 font-body text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#FCFBF8]"
              >
                <span>Iniciar este protocolo</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/contacto#agendar"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#161513]/20 bg-[#FCFBF8] py-3 px-5 font-body text-[10.5px] uppercase tracking-[0.2em] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
              >
                <Calendar className="h-3.5 w-3.5 text-[#9A783C]" />
                <span>Agendar reunión privada</span>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
