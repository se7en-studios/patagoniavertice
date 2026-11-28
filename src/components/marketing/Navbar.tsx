"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { WHATSAPP_URL } from "@/lib/constants";
import { LUX_EASE } from "@/lib/animation-config";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/proyectos", label: "Propiedades" },
  { href: "/servicios", label: "Servicios" },
  { href: "/#sec-tasador", label: "Tasaciones" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const isScrolled = window.scrollY > 36;
      setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const solid = scrolled || pathname !== "/";

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-700"
      style={
        solid
          ? {
              background: "rgba(7, 10, 16, 0.88)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderBottom: "1px solid rgba(201, 168, 92, 0.16)",
              boxShadow: "0 16px 40px -20px rgba(0, 0, 0, 0.75)",
            }
          : {
              background:
                "linear-gradient(to bottom, rgba(7, 10, 16, 0.82) 0%, rgba(7, 10, 16, 0) 100%)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
            }
      }
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between h-20 md:h-[86px]">
        {/* ── Brand Signature ── */}
        <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
          <div className="flex items-center justify-center rounded-xl bg-[#F4EFE6] px-2.5 py-1.5 border border-dorado/40 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.65)] group-hover:border-champagne transition-colors duration-500">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-altum-crop.png"
              alt="ALTUM SCI — Inmobiliaria en Río Negro"
              className="h-7 md:h-8 w-auto object-contain"
            />
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-display text-[#F4EFE6] text-base tracking-[0.14em] uppercase leading-none group-hover:text-champagne transition-colors duration-500">
              ALTUM <span className="text-champagne">SCI</span>
            </span>
            <span className="font-body text-[9.5px] tracking-[0.26em] uppercase text-[#F4EFE6]/50 mt-1">
              Río Negro · Mat. 35 RP
            </span>
          </div>
        </Link>

        {/* ── Desktop Navigation (Understated Editorial Links) ── */}
        <nav
          className="hidden lg:flex items-center gap-8"
          aria-label="Navegación principal"
        >
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`nav-link font-body text-[11px] uppercase tracking-[0.24em] py-1 transition-colors duration-500 ${
                  active
                    ? "active text-champagne font-medium"
                    : "text-[#F4EFE6]/72 hover:text-[#F4EFE6]"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* ── Right: Private Consultation CTA ── */}
        <div className="hidden lg:flex items-center gap-5">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("altum:open-concierge", {
                  detail: { mode: "adquirir" },
                }),
              )
            }
            className="lux-btn lux-btn-outline !h-10 !pl-5 !pr-1.5 !text-[10.5px]"
          >
            <span className="rd-roll">
              <span>Consulta Privada</span>
              <span aria-hidden="true">Consulta Privada</span>
            </span>
            <span
              className="rd-btn__icon !h-7 !w-7 !bg-dorado/20 text-champagne"
              aria-hidden="true"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* ── Mobile Toggle ── */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="lg:hidden flex flex-col justify-center items-center w-10 h-10 rounded-full border border-dorado/25 bg-white/[0.03] text-[#F4EFE6] gap-1.5"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
        >
          <motion.span
            className="block w-4 h-[1px] bg-champagne origin-center"
            animate={open ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.35, ease: LUX_EASE }}
          />
          <motion.span
            className="block w-4 h-[1px] bg-[#F4EFE6]/80 origin-center"
            animate={open ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.35, ease: LUX_EASE }}
          />
        </button>
      </div>

      {/* ── Mobile Luxury Drawer ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: LUX_EASE }}
            className="lg:hidden overflow-hidden bg-[#070A10]/98 backdrop-blur-2xl border-b border-dorado/20"
          >
            <nav
              className="flex flex-col px-6 py-6"
              aria-label="Menú móvil"
            >
              {links.map((l, idx) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.05,
                    ease: LUX_EASE,
                  }}
                  className="border-b border-white/[0.06] last:border-b-0"
                >
                  <Link
                    href={l.href}
                    className={`block font-display text-2xl py-3.5 transition-colors ${
                      pathname === l.href
                        ? "text-champagne italic"
                        : "text-[#F4EFE6]/85 hover:text-champagne"
                    }`}
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}

              <div className="pt-6 pb-2 space-y-3">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 rounded-full border border-dorado/35 bg-white/[0.03] py-3.5 px-5 font-body text-[11px] tracking-[0.2em] uppercase text-[#F4EFE6]"
                >
                  <div className="relative w-5 h-5 rounded-full overflow-hidden ring-1 ring-dorado/70">
                    <Image
                      src="/estela-avatar.jpg"
                      alt="Estela Mari Rojas"
                      fill
                      sizes="20px"
                      className="object-cover"
                    />
                  </div>
                  <span>Hablar con Estela</span>
                </a>
                <Link
                  href="/#sec-tasador"
                  className="btn-shimmer block rounded-full font-body text-[#070A10] text-[11px] tracking-[0.22em] font-semibold uppercase px-5 py-3.5 text-center"
                >
                  Solicitar Tasación Privada
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
