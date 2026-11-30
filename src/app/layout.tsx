import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./styles/typography.css";
import AppShell from "@/components/marketing/AppShell";
import { INTRO_BOOT_SCRIPT } from "@/components/ui/ArchitecturalIntroCurtain";
import { JsonLd } from "@/components/seo/JsonLd";
import { contact, siteName, siteTagline, siteUrl } from "@/lib/seo";

const chivoMono = localFont({
  src: "./fonts/chivo-mono-latin.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F7F4EE",
  colorScheme: "light",
};

const defaultTitle = `${siteName} · ${siteTagline} — Río Negro`;
const defaultDescription =
  "Firma boutique de propiedades exclusivas, residencias y desarrollos en la Provincia de Río Negro (Cipolletti, San Carlos de Bariloche, General Roca y Catriel). Dirección directa de Estela Mari Rojas, Martillera Colegiada Mat. 35 RP 2026.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: defaultTitle, template: `%s | ${siteName}` },
  description: defaultDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "Real Estate",
  verification: {
    google: "googled9f5728c228e184a",
    other: {
      "msvalidate.01": "AA6CC44F6736669A963F04071BDA74A2",
    },
  },
  icons: {
    icon: [
      { url: "/favicon-altum.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/favicon-altum.png"],
    apple: [
      { url: "/favicon-altum.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: siteUrl,
    siteName,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: defaultTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["RealEstateAgent", "LocalBusiness", "ProfessionalService"],
  "@id": `${siteUrl}/#organization`,
  name: siteName,
  alternateName: [
    "Altum Inmobiliaria",
    "ALTUM Servicios y Consultoría Inmobiliaria",
  ],
  description:
    "ALTUM SCI es una firma inmobiliaria boutique y de consultoría patrimonial en la Provincia de Río Negro (Patagonia Argentina), dirigida por la Martillera y Corredora Pública Colegiada Estela Mari Rojas (Mat. 35 RP 2026). Especializada en residencias de categoría, desarrollos, chacras y tasaciones periciales oficiales en Cipolletti, San Carlos de Bariloche, General Roca y Catriel.",
  disambiguatingDescription:
    "ALTUM SCI es la firma inmobiliaria boutique matriculada en la Provincia de Río Negro (Mat. 35 RP 2026), dedicada a propiedades seleccionadas y asesoría patrimonial personalizada.",
  url: siteUrl,
  logo: `${siteUrl}/favicon-altum.png`,
  image: `${siteUrl}/opengraph-image`,
  telephone: contact.telephone,
  email: contact.email,
  areaServed: [
    { "@type": "AdministrativeArea", name: "Provincia de Río Negro" },
    { "@type": "City", name: "Cipolletti" },
    { "@type": "City", name: "San Carlos de Bariloche" },
    { "@type": "City", name: "General Roca" },
    { "@type": "City", name: "Catriel" },
    { "@type": "City", name: "Viedma" },
    { "@type": "City", name: "Las Grutas" },
  ],
  founder: {
    "@type": "Person",
    name: "Estela Mari Rojas",
    jobTitle: "Martillera y Corredora Pública Colegiada (Mat. 35 RP 2026)",
  },
  employee: {
    "@type": "Person",
    name: "Estela Mari Rojas",
    jobTitle: "Martillera y Corredora Pública Colegiada (Mat. 35 RP 2026)",
  },
  knowsAbout: [
    "Propiedades de lujo en Río Negro",
    "Inmobiliaria en Cipolletti",
    "Residencias en San Carlos de Bariloche",
    "Chacras y desarrollos en General Roca y Alto Valle de Río Negro",
    "Inversión inmobiliaria en Catriel, Río Negro",
    "Tasaciones inmobiliarias oficiales en la Provincia de Río Negro",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Cartera Privada y Servicios Inmobiliarios ALTUM SCI · Río Negro",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Comercialización de Residencias, Lotes y Chacras en Río Negro",
          description:
            "Asesoramiento confidencial y curaduría de activos seleccionados en Cipolletti, Bariloche, General Roca y Catriel.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Tasación Pericial Inmobiliaria Oficial (Mat. 35 RP 2026)",
          description:
            "Dictamen técnico de valuación para compraventa, bancos y sucesiones en la Provincia de Río Negro.",
        },
      },
    ],
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: siteName,
  publisher: { "@id": `${siteUrl}/#organization` },
  inLanguage: "es-AR",
};

import { getSiteConfig } from "@/lib/site-config";
import { buildThemeCssVars } from "@/lib/site-config-types";

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const siteConfig = await getSiteConfig();
  const themeCss = buildThemeCssVars(siteConfig.theme);

  return (
    <html
      lang="es"
      className={chivoMono.variable}
      data-motion={siteConfig.theme.motionLevel}
      // El script de la cortina puede agregar data-altum-intro antes de hidratar.
      suppressHydrationWarning
    >
      <head>
        {/* Decide la cortina de intro antes del primer pintado (ver ArchitecturalIntroCurtain). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <link rel="dns-prefetch" href="https://wa.me" />
        <style
          id="altum-theme-vars"
          dangerouslySetInnerHTML={{ __html: themeCss }}
        />
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
      </head>
      <body className="font-body antialiased bg-[var(--altum-bg,#F7F4EE)] text-[var(--altum-ink,#161513)] selection:bg-bronce/20 selection:text-[#161513]">
        <AppShell siteConfig={siteConfig}>{children}</AppShell>
      </body>
    </html>
  );
}
