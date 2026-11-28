"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowUp, MapPin, Mail, Phone, ShieldCheck } from "lucide-react";
import { WHATSAPP_URL } from "@/lib/constants";
import { LUX_EASE } from "@/lib/animation-config";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/proyectos", label: "Cartera de Propiedades" },
  { href: "/servicios", label: "Servicios" },
  { href: "/#sec-tasador", label: "Tasación Oficial" },
  { href: "/nosotros", label: "Dirección" },
  { href: "/contacto", label: "Contacto Privado" },
];

const serviceLinks = [
  { href: "/#sec-servicios", label: "Compra & Venta Confidencial" },
  { href: "/#sec-servicios", label: "Desarrollos & Loteos Exclusivos" },
  { href: "/#sec-tasador", label: "Tasaciones Oficiales Mat. 35 RP" },
  { href: "/#sec-servicios", label: "Gestión Patrimonial Integral" },
  { href: "/#sec-servicios", label: "Estructuración Legal & Notarial" },
];

const zonaLinks = [
  { href: "/inmobiliaria-cipoletti", label: "Cipolletti" },
  { href: "/proyectos?ciudad=San+Carlos+de+Bariloche", label: "San Carlos de Bariloche" },
  { href: "/propiedades-rio-negro", label: "General Roca" },
  { href: "/inmobiliaria-catriel", label: "Catriel" },
  { href: "/propiedades-rio-negro", label: "Provincia de Río Negro" },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-[#05080F] text-[#F4EFE6] border-t border-dorado/15">
      {/* Iluminación ambiental champán muy sutil */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(760px circle at 18% 0%, rgba(201,168,92,0.08), transparent 65%), radial-gradient(640px circle at 86% 95%, rgba(25,37,61,0.28), transparent 65%)",
        }}
        aria-hidden="true"
      />

      {/* Línea divisoria champán */}
      <div className="gold-line h-px w-full opacity-70" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-16 sm:pt-24 pb-28 md:pb-16">
        {/* ── 1. Invitación Privada de Conversión ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, ease: LUX_EASE }}
          className="lux-surface rounded-3xl p-8 sm:p-10 lg:p-14 mb-16 lg:mb-20"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-dorado/70" />
                <span className="lux-eyebrow text-[10px] text-champagne">
                  Asesoría Patrimonial Privada · Provincia de Río Negro
                </span>
              </div>

              <h3
                className="lux-display text-[#F4EFE6]"
                style={{
                  fontSize: "clamp(2rem, 3.6vw, 3rem)",
                }}
              >
                Conversemos sobre su próxima operación en{" "}
                <em className="rd-serif text-champagne">Río Negro.</em>
              </h3>

              <div className="flex items-center gap-3.5 pt-2">
                <div className="relative w-11 h-11 rounded-full overflow-hidden ring-1 ring-dorado/60 shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-base text-[#F4EFE6]">
                    Estela Mari Rojas
                  </p>
                  <p className="font-body text-xs text-[#F4EFE6]/55">
                    Martillera y Corredora Pública Colegiada · Mat. 35 RP 2026
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="lux-btn !h-12 !pl-6 !pr-2"
              >
                <span className="rd-roll">
                  <span>Solicitar Entrevista</span>
                  <span aria-hidden="true">Solicitar Entrevista</span>
                </span>
                <span
                  className="rd-btn__icon !w-8 !h-8 !bg-[#070A10] text-champagne"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </a>
              <Link
                href="/proyectos"
                className="inline-flex items-center justify-center rounded-full border border-dorado/25 hover:border-champagne px-6 h-12 font-body text-[10.5px] uppercase tracking-[0.22em] text-[#F4EFE6]/85 hover:text-champagne transition-colors duration-500"
              >
                Explorar Cartera
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ── 2. Columnas Principales ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10 pb-14 border-b border-white/[0.08]">
          {/* Col 1: Marca & Credenciales */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div className="flex items-center justify-center rounded-xl bg-[#F4EFE6] px-2.5 py-1.5 border border-dorado/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-altum-crop.png"
                  alt="ALTUM SCI"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div>
                <span className="block font-display text-lg tracking-[0.14em] uppercase text-[#F4EFE6]">
                  ALTUM <span className="text-champagne">SCI</span>
                </span>
                <span className="block font-body text-[9.5px] tracking-[0.24em] uppercase text-[#F4EFE6]/45 mt-0.5">
                  Servicios &amp; Consultoría Inmobiliaria
                </span>
              </div>
            </Link>

            <p className="font-body text-sm text-[#F4EFE6]/60 leading-relaxed max-w-sm">
              Firma boutique dedicada a propiedades seleccionadas, tasaciones
              periciales y representación patrimonial confidencial en toda la
              Provincia de Río Negro.
            </p>

            <div className="flex items-center gap-2.5 pt-1 text-xs font-body text-champagne/90">
              <ShieldCheck className="w-4 h-4 shrink-0 text-dorado" />
              <span>Colegio de Martilleros de Río Negro · IV Circ.</span>
            </div>
          </div>

          {/* Col 2: Navegación */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="lux-eyebrow text-[10px] text-champagne/90">
              Navegación
            </h4>
            <ul className="space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="footer-link font-body text-sm text-[#F4EFE6]/65 hover:text-[#F4EFE6] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Servicios */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="lux-eyebrow text-[10px] text-champagne/90">
              Práctica Profesional
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="footer-link font-body text-sm text-[#F4EFE6]/65 hover:text-[#F4EFE6] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Territorios & Contacto */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-4">
              <h4 className="lux-eyebrow text-[10px] text-champagne/90">
                Provincia de Río Negro
              </h4>
              <ul className="space-y-2">
                {zonaLinks.map((z) => (
                  <li key={z.label}>
                    <Link
                      href={z.href}
                      className="footer-link font-body text-sm text-[#F4EFE6]/65 hover:text-[#F4EFE6] transition-colors"
                    >
                      {z.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/[0.08] space-y-2.5 text-xs font-body text-[#F4EFE6]/65">
              <a
                href="tel:+5492996095742"
                className="flex items-center gap-2.5 hover:text-champagne transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-dorado" />
                <span>+54 9 299 609-5742</span>
              </a>
              <a
                href="mailto:altumsci@gmail.com"
                className="flex items-center gap-2.5 hover:text-champagne transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-dorado" />
                <span>altumsci@gmail.com</span>
              </a>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-dorado" />
                <span>Cipolletti · Provincia de Río Negro</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 3. Barra Legal & Volver Arriba ── */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-body text-[#F4EFE6]/45">
          <p>
            © {new Date().getFullYear()} ALTUM SCI · Estela Mari Rojas (Mat. 35
            RP 2026) · Provincia de Río Negro, Argentina.
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/admin"
              className="hover:text-champagne transition-colors text-[11px] uppercase tracking-[0.18em]"
            >
              Acceso Privado
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Volver arriba"
              className="inline-flex items-center gap-2 rounded-full border border-dorado/25 hover:border-champagne px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#F4EFE6]/70 hover:text-champagne transition-colors"
            >
              <span>Subir</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
