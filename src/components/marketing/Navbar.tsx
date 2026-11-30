"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, Bookmark, Search } from "lucide-react";
import { WHATSAPP_URL } from "@/lib/constants";
import { LUX_EASE } from "@/lib/animation-config";
import { useFavorites } from "@/lib/favorites";
import { useSiteConfig } from "@/components/marketing/SiteConfigContext";
import { publicLogoSrc } from "@/lib/logo";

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
  const { ids: favIds } = useFavorites();
  const siteConfig = useSiteConfig();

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

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-700"
      style={
        scrolled
          ? {
              background: "rgba(247, 244, 238, 0.92)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderBottom: "1px solid rgba(22, 21, 19, 0.09)",
              boxShadow: "0 12px 32px -18px rgba(22, 21, 19, 0.14)",
            }
          : {
              background:
                "linear-gradient(to bottom, rgba(247, 244, 238, 0.88) 0%, rgba(247, 244, 238, 0) 100%)",
              borderBottom: "1px solid rgba(22, 21, 19, 0.05)",
            }
      }
    >
      {siteConfig.hero.mostrarAnuncioTop && siteConfig.hero.anuncioTop && (
        <div className="bg-[#161513] text-[#F7F4EE] text-center py-1.5 px-4 font-body text-[10px] uppercase tracking-[0.24em]">
          <span className="text-[#DFC27D] mr-2">✦</span>
          {siteConfig.hero.anuncioTop}
        </div>
      )}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between h-20 md:h-[86px]">
        {/* ── Brand Signature ── */}
        <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
          <div
            className={`flex items-center justify-center rounded-xl px-2.5 py-1.5 transition-colors duration-500 ${"bg-[#FCFBF8] border border-[#161513]/[0.1] shadow-[0_8px_20px_-12px_rgba(22,21,19,0.16)] group-hover:border-[#9A783C]/50"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={publicLogoSrc(siteConfig.perfil.logoUrl)}
              alt="ALTUM SCI — Inmobiliaria en Río Negro"
              width={180}
              height={211}
              decoding="async"
              className="h-7 md:h-8 w-auto object-contain"
            />
          </div>
          <div className="hidden sm:flex flex-col">
            <span
              className={`font-display text-base tracking-[0.14em] uppercase leading-none transition-colors duration-500 ${"text-[#161513] group-hover:text-[#9A783C]"}`}
            >
              ALTUM <span className={"text-[#9A783C]"}>SCI</span>
            </span>
            <span
              className={`font-body text-[9.5px] tracking-[0.26em] uppercase mt-1 ${"text-[#5E584F]"}`}
            >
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
                    ? "active text-[#9A783C] font-medium"
                    : "text-[#4E4A43] hover:text-[#161513]"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* ── Right: Private Office Actions & Consultation CTA ── */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("altum:open-command"))}
            aria-label="Abrir buscador rápido (Ctrl+K)"
            title="Buscador rápido (⌘K)"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#161513]/[0.12] bg-[#FCFBF8]/85 px-3.5 text-[#4E4A43] transition-colors hover:border-[#9A783C]/55 hover:text-[#161513]"
          >
            <Search className="h-3.5 w-3.5 text-[#9A783C]" aria-hidden="true" />
            <kbd
              aria-hidden="true"
              className="font-mono text-[10px] tracking-[0.12em] text-[#5E584F]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("altum:open-carpeta"))}
            aria-label={`Abrir Mi Carpeta Privada (${favIds.length} guardadas)`}
            title="Mi Carpeta Privada"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#161513]/[0.12] bg-[#FCFBF8]/85 text-[#4E4A43] transition-colors hover:border-[#9A783C]/55 hover:text-[#161513]"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#9A783C]" />
            {favIds.length > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9A783C] px-1 font-mono text-[9px] font-semibold text-[#FCFBF8]">
                {favIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("altum:open-concierge", {
                  detail: { mode: "adquirir" },
                }),
              )
            }
            className="lux-btn lux-btn-outline-light !h-10 !pl-5 !pr-1.5 !text-[10.5px]"
          >
            <span className="rd-roll">
              <span>Consulta Privada</span>
              <span aria-hidden="true">Consulta Privada</span>
            </span>
            <span className="rd-btn__icon !h-7 !w-7" aria-hidden="true">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* ── Mobile Toggle ── */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className={`lg:hidden flex flex-col justify-center items-center w-10 h-10 rounded-full border gap-1.5 ${"border-[#161513]/[0.15] bg-[#FCFBF8]/90 text-[#161513]"}`}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
        >
          <m.span
            className={`block w-4 h-[1px] origin-center ${"bg-[#9A783C]"}`}
            animate={open ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.35, ease: LUX_EASE }}
          />
          <m.span
            className={`block w-4 h-[1px] origin-center ${"bg-[#161513]"}`}
            animate={open ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.35, ease: LUX_EASE }}
          />
        </button>
      </div>

      {/* ── Mobile Luxury Drawer ── */}
      <AnimatePresence>
        {open && (
          <m.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: LUX_EASE }}
            className={`lg:hidden overflow-hidden backdrop-blur-2xl border-b ${"bg-[#F7F4EE]/[0.98] border-[#161513]/[0.1]"}`}
          >
            <nav className="flex flex-col px-6 py-6" aria-label="Menú móvil">
              {links.map((l, idx) => (
                <m.div
                  key={l.href}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.05,
                    ease: LUX_EASE,
                  }}
                  className={`border-b last:border-b-0 ${"border-[#161513]/[0.08]"}`}
                >
                  <Link
                    href={l.href}
                    className={`block font-display text-2xl py-3.5 transition-colors ${
                      pathname === l.href
                        ? "text-[#9A783C] italic"
                        : "text-[#161513] hover:text-[#9A783C]"
                    }`}
                  >
                    {l.label}
                  </Link>
                </m.div>
              ))}

              <div className="pt-6 pb-2 space-y-3">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center gap-3 rounded-full border py-3.5 px-5 font-body text-[11px] tracking-[0.2em] uppercase ${"border-[#161513]/[0.15] bg-[#FCFBF8] text-[#161513]"}`}
                >
                  <div className="relative w-5 h-5 rounded-full overflow-hidden ring-1 ring-[#9A783C]/70">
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
                  className={`block rounded-full font-body text-[11px] tracking-[0.22em] font-semibold uppercase px-5 py-3.5 text-center ${"btn-shimmer-ink text-[#F7F4EE]"}`}
                >
                  Solicitar Tasación Privada
                </Link>
              </div>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
