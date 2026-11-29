import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Compass,
  FileCheck2,
  Scale,
  MapPin,
  Clock,
  Lock,
} from "lucide-react";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import TasacionFormClient from "@/components/marketing/TasacionFormClient";

export const metadata: Metadata = pageMeta({
  title: "Tasaciones Oficiales en Río Negro",
  description:
    "Dictámenes oficiales de tasación inmobiliaria en Cipolletti, San Carlos de Bariloche, General Roca, Catriel y Viedma / Las Grutas. Estela Mari Rojas, Martillera Pública Mat. 35 RP 2026.",
  path: "/tasaciones",
  keywords: [
    "tasaciones oficiales Río Negro",
    "tasador inmobiliario Cipolletti",
    "tasación Bariloche",
    "martillera pública Mat 35 RP 2026",
    "valuación inmobiliaria General Roca",
  ],
});

const PROTOCOLO_PASOS = [
  {
    numero: "01",
    Icon: Compass,
    titulo: "Relevamiento técnico",
    descripcion:
      "Evaluación presencial o documental del activo: ubicación estratégica, calidad constructiva, orientación, potencial urbanístico y revisión de títulos, planos y mensuras.",
  },
  {
    numero: "02",
    Icon: Scale,
    titulo: "Análisis Comparativo de Cierres Reales",
    descripcion:
      "Contraste con operaciones efectivamente concretadas en la misma plaza rionegrina, eliminando la distorsión de precios de publicación y reflejando la demanda real.",
  },
  {
    numero: "03",
    Icon: FileCheck2,
    titulo: "Dictamen Oficial en 24–48 hs",
    descripcion:
      "Entrega de informe técnico firmado por Martillera Pública Colegiada (Mat. 35 RP 2026), con valor de mercado, valor de realización y hoja de ruta confidencial.",
  },
];

const PLAZAS_RN = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
];

export default function TasacionesPage() {
  const jsonLd = breadcrumbJsonLd([
    { name: "Tasaciones Oficiales", path: "/tasaciones" },
  ]);

  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#161513]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── Hero Editorial Claro ── */}
      <section className="relative pt-40 pb-24 lg:pb-28 overflow-hidden bg-[#F7F4EE] border-b border-[#161513]/10">
        <PatagoniaTopographyCanvas variant="light" className="opacity-70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 80% 12%, rgba(154,120,60,0.11), transparent 60%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 z-10">
          <nav
            className="flex items-center gap-2 mb-8 font-body text-[10px] tracking-[0.22em] uppercase"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="text-[#5E584F] hover:text-[#9A783C] transition-colors"
            >
              Inicio
            </Link>
            <span className="text-[#9A783C]/60">·</span>
            <span className="text-[#9A783C]">Tasaciones Oficiales</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="h-px w-8 bg-[#9A783C]/70" />
                <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                  Valuación Patrimonial · Provincia de Río Negro
                </span>
              </div>

              <h1
                className="lux-display text-[#161513] mb-6 max-w-3xl"
                style={{ fontSize: "clamp(2.5rem, 5.2vw, 4.4rem)" }}
              >
                Tasaciones oficiales con{" "}
                <em className="rd-serif text-[#9A783C]">rigor colegiado.</em>
              </h1>

              <p className="font-body text-[#4E4A43] text-base sm:text-lg leading-relaxed max-w-2xl font-light">
                Determinamos el valor real de su propiedad con metodología técnica,
                datos de cierres efectivos en la Provincia de Río Negro y absoluta
                reserva patrimonial para ventas privadas, sucesiones o trámites
                bancarios y notariales.
              </p>
            </div>

            {/* Credencial Colegiada */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-[#9A783C]/35 bg-[#FCFBF8] p-6 shadow-[0_18px_46px_-30px_rgba(22,21,19,0.22)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#9A783C]/15 border border-[#9A783C]/30 flex items-center justify-center text-[#9A783C] shrink-0">
                    <ShieldCheck className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="font-body text-[9.5px] uppercase tracking-[0.22em] text-[#9A783C] font-medium">
                      Firma Matriculada
                    </p>
                    <p className="font-display text-lg font-medium text-[#161513]">
                      Mat. 35 RP 2026
                    </p>
                  </div>
                </div>
                <p className="font-body text-xs text-[#4E4A43] leading-relaxed">
                  Dictámenes suscriptos personalmente por{" "}
                  <strong className="text-[#161513] font-medium">
                    Estela Mari Rojas
                  </strong>
                  , Martillera y Corredora Pública Colegiada con jurisdicción en
                  toda la Provincia de Río Negro.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Protocolo de 3 Pasos ── */}
      <section className="py-20 lg:py-24 bg-[#EFEAE0] border-b border-[#161513]/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-8 bg-[#9A783C]/70" />
                <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                  Metodología ALTUM SCI
                </span>
              </div>
              <h2
                className="lux-display text-[#161513]"
                style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.9rem)" }}
              >
                Protocolo en{" "}
                <em className="rd-serif text-[#9A783C]">tres instancias</em>
              </h2>
            </div>
            <p className="font-body text-[#4E4A43] text-sm leading-relaxed max-w-sm font-light">
              Un proceso claro, documentado y confidencial desde el relevamiento
              inicial hasta la entrega del dictamen oficial.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROTOCOLO_PASOS.map(({ numero, Icon, titulo, descripcion }) => (
              <article
                key={numero}
                className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-8 shadow-[0_16px_40px_-28px_rgba(22,21,19,0.18)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-2xl border border-[#9A783C]/25 bg-[#F7F4EE] flex items-center justify-center text-[#9A783C]">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <span className="font-display text-2xl text-[#9A783C]/70">
                      {numero}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#161513] mb-3">
                    {titulo}
                  </h3>
                  <p className="font-body text-sm text-[#4E4A43] leading-relaxed font-light">
                    {descripcion}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Formulario de Tasación ── */}
      <section className="py-20 lg:py-24 bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-px w-8 bg-[#9A783C]/70" />
                  <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                    Solicitud Confidencial
                  </span>
                </div>
                <h2
                  className="lux-display text-[#161513] mb-5"
                  style={{ fontSize: "clamp(1.9rem, 3.2vw, 2.75rem)" }}
                >
                  Solicitá la valuación de tu{" "}
                  <em className="rd-serif text-[#9A783C]">propiedad</em>
                </h2>
                <p className="font-body text-sm text-[#4E4A43] leading-relaxed font-light">
                  Completá los datos clave de tu inmueble. Toda la información se
                  trata de manera reservada y se utiliza exclusivamente para
                  elaborar el estudio comparativo y el dictamen oficial.
                </p>
              </div>

              <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#9A783C] mt-0.5 shrink-0" />
                  <div className="font-body text-xs text-[#4E4A43]">
                    <p className="text-[#161513] font-medium mb-0.5">
                      Respuesta ágil en 24–48 hs hábiles
                    </p>
                    <p>
                      Coordinación directa con la titular para visita técnica o
                      relevamiento documental.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-3 border-t border-[#161513]/[0.08]">
                  <Lock className="w-4 h-4 text-[#9A783C] mt-0.5 shrink-0" />
                  <div className="font-body text-xs text-[#4E4A43]">
                    <p className="text-[#161513] font-medium mb-0.5">
                      Comercialización privada opcional
                    </p>
                    <p>
                      Si decidís vender, podés optar por cartera reservada
                      off-market sin publicar valores en portales abiertos.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-3 border-t border-[#161513]/[0.08]">
                  <MapPin className="w-4 h-4 text-[#9A783C] mt-0.5 shrink-0" />
                  <div className="font-body text-xs text-[#4E4A43]">
                    <p className="text-[#161513] font-medium mb-1.5">
                      Cobertura exclusiva en Río Negro
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PLAZAS_RN.map((plaza) => (
                        <span
                          key={plaza}
                          className="rounded-full border border-[#161513]/10 bg-[#F7F4EE] px-2.5 py-0.5 text-[10.5px] text-[#4E4A43]"
                        >
                          {plaza}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <TasacionFormClient />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
