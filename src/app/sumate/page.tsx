import type { Metadata } from "next";
import Link from "next/link";
import SumateContent from "@/components/marketing/SumateContent";
import PatagoniaTopographyCanvas from "@/components/ui/PatagoniaTopographyCanvas";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://altumsci.com.ar";

export const metadata: Metadata = {
  title: "Sumate al Equipo",
  description:
    "Desarrollá tu carrera profesional en bienes raíces en la Provincia de Río Negro. Buscamos martilleros, corredores y asesores patrimoniales.",
  alternates: { canonical: `${siteUrl}/sumate` },
};

export default function SumatePage() {
  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#161513]">
      {/* Hero Light Editorial */}
      <section className="relative pt-40 pb-24 lg:pb-28 overflow-hidden bg-[#F7F4EE] border-b border-[#161513]/10">
        <PatagoniaTopographyCanvas variant="light" className="opacity-70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 78% 12%, rgba(154,120,60,0.10), transparent 60%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 z-10">
          <nav
            className="flex items-center gap-2 mb-8 font-body text-[10px] tracking-[0.22em] uppercase"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="text-[#5E584F] hover:text-bronce transition-colors"
            >
              Inicio
            </Link>
            <span className="text-bronce/60">·</span>
            <span className="text-bronce">Carrera Profesional</span>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-bronce/70" />
            <span className="lux-eyebrow text-[10px] text-bronce">
              Carrera Inmobiliaria · Río Negro
            </span>
          </div>
          <h1
            className="lux-display text-[#161513] mb-6 max-w-3xl"
            style={{
              fontSize: "clamp(2.6rem, 5.5vw, 4.6rem)",
            }}
          >
            Construí tu futuro{" "}
            <em className="rd-serif text-bronce">con ALTUM SCI</em>
          </h1>
          <p className="font-body text-[#4E4A43] text-base sm:text-lg leading-relaxed max-w-xl font-light">
            Somos una firma boutique comprometida con la excelencia, la
            discreción y el rigor legal en la Provincia de Río Negro. Si buscás
            un entorno profesional con respaldo colegiado, queremos conocerte.
          </p>
        </div>
      </section>

      <SumateContent />
    </main>
  );
}
