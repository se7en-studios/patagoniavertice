import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { RioNegroBlueprintRoute } from "@/components/ui/RioNegroBlueprintRoute";
import { WHATSAPP_URL } from "@/lib/constants";

export const metadata: Metadata = pageMeta({
  title: "Servicios Inmobiliarios en Río Negro",
  description:
    "Comercialización privada, tasaciones oficiales colegiadas, desarrollos y asesoría legal inmobiliaria en la Provincia de Río Negro.",
  path: "/servicios",
  keywords: [
    "servicios inmobiliarios Río Negro",
    "inmobiliaria de lujo Río Negro",
    "tasaciones Cipolletti",
    "propiedades Bariloche",
    "contratos inmobiliarios Río Negro",
    "Altum SCI",
  ],
});

const serviciosDetallados = [
  {
    num: "01",
    titulo: "Compra & Venta de Propiedades Exclusivas",
    categoria: "Residencias, Lotes & Chacras",
    descripcion:
      "Representación confidencial en la adquisición o venta de residencias de categoría, barrios cerrados, lotes seleccionados y chacras en toda la Provincia de Río Negro.",
    beneficios: [
      "Valuación confidencial basada en operaciones efectivas cerradas.",
      "Presentación editorial cuidada y difusión selectiva u off-market.",
      "Calificación previa de interesados para proteger privacidad y tiempos.",
      "Acompañamiento notarial integral hasta la firma de escritura.",
    ],
    waQuery:
      "Hola Estela (ALTUM SCI), deseo conversar sobre la compra o venta de una propiedad en Río Negro.",
  },
  {
    num: "02",
    titulo: "Administración & Gestión Patrimonial",
    categoria: "Locaciones Seleccionadas",
    descripcion:
      "Gestión integral llave en mano de propiedades residenciales y ejecutivas en Cipolletti, Bariloche, General Roca y Catriel, preservando el valor del activo.",
    beneficios: [
      "Evaluación rigurosa de solvencia y garantías.",
      "Redacción contractual a medida bajo respaldo colegiado.",
      "Seguimiento periódico del estado de conservación del inmueble.",
      "Reportes claros y administración transparente.",
    ],
    waQuery:
      "Hola Estela (ALTUM SCI), me interesa consultar por gestión patrimonial y administración en Río Negro.",
  },
  {
    num: "03",
    titulo: "Tasaciones Periciales Oficiales",
    categoria: "Firma Colegiada Mat. 35 RP 2026",
    descripcion:
      "Dictámenes técnicos de valuación con validez notarial, bancaria y judicial elaborados personalmente por la Martillera Estela Mari Rojas en Río Negro.",
    beneficios: [
      "Análisis Comparativo de Mercado sobre cierres reales provinciales.",
      "Estudio de entorno, calidad constructiva y potencial urbanístico.",
      "Entrega confidencial del informe técnico en 24 a 48 hs hábiles.",
      "Validez para compraventa, particiones, bancos y sucesiones.",
    ],
    waQuery:
      "Hola Estela (ALTUM SCI), quisiera solicitar una tasación pericial oficial en Río Negro.",
  },
  {
    num: "04",
    titulo: "Consultoría Legal & Operatoria Remota",
    categoria: "Seguridad Jurídica Integral",
    descripcion:
      "Asesoramiento en auditoría dominial, redacción de reservas y boletos, y coordinación de compras a distancia para clientes residentes fuera de la provincia.",
    beneficios: [
      "Revisión completa de escritura, mensura, inhibiciones y libre deuda.",
      "Recorridos privados en alta definición para compradores remotos.",
      "Coordinación directa con escribanía y poderes de representación.",
      "Cláusulas claras con respaldo del Colegio de Martilleros de Río Negro.",
    ],
    waQuery:
      "Hola Estela (ALTUM SCI), necesito asesoría legal o coordinación de operación remota en Río Negro.",
  },
];

export default function ServiciosPage() {
  return (
    <main className="bg-[#F7F4EE] text-[#161513] min-h-screen">
      {/* ── Hero ── */}
      <section className="pt-40 pb-24 relative overflow-hidden border-b border-[#161513]/[0.09]">
        <PatagoniaTopographyCanvas variant="light" className="opacity-65" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 75% 15%, rgba(154,120,60,0.09), transparent 60%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 z-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Práctica Profesional · Provincia de Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#161513] mb-6 max-w-4xl"
            style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.8rem)" }}
          >
            Servicios inmobiliarios con{" "}
            <em className="rd-serif text-[#9A783C]">rigor y discreción.</em>
          </h1>

          <p className="font-body text-[#4E4A43] text-base leading-relaxed max-w-2xl mb-10 font-normal">
            Acompañamos a propietarios, compradores e inversores en cada etapa
            de su operación dentro de la Provincia de Río Negro. Trato directo
            con la titular, sin intermediarios.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer-ink inline-flex items-center justify-center rounded-full px-8 py-4 font-body text-[#F7F4EE] text-[11px] font-medium tracking-[0.22em] uppercase"
            >
              Coordinar Entrevista Privada
            </a>
            <Link
              href="/proyectos"
              className="inline-flex items-center justify-center rounded-full px-8 py-4 border border-[#161513]/[0.18] bg-[#FCFBF8] text-[#161513] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
            >
              Explorar Cartera
            </Link>
          </div>
        </div>
      </section>

      {/* ── Detalle de Servicios ── */}
      <section className="py-24 bg-[#EFEAE0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-10">
          <RioNegroBlueprintRoute variant="light" className="mb-4" />
          {serviciosDetallados.map((s) => (
            <div
              key={s.num}
              className="p-8 lg:p-14 rounded-3xl lux-surface lux-surface-hover grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
            >
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="font-display text-[#9A783C] text-3xl">
                    {s.num}
                  </span>
                  <span className="h-px w-8 bg-[#9A783C]/45" />
                  <span className="font-body text-[#5E584F] text-[10px] font-medium tracking-[0.22em] uppercase">
                    {s.categoria}
                  </span>
                </div>

                <h2 className="font-display text-[#161513] text-2xl lg:text-4xl">
                  {s.titulo}
                </h2>

                <p className="font-body text-[#4E4A43] text-sm lg:text-base leading-relaxed font-normal">
                  {s.descripcion}
                </p>

                <div className="pt-4 space-y-2.5">
                  {s.beneficios.map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#161513]/85 font-normal"
                    >
                      <span className="text-[#9A783C] mt-0.5">✦</span>
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-8 rounded-2xl bg-[#F4F0E8] border border-[#161513]/[0.09] flex flex-col justify-between space-y-6">
                <div className="space-y-2">
                  <span className="lux-eyebrow text-[9.5px] text-[#9A783C]">
                    Dirección Personal
                  </span>
                  <h3 className="font-display text-2xl text-[#161513]">
                    Atención reservada
                  </h3>
                  <p className="font-body text-[#4E4A43] text-xs leading-relaxed">
                    Coordiná una reunión presencial o por videollamada con Estela
                    Mari Rojas.
                  </p>
                </div>

                <div className="space-y-3">
                  <a
                    href={`https://wa.me/5492996095742?text=${encodeURIComponent(s.waQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shimmer-ink w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-[#F7F4EE] font-body text-[10.5px] font-medium tracking-[0.2em] uppercase text-center"
                  >
                    <span>Consultar por WhatsApp</span>
                    <span>→</span>
                  </a>

                  <Link
                    href="/contacto"
                    className="w-full inline-flex items-center justify-center py-3 px-6 rounded-full border border-[#161513]/[0.18] bg-[#FCFBF8] text-[#161513] font-body text-[10px] font-medium tracking-[0.2em] uppercase hover:text-[#9A783C] hover:border-[#9A783C] transition-colors text-center"
                  >
                    Enviar Consulta
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Video Institucional ── */}
      <section className="py-24 bg-[#F7F4EE] border-t border-[#161513]/[0.09]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-8 bg-[#9A783C]" />
                <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                  Presentación Institucional
                </span>
              </div>
              <h2 className="lux-display text-3xl lg:text-4xl text-[#161513]">
                Cómo trabajamos en{" "}
                <em className="rd-serif text-[#9A783C]">cada operación</em>
              </h2>
            </div>
            <p className="font-body text-[#4E4A43] text-sm max-w-xs lg:text-right font-normal">
              Estándar profesional y respaldo colegiado en la Provincia de Río
              Negro.
            </p>
          </div>

          <div className="flex justify-center">
            <VideoPlayer
              src="/videos/ALTUMSCI.mp4"
              poster="/videos/altumsci-poster.jpg"
              title="Servicios ALTUM SCI"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
