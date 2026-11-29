import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Globe2,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { pageMeta, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export const metadata: Metadata = pageMeta({
  title: "Patagonia Real Estate in Río Negro, Argentina | ALTUM SCI",
  description:
    "Boutique real estate advisory and private property curation exclusively in Río Negro Province, Patagonia Argentina (San Carlos de Bariloche, Cipolletti, General Roca, Catriel, Viedma & Las Grutas). Led by Licensed Broker Estela Mari Rojas (Mat. 35 RP 2026).",
  path: "/en",
  keywords: [
    "Patagonia real estate Argentina",
    "Bariloche luxury real estate",
    "buy property in Patagonia Argentina",
    "Rio Negro real estate advisor",
    "off-market Patagonia properties",
  ],
});

const PLACES = [
  {
    name: "San Carlos de Bariloche",
    region: "Andes & Lake Nahuel Huapi",
    focus: "Mountain estates, lakefront lots & off-market retreats",
    href: "/inmobiliaria-bariloche",
  },
  {
    name: "Cipolletti",
    region: "Alto Valle · Río Negro",
    focus: "Gated residential communities, executive homes & developments",
    href: "/inmobiliaria-cipolletti",
  },
  {
    name: "General Roca",
    region: "Alto Valle · Río Negro",
    focus: "Productive estates (chacras) with irrigation rights & residences",
    href: "/inmobiliaria-general-roca",
  },
  {
    name: "Catriel",
    region: "Northern Río Negro",
    focus: "Corporate housing, land parcels & energy-corridor assets",
    href: "/inmobiliaria-catriel",
  },
  {
    name: "Viedma & Las Grutas",
    region: "Patagonian Atlantic Coast",
    focus: "Coastal residences, ocean-view lots & seasonal rental assets",
    href: "/inmobiliaria-viedma-las-grutas",
  },
];

const PROTOCOL_STEPS = [
  {
    num: "01",
    title: "Private Brief & Territorial Strategy",
    desc: "We align on your lifestyle or investment goal across Río Negro Province and curate audited properties — including discreet off-market listings.",
  },
  {
    num: "02",
    title: "Live Virtual Tours & Due Diligence",
    desc: "High-definition live walkthroughs, title verification at the Río Negro Property Registry, survey checks, and municipal zoning confirmation before any deposit.",
  },
  {
    num: "03",
    title: "Remote Legal & Notarial Closing",
    desc: "Full coordination with local public notaries (escribanos), tax ID (CDI) guidance for non-residents, and apostilled Power of Attorney when you cannot attend in person.",
  },
  {
    num: "04",
    title: "Post-Closing Stewardship",
    desc: "Ongoing property oversight, contract administration, and official licensed valuations signed by Estela Mari Rojas (Mat. 35 RP 2026).",
  },
];

const WA_EN = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hello Estela (ALTUM SCI), I am an international buyer interested in private real estate opportunities in Río Negro, Patagonia Argentina.",
)}`;

export default function EnglishInternationalPage() {
  return (
    <main
      lang="en"
      className="min-h-screen bg-[#F7F4EE] text-[#161513]"
    >
      <JsonLd data={breadcrumbJsonLd([{ name: "English", path: "/en" }])} />

      {/* Hero */}
      <section className="relative pt-40 pb-24 lg:pb-32 overflow-hidden border-b border-[#161513]/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(860px circle at 80% 10%, rgba(154,120,60,0.11), transparent 60%)",
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                International Private Office · Río Negro, Patagonia
              </span>
            </div>
            <Link
              href="/"
              className="font-body text-[10.5px] uppercase tracking-[0.2em] text-[#5E584F] hover:text-[#9A783C] transition-colors"
            >
              Ver versión en Español →
            </Link>
          </div>

          <h1
            className="lux-display text-[#161513] max-w-4xl mb-7"
            style={{ fontSize: "clamp(2.6rem, 5.6vw, 4.8rem)" }}
          >
            Boutique real estate across{" "}
            <em className="rd-serif text-[#9A783C]">Patagonia’s Río Negro.</em>
          </h1>

          <p className="font-body text-[#4E4A43] text-base sm:text-lg leading-relaxed max-w-2xl mb-10 font-light">
            <strong className="text-[#161513] font-medium">ALTUM SCI</strong> is
            a licensed boutique real estate &amp; wealth advisory practice
            operating exclusively in the{" "}
            <strong className="text-[#161513] font-medium">
              Province of Río Negro, Argentina
            </strong>
            . Led directly by Licensed Broker &amp; Valuer{" "}
            <strong className="text-[#161513] font-medium">
              Estela Mari Rojas (Mat. 35 RP 2026)
            </strong>
            , we specialize in private-pricing curation and end-to-end remote
            closings for international buyers.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <a
              href={WA_EN}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer-ink inline-flex items-center gap-2.5 px-7 py-4 rounded-full text-[#FCFBF8] font-body text-[11px] font-semibold tracking-[0.2em] uppercase"
            >
              <span>Schedule a private video call</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/proyectos"
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full border border-[#161513]/20 bg-[#FCFBF8] text-[#161513] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
            >
              <span>Browse curated portfolio</span>
            </Link>
            <Link
              href="/tasaciones"
              className="inline-flex items-center gap-2.5 px-6 py-4 rounded-full border border-[#9A783C]/40 bg-[#9A783C]/10 text-[#9A783C] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#9A783C] hover:text-[#FCFBF8] transition-colors"
            >
              <span>Official valuations · 48h</span>
            </Link>
          </div>

          {/* 3 Pillars */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 pt-10 border-t border-[#161513]/10">
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="h-5 w-5 text-[#9A783C] shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-xl text-[#161513]">
                  Private Pricing Policy
                </p>
                <p className="mt-1 font-body text-xs text-[#4E4A43] leading-relaxed">
                  Values and negotiation terms are shared strictly in private to
                  protect owner discretion and asset positioning.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Scale className="h-5 w-5 text-[#9A783C] shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-xl text-[#161513]">
                  Licensed Legal Oversight
                </p>
                <p className="mt-1 font-body text-xs text-[#4E4A43] leading-relaxed">
                  Direct supervision under Mat. 35 RP 2026 (Río Negro Real
                  Estate Board) with full title &amp; registry verification.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Globe2 className="h-5 w-5 text-[#9A783C] shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-xl text-[#161513]">
                  Seamless Remote Closings
                </p>
                <p className="mt-1 font-body text-xs text-[#4E4A43] leading-relaxed">
                  Non-resident CDI guidance, apostilled Power of Attorney
                  coordination, and live HD property inspections.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Markets in Río Negro */}
      <section className="py-24 bg-[#EFEAE0] border-b border-[#161513]/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Territorial Footprint
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl text-[#161513] mb-12">
            Five distinct markets in{" "}
            <em className="italic text-[#9A783C]">Río Negro.</em>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLACES.map((p) => (
              <Link
                key={p.name}
                href={p.href}
                className="group lux-surface rounded-3xl p-7 flex flex-col justify-between gap-5 transition-all hover:border-[#9A783C]/50"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 font-body text-[10px] uppercase tracking-[0.22em] text-[#9A783C]">
                    <MapPin className="h-3 w-3" />
                    {p.region}
                  </span>
                  <h3 className="font-display text-2xl text-[#161513] group-hover:text-[#9A783C] transition-colors">
                    {p.name}
                  </h3>
                  <p className="font-body text-xs text-[#4E4A43] leading-relaxed">
                    {p.focus}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-body text-[10px] uppercase tracking-[0.2em] text-[#161513] group-hover:text-[#9A783C]">
                  Explore market
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Remote Closing Protocol */}
      <section className="py-24 bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Non-Resident Acquisition Protocol
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl text-[#161513] mb-12 max-w-2xl">
            How international clients{" "}
            <em className="italic text-[#9A783C]">acquire with certainty.</em>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PROTOCOL_STEPS.map((s) => (
              <article
                key={s.num}
                className="lux-surface rounded-3xl p-8 space-y-3"
              >
                <span className="font-mono text-[10px] tracking-[0.28em] text-[#9A783C]">
                  STEP {s.num}
                </span>
                <h3 className="font-display text-2xl text-[#161513]">
                  {s.title}
                </h3>
                <p className="font-body text-sm text-[#4E4A43] leading-relaxed font-light">
                  {s.desc}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-14 rounded-3xl border border-[#9A783C]/30 bg-[#EFEAE0] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="inline-flex items-center gap-2 font-body text-[10px] uppercase tracking-[0.24em] text-[#9A783C]">
                <Sparkles className="h-3.5 w-3.5" />
                Direct Advisory
              </p>
              <h3 className="font-display text-3xl text-[#161513]">
                Ready to discuss a private mandate in Patagonia?
              </h3>
              <p className="font-body text-sm text-[#4E4A43] font-light">
                Speak directly with Estela Mari Rojas via WhatsApp or book a
                private video consultation with calendar confirmation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={WA_EN}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer-ink inline-flex items-center gap-2 px-7 py-4 rounded-full text-[#FCFBF8] font-body text-[11px] font-semibold tracking-[0.2em] uppercase"
              >
                <span>WhatsApp Direct</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <Link
                href="/contacto#agendar"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-[#161513]/20 bg-[#FCFBF8] text-[#161513] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
              >
                <span>Book Video Call</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
