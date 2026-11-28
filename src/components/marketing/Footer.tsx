"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  ArrowUp,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { WHATSAPP_URL } from "@/lib/constants";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { MagneticPull } from "@/components/ui/KineticCard3D";
import { SplitLineReveal, HairlineReveal } from "@/components/ui/LuxuryMotion";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/proyectos", label: "Cartera" },
  { href: "/servicios", label: "Servicios" },
  { href: "/nosotros", label: "Dirección" },
  { href: "/contacto", label: "Contacto Privado" },
];

const zonaLinks = [
  { href: "/inmobiliaria-cipoletti", label: "Cipolletti" },
  {
    href: "/proyectos?ciudad=San+Carlos+de+Bariloche",
    label: "San Carlos de Bariloche",
  },
  { href: "/propiedades-rio-negro", label: "General Roca" },
  { href: "/inmobiliaria-catriel", label: "Catriel" },
];

export default function Footer() {
  const isLight = true;
  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 26,
    mass: 0.45,
  });

  // Marca monumental ALTUM SCI que respira y se expande sutilmente al llegar al final de la página
  const wordmarkY = useTransform(smooth, [0, 1], [38, 0]);
  const wordmarkOpacity = useTransform(smooth, [0.15, 0.9], [0.07, 0.22]);
  const wordmarkSpacing = useTransform(smooth, [0, 1], ["0.26em", "0.14em"]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const triggerConcierge = (mode: "adquirir" | "vender" | "tasacion") => {
    window.dispatchEvent(
      new CustomEvent("altum:open-concierge", { detail: { mode } }),
    );
  };

  return (
    <footer
      ref={footerRef}
      className={`relative overflow-hidden border-t ${
        isLight
          ? "bg-[#EAE3D6] text-[#161513] border-[#161513]/[0.1]"
          : "bg-[#05080F] text-[#F4EFE6] border-dorado/15"
      }`}
    >
      {/* Topografía patagónica sutil en el cierre */}
      <PatagoniaTopographyCanvas
        variant={isLight ? "light" : "dark"}
        className={isLight ? "opacity-55" : "opacity-35"}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(760px circle at 20% 0%, rgba(154,120,60,0.1), transparent 62%)"
            : "radial-gradient(760px circle at 20% 0%, rgba(201,168,92,0.08), transparent 62%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-16 sm:pt-24 pb-24 md:pb-12">
        {/* ── 1. Invitación Privada Minimalista ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <span
                className={`h-px w-8 ${
                  isLight ? "bg-[#9A783C]" : "bg-dorado/75"
                }`}
              />
              <span
                className={`lux-eyebrow text-[10px] ${
                  isLight ? "text-[#9A783C]" : "text-champagne"
                }`}
              >
                Private Real Estate Office · Provincia de Río Negro
              </span>
            </div>

            <h3
              className={`lux-display ${
                isLight ? "text-[#161513]" : "text-[#F4EFE6]"
              }`}
              style={{ fontSize: "clamp(2.2rem, 4vw, 3.45rem)" }}
            >
              <SplitLineReveal>
                Conversemos sobre su próxima operación en{" "}
                <em
                  className={`rd-serif ${
                    isLight ? "text-[#9A783C]" : "text-champagne"
                  }`}
                >
                  Río Negro.
                </em>
              </SplitLineReveal>
            </h3>

            <div className="flex items-center gap-3.5 pt-2">
              <div
                className={`relative w-10 h-10 rounded-full overflow-hidden shrink-0 ${
                  isLight
                    ? "ring-1 ring-[#9A783C]/65"
                    : "ring-1 ring-dorado/60"
                }`}
              >
                <Image
                  src="/estela-avatar.jpg"
                  alt="Estela Mari Rojas"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div>
                <p
                  className={`font-display text-lg leading-tight ${
                    isLight ? "text-[#161513]" : "text-[#F4EFE6]"
                  }`}
                >
                  Estela Mari Rojas
                </p>
                <p
                  className={`font-body text-xs ${
                    isLight ? "text-[#4E4A43]" : "text-[#F4EFE6]/50"
                  }`}
                >
                  Martillera y Corredora Pública Colegiada · Mat. 35 RP 2026
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <MagneticPull strength={0.18}>
              <button
                type="button"
                onClick={() => triggerConcierge("adquirir")}
                className={`lux-btn ${
                  isLight ? "lux-btn-ink" : ""
                } !h-12 !pl-6 !pr-2`}
              >
                <span className="rd-roll">
                  <span>Concierge Privado</span>
                  <span aria-hidden="true">Concierge Privado</span>
                </span>
                <span className="rd-btn__icon !w-8 !h-8" aria-hidden="true">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </MagneticPull>

            <MagneticPull strength={0.15}>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center rounded-full border px-6 h-12 font-body text-[10.5px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 ${
                  isLight
                    ? "border-[#161513]/[0.18] bg-[#FCFBF8]/75 text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C]"
                    : "border-dorado/25 hover:border-champagne text-[#F4EFE6]/85 hover:text-champagne"
                }`}
              >
                WhatsApp Directo
              </a>
            </MagneticPull>
          </div>
        </div>

        <HairlineReveal
          variant={isLight ? "light" : "dark"}
          className="mb-14"
        />

        {/* ── 2. Grilla Minimalista de 3 Columnas ── */}
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b ${
            isLight ? "border-[#161513]/[0.1]" : "border-white/[0.08]"
          }`}
        >
          {/* Col 1: Firma & Credencial */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div
                className={`flex items-center justify-center rounded-xl px-2.5 py-1.5 border ${
                  isLight
                    ? "bg-[#FCFBF8] border-[#161513]/[0.1]"
                    : "bg-[#F4EFE6] border-dorado/40"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-altum-crop.png"
                  alt="ALTUM SCI"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div>
                <span
                  className={`block font-display text-xl tracking-[0.12em] uppercase ${
                    isLight ? "text-[#161513]" : "text-[#F4EFE6]"
                  }`}
                >
                  ALTUM{" "}
                  <span
                    className={isLight ? "text-[#9A783C]" : "text-champagne"}
                  >
                    SCI
                  </span>
                </span>
                <span
                  className={`block font-body text-[9px] tracking-[0.24em] uppercase mt-0.5 ${
                    isLight ? "text-[#5E584F]" : "text-[#F4EFE6]/45"
                  }`}
                >
                  Servicios &amp; Consultoría Inmobiliaria
                </span>
              </div>
            </Link>

            <p
              className={`font-body text-sm leading-relaxed max-w-sm ${
                isLight
                  ? "text-[#4E4A43] font-normal"
                  : "text-[#F4EFE6]/55 font-light"
              }`}
            >
              Curaduría privada de propiedades, tasaciones oficiales y auditoría
              dominial exclusivamente en la Provincia de Río Negro.
            </p>

            <div
              className={`flex items-center gap-2 text-xs font-body ${
                isLight ? "text-[#9A783C] font-medium" : "text-champagne/85"
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  isLight ? "text-[#9A783C]" : "text-dorado"
                }`}
              />
              <span>Colegio de Martilleros de Río Negro · IV Circ.</span>
            </div>
          </div>

          {/* Col 2: Navegación & Plazas */}
          <div className="md:col-span-3 space-y-4">
            <h4
              className={`lux-eyebrow text-[10px] ${
                isLight ? "text-[#9A783C]" : "text-champagne/90"
              }`}
            >
              Navegación
            </h4>
            <ul className="space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className={`footer-link font-body text-sm transition-colors ${
                      isLight
                        ? "text-[#4E4A43] hover:text-[#161513]"
                        : "text-[#F4EFE6]/60 hover:text-[#F4EFE6]"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => triggerConcierge("tasacion")}
                  className={`footer-link font-body text-sm transition-colors ${
                    isLight
                      ? "text-[#9A783C] font-medium hover:text-[#161513]"
                      : "text-champagne/85 hover:text-champagne"
                  }`}
                >
                  Tasación Pericial 48 hs
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Plazas & Línea Directa */}
          <div className="md:col-span-4 space-y-6">
            <div className="space-y-3">
              <h4
                className={`lux-eyebrow text-[10px] ${
                  isLight ? "text-[#9A783C]" : "text-champagne/90"
                }`}
              >
                Provincia de Río Negro
              </h4>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {zonaLinks.map((z) => (
                  <Link
                    key={z.label}
                    href={z.href}
                    className={`footer-link font-body text-sm transition-colors ${
                      isLight
                        ? "text-[#4E4A43] hover:text-[#161513]"
                        : "text-[#F4EFE6]/60 hover:text-[#F4EFE6]"
                    }`}
                  >
                    {z.label}
                  </Link>
                ))}
              </div>
            </div>

            <div
              className={`pt-4 border-t space-y-2 text-xs font-body ${
                isLight
                  ? "border-[#161513]/[0.1] text-[#4E4A43]"
                  : "border-white/[0.08] text-[#F4EFE6]/60"
              }`}
            >
              <a
                href="tel:+5492996095742"
                className={`flex items-center gap-2.5 transition-colors ${
                  isLight ? "hover:text-[#9A783C]" : "hover:text-champagne"
                }`}
              >
                <Phone
                  className={`w-3.5 h-3.5 ${
                    isLight ? "text-[#9A783C]" : "text-dorado"
                  }`}
                />
                <span>+54 9 299 609-5742</span>
              </a>
              <a
                href="mailto:altumsci@gmail.com"
                className={`flex items-center gap-2.5 transition-colors ${
                  isLight ? "hover:text-[#9A783C]" : "hover:text-champagne"
                }`}
              >
                <Mail
                  className={`w-3.5 h-3.5 ${
                    isLight ? "text-[#9A783C]" : "text-dorado"
                  }`}
                />
                <span>altumsci@gmail.com</span>
              </a>
              <div className="flex items-center gap-2.5">
                <MapPin
                  className={`w-3.5 h-3.5 ${
                    isLight ? "text-[#9A783C]" : "text-dorado"
                  }`}
                />
                <span>Cipolletti · Provincia de Río Negro</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 3. Firma Monumental Cinética ALTUM SCI ── */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden py-6 sm:py-8 text-center"
        >
          <motion.div
            style={{
              y: wordmarkY,
              opacity: wordmarkOpacity,
              letterSpacing: wordmarkSpacing,
            }}
            className={`font-display font-light uppercase leading-none whitespace-nowrap will-change-transform ${
              isLight ? "text-[#161513]" : "text-champagne"
            }`}
          >
            <span style={{ fontSize: "clamp(3.2rem, 11.5vw, 10.5rem)" }}>
              ALTUM SCI
            </span>
          </motion.div>
        </div>

        {/* ── 4. Barra Legal & Volver Arriba ── */}
        <div
          className={`pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 lg:pr-56 text-xs font-body ${
            isLight
              ? "border-[#161513]/[0.1] text-[#5E584F]"
              : "border-white/[0.06] text-[#F4EFE6]/45"
          }`}
        >
          <p>
            © {new Date().getFullYear()} ALTUM SCI · Estela Mari Rojas (Mat. 35
            RP 2026) · Provincia de Río Negro, Argentina.
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/admin"
              className={`transition-colors text-[10.5px] uppercase tracking-[0.2em] ${
                isLight ? "hover:text-[#9A783C]" : "hover:text-champagne"
              }`}
            >
              Acceso Privado
            </Link>
            <MagneticPull strength={0.2}>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Volver arriba"
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  isLight
                    ? "border-[#161513]/[0.18] bg-[#FCFBF8]/75 text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C]"
                    : "border-dorado/25 hover:border-champagne text-[#F4EFE6]/70 hover:text-champagne"
                }`}
              >
                <span>Subir</span>
                <ArrowUp className="w-3 h-3" />
              </button>
            </MagneticPull>
          </div>
        </div>
      </div>
    </footer>
  );
}
