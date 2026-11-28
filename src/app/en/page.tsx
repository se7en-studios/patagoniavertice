import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { siteUrl, siteName } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Río Negro Luxury Real Estate & Private Advisory — Patagonia, Argentina",
  description:
    "ALTUM SCI is a licensed boutique real estate firm operating exclusively in Río Negro Province (Patagonia, Argentina), led by Public Broker Estela Mari Rojas (Mat. 35 RP 2026). Private pricing upon inquiry.",
  alternates: {
    canonical: `${siteUrl}/en`,
    languages: {
      "es-AR": siteUrl,
      en: `${siteUrl}/en`,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${siteUrl}/en`,
    siteName,
    title: "Río Negro Luxury Real Estate Advisory | ALTUM SCI (Argentina)",
    description:
      "Exclusive residences, mountain estates, and private land advisory in Cipolletti, San Carlos de Bariloche, General Roca, and Catriel — Río Negro Province.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ALTUM SCI · Río Negro Real Estate",
      },
    ],
  },
};

const EN_FAQS = [
  {
    q: "Can international buyers acquire property in Río Negro Province remotely?",
    a: "Yes. ALTUM SCI coordinates remote acquisitions for international and non-resident clients through notarized powers of attorney, live private inspections, and full title verification supervised by Licensed Public Broker Estela Mari Rojas (Mat. 35 RP 2026).",
  },
  {
    q: "Why are property prices not published online?",
    a: "In line with private luxury brokerage standards, valuations, negotiation terms, and technical dossiers are shared confidentially upon direct inquiry with our principal broker.",
  },
  {
    q: "Which regions of Patagonia does ALTUM SCI cover?",
    a: "We operate exclusively within Río Negro Province, including Cipolletti, San Carlos de Bariloche, General Roca, Catriel, and Viedma.",
  },
];

export default function EnglishInvestorPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: EN_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <main className="min-h-screen bg-[#070A10] text-[#F4EFE6] pt-36 pb-24">
      <JsonLd data={faqSchema} />

      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-10 border-b border-white/[0.08]">
          <span className="lux-eyebrow text-[10px] text-champagne">
            International Private Desk · Río Negro Province, Argentina
          </span>
          <Link
            href="/"
            className="font-body text-[10.5px] uppercase tracking-[0.2em] text-[#F4EFE6]/60 hover:text-champagne transition-colors"
          >
            Versión en Español (ES) →
          </Link>
        </div>

        <header className="max-w-4xl mb-16">
          <h1
            className="lux-display text-[#F4EFE6] mb-6"
            style={{ fontSize: "clamp(2.6rem, 5.2vw, 4.6rem)" }}
          >
            Private real estate advisory in{" "}
            <em className="rd-serif text-champagne">Río Negro, Patagonia.</em>
          </h1>

          <p className="font-body text-[#F4EFE6]/68 text-base sm:text-lg leading-relaxed font-light p-7 rounded-3xl lux-surface">
            <strong className="text-[#F4EFE6] font-medium">ALTUM SCI</strong> is
            a licensed boutique real estate firm operating exclusively in{" "}
            <strong className="text-[#F4EFE6] font-medium">
              Río Negro Province, Argentina
            </strong>
            , led by Public Broker &amp; Appraiser{" "}
            <strong className="text-[#F4EFE6] font-medium">
              Estela Mari Rojas
            </strong>{" "}
            (License <strong className="text-champagne">Mat. 35 RP 2026</strong>
            ). We represent luxury residences in Cipolletti, Andean estates in
            San Carlos de Bariloche, private ranches in General Roca, and
            strategic assets in Catriel under strict confidentiality.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            {
              num: "01",
              title: "Title & Legal Due Diligence",
              body: "Every property is audited personally by our principal licensed broker prior to presentation.",
            },
            {
              num: "02",
              title: "Confidential Off-Market Access",
              body: "Private pricing and reserved listings shared directly with qualified buyers and family offices.",
            },
            {
              num: "03",
              title: "Remote Notarized Closing",
              body: "End-to-end representation for international buyers from live walkthroughs to deed transfer.",
            },
          ].map((item) => (
            <div key={item.num} className="p-8 rounded-3xl lux-surface">
              <span className="font-display text-2xl text-champagne block mb-4">
                {item.num}
              </span>
              <h2 className="font-display text-2xl text-[#F4EFE6] mb-3">
                {item.title}
              </h2>
              <p className="font-body text-sm text-[#F4EFE6]/60 leading-relaxed font-light">
                {item.body}
              </p>
            </div>
          ))}
        </section>

        <section className="mb-16">
          <h2 className="lux-display text-3xl text-[#F4EFE6] mb-6">
            Frequently Asked{" "}
            <em className="rd-serif text-champagne">Questions</em>
          </h2>
          <div className="space-y-4">
            {EN_FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl lux-surface p-7">
                <h3 className="font-display text-xl text-[#F4EFE6] mb-2">
                  {item.q}
                </h3>
                <p className="font-body text-[#F4EFE6]/62 text-sm leading-relaxed font-light">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-3xl lux-surface p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="lux-eyebrow text-champagne text-[10px] block mb-2">
              Direct Advisory · Estela Mari Rojas (Mat. 35 RP 2026)
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F4EFE6]">
              Request a private consultation for Río Negro properties
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Hello Estela (ALTUM SCI), I would like to schedule a private consultation regarding properties in Río Negro Province.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="lux-btn !h-12 !pl-6 !pr-2"
            >
              <span className="rd-roll">
                <span>Private Inquiry</span>
                <span aria-hidden="true">Private Inquiry</span>
              </span>
              <span className="rd-btn__icon !w-8 !h-8 !bg-[#070A10] text-champagne">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
