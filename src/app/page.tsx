import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/marketing/Hero";
import SectionRail from "@/components/marketing/SectionRail";
import ArchitecturalIntroCurtain from "@/components/ui/ArchitecturalIntroCurtain";
import { FaqJsonLd } from "@/components/seo/FaqJsonLd";
import { listPublicadas } from "@/lib/db";
import type { PropiedadDestacada } from "@/components/marketing/PropiedadesDestacadasHome";
import { getSiteConfig } from "@/lib/site-config";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://altumsci.com.ar";

export const metadata: Metadata = {
  title:
    "ALTUM SCI · Inmobiliaria Boutique & Consultoría Patrimonial en Río Negro",
  description:
    "Propiedades exclusivas, residencias, desarrollos y tasaciones periciales en la Provincia de Río Negro (Cipolletti, San Carlos de Bariloche, General Roca y Catriel). Dirección directa de Estela Mari Rojas (Mat. 35 RP 2026).",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title:
      "ALTUM SCI · Inmobiliaria Boutique & Consultoría Patrimonial en Río Negro",
    description:
      "Curaduría privada de propiedades en la Provincia de Río Negro con respaldo legal colegiado y máxima confidencialidad.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ALTUM SCI · Servicios & Consultoría Inmobiliaria — Río Negro",
      },
    ],
  },
};

const PropuestaValor = dynamic(
  () => import("@/components/marketing/PropuestaValor"),
);
const PropiedadesDestacadasHome = dynamic(
  () => import("@/components/marketing/PropiedadesDestacadasHome"),
);
const ZonasInteractivas = dynamic(
  () => import("@/components/marketing/ZonasInteractivas"),
);
const Nosotros = dynamic(() => import("@/components/marketing/Nosotros"));
const HojaDeRutaInteractiva = dynamic(
  () => import("@/components/marketing/HojaDeRutaInteractiva"),
);
const TasadorExpress = dynamic(
  () => import("@/components/marketing/TasadorExpress"),
);
const FAQ = dynamic(() => import("@/components/marketing/FAQ"));

export const revalidate = 60;

export default async function HomePage() {
  let propiedadesDestacadas: PropiedadDestacada[] = [];
  const siteConfig = await getSiteConfig();

  try {
    propiedadesDestacadas = (await listPublicadas({
      limit: 6,
    })) as unknown as PropiedadDestacada[];
  } catch {
    /* Firestore not configured yet */
  }

  return (
    <>
      <ArchitecturalIntroCurtain />
      <SectionRail />

      {/* 01 · Apertura Arquitectónica (Caliza) */}
      <div id="sec-inicio">
        <Hero
          heroConfig={siteConfig.hero}
          propiedades={propiedadesDestacadas}
        />
      </div>

      {/* 02 · Propuesta de Valor & Banda Cinética (Travertino) */}
      <PropuestaValor statsCustom={siteConfig.statsManifiesto} />

      {/* 03 · Cartera Seleccionada (Caliza) */}
      <div id="sec-propiedades">
        <PropiedadesDestacadasHome propiedades={propiedadesDestacadas} />
      </div>

      {/* 04 · Territorios Rionegrinos — Recorrido Horizontal (Travertino) */}
      <div id="sec-zonas">
        <ZonasInteractivas zonasCustom={siteConfig.zonas} />
      </div>

      {/* 05 · Dirección Titular & Práctica Colegiada (Caliza) */}
      <div id="sec-nosotros">
        <Nosotros perfil={siteConfig.perfil} />
      </div>

      {/* 06 · Simulador de Hoja de Ruta Operativa (Caliza) */}
      <HojaDeRutaInteractiva />

      {/* 07 · Tasación Pericial Confidencial Express (Travertino) */}
      <TasadorExpress />

      {/* 08 · Consultas Habituales sincronizadas con FaqJsonLd (Caliza) */}
      <FAQ faqsCustom={siteConfig.faqs} />

      <FaqJsonLd />
    </>
  );
}
