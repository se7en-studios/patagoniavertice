import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/marketing/Hero";
import Manifiesto from "@/components/marketing/Manifiesto";
import PropuestaValor from "@/components/marketing/PropuestaValor";
import SectionRail from "@/components/marketing/SectionRail";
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

const PropiedadesDestacadasHome = dynamic(
  () => import("@/components/marketing/PropiedadesDestacadasHome"),
);
const ZonasInteractivas = dynamic(
  () => import("@/components/marketing/ZonasInteractivas"),
);
const Servicios = dynamic(() => import("@/components/marketing/Servicios"));
const TasadorExpress = dynamic(
  () => import("@/components/marketing/TasadorExpress"),
);
const Nosotros = dynamic(() => import("@/components/marketing/Nosotros"));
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
      <SectionRail />

      <div id="sec-inicio">
        <Hero
          heroConfig={siteConfig.hero}
          propiedades={propiedadesDestacadas}
        />
        <Manifiesto statsCustom={siteConfig.statsManifiesto} />
      </div>

      <PropuestaValor />

      <div id="sec-propiedades">
        <PropiedadesDestacadasHome propiedades={propiedadesDestacadas} />
      </div>

      <div id="sec-zonas">
        <ZonasInteractivas zonasCustom={siteConfig.zonas} />
      </div>

      <div id="sec-servicios">
        <Servicios serviciosCustom={siteConfig.servicios} />
      </div>

      <div id="sec-tasador">
        <TasadorExpress />
      </div>

      <div id="sec-nosotros">
        <Nosotros perfil={siteConfig.perfil} />
      </div>

      <div id="sec-faq">
        <FAQ faqsCustom={siteConfig.faqs} />
        <FaqJsonLd />
      </div>
    </>
  );
}
