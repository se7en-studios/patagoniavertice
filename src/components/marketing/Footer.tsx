"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  ArrowUp,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { WHATSAPP_URL } from "@/lib/constants";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { MagneticPull } from "@/components/ui/KineticCard3D";
import { SplitLineReveal, HairlineReveal } from "@/components/ui/LuxuryMotion";
import { useSiteConfig } from "@/components/marketing/SiteConfigContext";
import { publicLogoSrc } from "@/lib/logo";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/proyectos", label: "Cartera" },
  { href: "/servicios", label: "Servicios" },
  { href: "/tasaciones", label: "Tasaciones Oficiales" },
  { href: "/guias", label: "Guías de Inversión" },
  { href: "/nosotros", label: "Dirección" },
  { href: "/contacto", label: "Contacto Privado" },
];

const zonaLinks = [
  { href: "/inmobiliaria-cipolletti", label: "Cipolletti" },
  { href: "/inmobiliaria-bariloche", label: "San Carlos de Bariloche" },
  { href: "/inmobiliaria-general-roca", label: "General Roca" },
  { href: "/inmobiliaria-catriel", label: "Catriel" },
  { href: "/inmobiliaria-viedma-las-grutas", label: "Viedma & Las Grutas" },
];

export default function Footer() {
  const siteConfig = useSiteConfig();
  const perfil = siteConfig.perfil;
  const waDigits = (perfil.whatsapp || "5492996095742").replace(/\D/g, "");
  const waHref = waDigits ? `https://wa.me/${waDigits}` : WHATSAPP_URL;
  const telHref = `tel:+${(perfil.telefono || "5492996095742").replace(/\D/g, "")}`;
  const logoSrc = publicLogoSrc(perfil.logoUrl);
  const avatarSrc = perfil.foto || "/estela-avatar.jpg";
  const redes = [
    { label: "Instagram", href: perfil.redes?.instagram?.trim() },
    { label: "LinkedIn", href: perfil.redes?.linkedin?.trim() },
    { label: "Facebook", href: perfil.redes?.facebook?.trim() },
  ].filter((r): r is { label: string; href: string } => Boolean(r.href));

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
      className={`relative overflow-hidden border-t ${"bg-[#EAE3D6] text-[#161513] border-[#161513]/[0.1]"}`}
    >
      {/* Topografía patagónica sutil en el cierre */}
      <PatagoniaTopographyCanvas variant={"light"} className={"opacity-55"} />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(760px circle at 20% 0%, rgba(154,120,60,0.1), transparent 62%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-16 sm:pt-24 pb-24 md:pb-12">
        {/* ── 1. Invitación Privada Minimalista ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className={`h-px w-8 ${"bg-[#9A783C]"}`} />
              <span className={`lux-eyebrow text-[10px] ${"text-[#7D5E29]"}`}>
                Oficina privada · Río Negro
              </span>
            </div>

            <h3
              className={`lux-display ${"text-[#161513]"}`}
              style={{ fontSize: "clamp(2.2rem, 4vw, 3.45rem)" }}
            >
              <SplitLineReveal>
                Conversemos sobre su próxima operación en{" "}
                <em className={`rd-serif ${"text-[#9A783C]"}`}>Río Negro.</em>
              </SplitLineReveal>
            </h3>

            <div className="flex items-center gap-3.5 pt-2">
              <div
                className={`relative w-10 h-10 rounded-full overflow-hidden shrink-0 ${"ring-1 ring-[#9A783C]/65"}`}
              >
                <Image
                  src={avatarSrc}
                  alt={perfil.nombre || "Estela Mari Rojas"}
                  fill
                  sizes="40px"
                  className="object-cover"
                  unoptimized={avatarSrc.startsWith("http")}
                />
              </div>
              <div>
                <p
                  className={`font-display text-lg leading-tight ${"text-[#161513]"}`}
                >
                  {perfil.nombre || "Estela Mari Rojas"}
                </p>
                <p className={`font-body text-xs ${"text-[#4E4A43]"}`}>
                  {perfil.titulo || "Martillera y Corredora Pública Colegiada"} ·{" "}
                  {perfil.matricula || "Mat. 35 RP 2026"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <MagneticPull strength={0.18}>
              <button
                type="button"
                onClick={() => triggerConcierge("adquirir")}
                className={`lux-btn ${"lux-btn-ink"} !h-12 !pl-6 !pr-2`}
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
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center rounded-full border px-6 h-12 font-body text-[10.5px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 ${"border-[#161513]/[0.18] bg-[#FCFBF8]/75 text-[#161513] hover:border-[#9A783C] hover:text-[#7D5E29]"}`}
              >
                WhatsApp Directo
              </a>
            </MagneticPull>
          </div>
        </div>

        <HairlineReveal variant={"light"} className="mb-14" />

        {/* ── 2. Grilla Minimalista de 3 Columnas ── */}
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b ${"border-[#161513]/[0.1]"}`}
        >
          {/* Col 1: Firma & Credencial */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div
                className={`flex items-center justify-center rounded-xl px-2.5 py-1.5 border ${"bg-[#FCFBF8] border-[#161513]/[0.1]"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoSrc}
                  alt="ALTUM SCI"
                  width={180}
                  height={211}
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div>
                <span
                  className={`block font-display text-xl tracking-[0.12em] uppercase ${"text-[#161513]"}`}
                >
                  ALTUM <span className={"text-[#7D5E29]"}>SCI</span>
                </span>
                <span
                  className={`block font-body text-[9px] tracking-[0.24em] uppercase mt-0.5 ${"text-[#5E584F]"}`}
                >
                  Servicios &amp; Consultoría Inmobiliaria
                </span>
              </div>
            </Link>

            <p
              className={`font-body text-sm leading-relaxed max-w-sm ${"text-[#4E4A43] font-normal"}`}
            >
              Curaduría privada de propiedades, tasaciones oficiales y auditoría
              dominial exclusivamente en la Provincia de Río Negro.
            </p>

            <div
              className={`flex items-center gap-2 text-xs font-body ${"text-[#7D5E29] font-medium"}`}
            >
              <ShieldCheck className={`w-4 h-4 shrink-0 ${"text-[#9A783C]"}`} />
              <span>{perfil.colegio || "Colegio de Martilleros de Río Negro · IV Circ."}</span>
            </div>

            {redes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {redes.map((r) => (
                  <a
                    key={r.label}
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#161513]/[0.14] bg-[#FCFBF8]/80 px-3 py-1 font-body text-[10px] uppercase tracking-[0.18em] text-[#4E4A43] hover:border-[#9A783C] hover:text-[#7D5E29] transition-colors"
                  >
                    <span>{r.label}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Col 2: Navegación & Plazas */}
          <div className="md:col-span-3 space-y-4">
            <h4 className={`lux-eyebrow text-[10px] ${"text-[#7D5E29]"}`}>
              Navegación
            </h4>
            <ul className="space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className={`footer-link font-body text-sm transition-colors ${"text-[#4E4A43] hover:text-[#161513]"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => triggerConcierge("tasacion")}
                  className={`footer-link font-body text-sm transition-colors ${"text-[#7D5E29] font-medium hover:text-[#161513]"}`}
                >
                  Tasación Pericial 48 hs
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Plazas & Línea Directa */}
          <div className="md:col-span-4 space-y-6">
            <div className="space-y-3">
              <h4 className={`lux-eyebrow text-[10px] ${"text-[#7D5E29]"}`}>
                Provincia de Río Negro
              </h4>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {zonaLinks.map((z) => (
                  <Link
                    key={z.label}
                    href={z.href}
                    className={`footer-link font-body text-sm transition-colors ${"text-[#4E4A43] hover:text-[#161513]"}`}
                  >
                    {z.label}
                  </Link>
                ))}
              </div>
            </div>

            <div
              className={`pt-4 border-t space-y-2 text-xs font-body ${"border-[#161513]/[0.1] text-[#4E4A43]"}`}
            >
              <a
                href={telHref}
                className={`flex items-center gap-2.5 transition-colors ${"hover:text-[#7D5E29]"}`}
              >
                <Phone className={`w-3.5 h-3.5 ${"text-[#9A783C]"}`} />
                <span>{perfil.telefono || "+54 9 299 609-5742"}</span>
              </a>
              <a
                href={`mailto:${perfil.email || "altumsci@gmail.com"}`}
                className={`flex items-center gap-2.5 transition-colors ${"hover:text-[#7D5E29]"}`}
              >
                <Mail className={`w-3.5 h-3.5 ${"text-[#9A783C]"}`} />
                <span>{perfil.email || "altumsci@gmail.com"}</span>
              </a>
              <div className="flex items-center gap-2.5">
                <MapPin className={`w-3.5 h-3.5 ${"text-[#9A783C]"}`} />
                <span>{perfil.direccionOficina || "Cipolletti · Provincia de Río Negro"}</span>
              </div>
              {perfil.horarioAtencion && (
                <div className="flex items-center gap-2.5">
                  <Clock className={`w-3.5 h-3.5 ${"text-[#9A783C]"}`} />
                  <span>{perfil.horarioAtencion}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── 3. Firma Monumental Cinética ALTUM SCI ── */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden py-6 sm:py-8 text-center"
        >
          <m.div
            style={{
              y: wordmarkY,
              opacity: wordmarkOpacity,
              letterSpacing: wordmarkSpacing,
            }}
            className={`font-display font-light uppercase leading-none whitespace-nowrap will-change-transform ${"text-[#161513]"}`}
          >
            <span style={{ fontSize: "clamp(3.2rem, 11.5vw, 10.5rem)" }}>
              ALTUM SCI
            </span>
          </m.div>
        </div>

        {/* ── 4. Barra Legal & Volver Arriba ── */}
        <div
          className={`pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 lg:pr-56 text-xs font-body ${"border-[#161513]/[0.1] text-[#5E584F]"}`}
        >
          <p>
            © {new Date().getFullYear()} ALTUM SCI · Estela Mari Rojas (Mat. 35
            RP 2026) · Provincia de Río Negro, Argentina.
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/admin"
              className={`transition-colors text-[10.5px] uppercase tracking-[0.2em] ${"hover:text-[#7D5E29]"}`}
            >
              Acceso Privado
            </Link>
            <MagneticPull strength={0.2}>
              <button
                type="button"
                onClick={scrollToTop}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${"border-[#161513]/[0.18] bg-[#FCFBF8]/75 text-[#161513] hover:border-[#9A783C] hover:text-[#7D5E29]"}`}
              >
                <span>Volver arriba</span>
                <ArrowUp className="w-3 h-3" aria-hidden="true" />
              </button>
            </MagneticPull>
          </div>
        </div>
      </div>
    </footer>
  );
}
