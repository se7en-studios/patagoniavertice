import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Página no encontrada | ALTUM SCI",
  description:
    "La página que buscás no existe o fue movida. Explorá la cartera privada de ALTUM SCI en Río Negro.",
  robots: { index: false, follow: true },
};

const ZONAS = [
  { label: "Cipolletti", href: "/inmobiliaria-cipolletti" },
  { label: "Bariloche", href: "/inmobiliaria-bariloche" },
  { label: "General Roca", href: "/inmobiliaria-general-roca" },
  { label: "Catriel", href: "/inmobiliaria-catriel" },
  { label: "Viedma & Las Grutas", href: "/inmobiliaria-viedma-las-grutas" },
];

const WA_404 = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hola Estela (ALTUM SCI), llegué a una página que no existe y quisiera ayuda para encontrar una propiedad en Río Negro.",
)}`;

export default function NotFound() {
  return (
    <section className="relative min-h-[82vh] flex items-center bg-[#F7F4EE] overflow-hidden">
      {/* Retícula arquitectónica sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(22,21,19,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(22,21,19,0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-6 py-32 text-center">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.32em] text-[#9A783C]">
          Error 404 · Coordenada inexistente
        </p>

        <h1 className="mt-6 font-display text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.02em] text-[#161513]">
          Esta dirección
          <br />
          <em className="italic text-[#9A783C]">no figura</em> en el plano.
        </h1>

        <p className="mx-auto mt-8 max-w-xl text-[15px] leading-relaxed text-[#4E4A43]">
          La página que buscás no existe o fue movida. Podés volver a la
          cartera privada, explorar nuestras plazas en Río Negro o escribirnos
          directamente.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#161513] px-6 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#F7F4EE] transition-colors duration-500 hover:bg-[#9A783C]"
          >
            Volver al inicio
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/proyectos"
            className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[#161513]/[0.14] bg-[#FCFBF8] px-6 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] transition-colors duration-500 hover:border-[#9A783C]/55 hover:text-[#9A783C]"
          >
            <Compass className="h-3.5 w-3.5 text-[#9A783C]" />
            Ver cartera
          </Link>
          <a
            href={WA_404}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[#161513]/[0.14] bg-[#FCFBF8] px-6 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] transition-colors duration-500 hover:border-[#9A783C]/55 hover:text-[#9A783C]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#9A783C]" />
            WhatsApp
          </a>
        </div>

        <nav
          aria-label="Plazas de Río Negro"
          className="mx-auto mt-14 max-w-2xl border-t border-[#161513]/10 pt-8"
        >
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#5E584F]">
            Explorar plazas
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-3">
            {ZONAS.map((z) => (
              <li key={z.href}>
                <Link
                  href={z.href}
                  className="font-display text-xl italic text-[#161513] underline-offset-4 transition-colors hover:text-[#9A783C] hover:underline"
                >
                  {z.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
