"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import {
  m,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Building2,
  Compass,
  ShieldCheck,
} from "lucide-react";
import type { HeroLandingConfig } from "@/lib/site-config-types";
import type { PropiedadDestacada } from "@/components/marketing/PropiedadesDestacadasHome";
import { coverImage } from "@/lib/property-images";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { tipoLabel } from "@/components/catalogo/ui";
import { LUX_EASE } from "@/lib/animation-config";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";
import { EditorialSelect } from "@/components/ui/EditorialSelect";

const WA_HERO =
  "https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20quisiera%20coordinar%20una%20consulta%20privada%20sobre%20propiedades%20en%20la%20Provincia%20de%20R%C3%ADo%20Negro.";

const OPERACIONES = [
  { value: "venta", label: "Adquirir Propiedad" },
  { value: "inversion", label: "Desarrollo & Patrimonio" },
  { value: "alquiler", label: "Locación Seleccionada" },
];

const TIPOS = [
  { value: "todos", label: "Toda la cartera" },
  { value: "venta", label: "Casas & Residencias" },
  { value: "lote", label: "Lotes & Desarrollos" },
  { value: "chacra", label: "Chacras & Campos" },
  { value: "alquiler", label: "Locaciones" },
];

const ZONAS_RIO_NEGRO = [
  { value: "todas", label: "Toda la Provincia de Río Negro" },
  { value: "Cipolletti", label: "Cipolletti · Alto Valle" },
  { value: "San Carlos de Bariloche", label: "San Carlos de Bariloche" },
  { value: "General Roca", label: "General Roca" },
  { value: "Catriel", label: "Catriel" },
  { value: "Viedma", label: "Viedma & Costa Atlántica" },
];

const CURATED_GALLERY = [
  {
    id: "bariloche-curated",
    eyebrow: "Cordillera · San Carlos de Bariloche",
    title: "Arquitectura andina frente al paisaje",
    image: "/luxury/bariloche-estate.jpg",
    tag: "Off-Market",
    href: "/inmobiliaria-bariloche",
  },
  {
    id: "cipolletti-curated",
    eyebrow: "Alto Valle · Cipolletti",
    title: "Residencias contemporáneas en barrios privados",
    image: "/luxury/cipolletti-villa.jpg",
    tag: "Valor privado",
    href: "/inmobiliaria-cipolletti",
  },
  {
    id: "roca-curated",
    eyebrow: "Alto Valle · General Roca",
    title: "Chacras de autor y alamedas consolidadas",
    image: "/luxury/roca-chacra.jpg",
    tag: "Curaduría",
    href: "/inmobiliaria-general-roca",
  },
];

const DEFAULT_TITLE_LINES = [
  { text: "Patrimonio inmobiliario", cls: "text-[#161513] font-light" },
  { text: "exclusivo en Río Negro.", cls: "rd-serif text-[#9A783C]" },
];

export default function Hero({
  heroConfig,
  propiedades = [],
}: {
  heroConfig?: HeroLandingConfig;
  propiedades?: PropiedadDestacada[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const router = useRouter();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.4,
  });
  const contentY = useTransform(smoothScroll, [0, 1], [0, -28]);
  const leftColX = useTransform(smoothScroll, [0, 1], [0, -48]);
  const rightColX = useTransform(smoothScroll, [0, 1], [0, 52]);
  const heroFade = useTransform(smoothScroll, [0, 0.9], [1, 0.42]);
  const searchScale = useTransform(smoothScroll, [0, 1], [1, 0.97]);

  const [operacion, setOperacion] = useState("venta");
  const [tipo, setTipo] = useState("todos");
  const [zona, setZona] = useState("todas");
  const [activeIdx, setActiveIdx] = useState(0);

  const featuredSlides = propiedades.slice(0, 3);
  const curatedGallery =
    heroConfig?.slides && heroConfig.slides.length > 0
      ? heroConfig.slides.map((s) => ({
          id: s.id,
          eyebrow: s.region || "Provincia de Río Negro",
          title: s.title,
          image: s.image,
          tag: s.subtitle || "Valor privado",
          href: s.href || "/proyectos",
        }))
      : CURATED_GALLERY;
  const slideCount =
    featuredSlides.length > 0 ? featuredSlides.length : curatedGallery.length;

  const eyebrowText =
    heroConfig?.eyebrow &&
    !heroConfig.eyebrow.toLowerCase().includes("neuqu") &&
    !heroConfig.eyebrow.toLowerCase().includes("menuco")
      ? heroConfig.eyebrow
      : "ALTUM SCI · Private Real Estate Office";

  const hasCustomTitle =
    heroConfig?.tituloPrincipal &&
    !heroConfig.tituloPrincipal.toLowerCase().includes("neuqu") &&
    !heroConfig.tituloPrincipal.toLowerCase().includes("menuco");

  const lines = hasCustomTitle
    ? [
        { text: heroConfig!.tituloPrincipal!, cls: "text-[#161513]" },
        {
          text: heroConfig!.tituloCursiva || "en Río Negro.",
          cls: "rd-serif text-[#9A783C]",
        },
      ]
    : DEFAULT_TITLE_LINES;

  const ctaSecundarioText =
    heroConfig?.ctaSecundario || "Entrevista directa con Estela";

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (tipo !== "todos") params.set("tipo", tipo);
    if (zona !== "todas") params.set("ciudad", zona);
    if (operacion !== "venta") params.set("operacion", operacion);
    router.push(`/proyectos${params.toString() ? `?${params}` : ""}`);
  };

  useEffect(() => {
    if (slideCount <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slideCount);
    }, 6200);
    return () => clearInterval(timer);
  }, [slideCount]);

  const currentProp =
    featuredSlides.length > 0
      ? featuredSlides[activeIdx % featuredSlides.length]
      : null;

  const currentCurated =
    curatedGallery[activeIdx % curatedGallery.length];

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[96vh] lg:min-h-screen flex flex-col overflow-hidden bg-[#F7F4EE] text-[#161513]"
    >
      {/* Fondo arquitectónico claro: luz cálida patagónica + topografía en bronce */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="altum-aura-breathe absolute inset-0"
          style={{
            background:
              "radial-gradient(1040px circle at 82% 18%, rgba(201,168,92,0.13), transparent 58%), radial-gradient(760px circle at 12% 88%, rgba(154,120,60,0.07), transparent 55%)",
          }}
        />
        <PatagoniaTopographyCanvas variant="light" className="opacity-75" />
        <div className="grain-overlay absolute inset-0 opacity-[0.025]" />
      </div>

      <m.div
        style={{ y: contentY }}
        className="relative z-10 flex-1 flex flex-col justify-between max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full pt-28 md:pt-32 pb-12 md:pb-14 will-change-transform"
      >
        {/* Encabezado editorial con línea arquitectónica */}
        <div
          style={{ "--d": "0.1s" } as React.CSSProperties}
          className="hero-rise flex items-center justify-between gap-4 text-[#4E4A43] mb-8 lg:mb-10 border-b border-[#161513]/[0.1] pb-4"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              {eyebrowText}
            </span>
          </div>
          <span className="hidden sm:inline lux-eyebrow text-[10px] text-[#5E584F]">
            Provincia de Río Negro · Mat. 35 RP 2026
          </span>
        </div>

        {/* Composición Asimétrica Editorial (Titular + Galería Arquitectónica Viva) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center my-auto pb-9 lg:pb-10">
          {/* Columna Izquierda: Titular Alta Costura & Acciones */}
          <m.div
            style={{ x: leftColX, opacity: heroFade }}
            className="lg:col-span-7 will-change-transform"
          >
            <h1
              className="lux-display mb-6 max-w-3xl"
              style={{
                fontSize: "clamp(2.85rem, min(5.8vw, 8.6vh), 5.35rem)",
              }}
              aria-label={lines.map((l) => l.text).join(" ")}
            >
              {lines.map((line, i) => (
                <span
                  key={line.text}
                  className="block overflow-hidden pb-[0.08em]"
                  aria-hidden="true"
                >
                  <span
                    className={`hero-line block ${line.cls}`}
                    style={
                      { "--d": `${0.22 + i * 0.14}s` } as React.CSSProperties
                    }
                  >
                    {line.text}
                  </span>
                </span>
              ))}
            </h1>

            <p
              style={{ "--d": "0.56s" } as React.CSSProperties}
              className="hero-rise font-body text-[#4E4A43] text-base sm:text-[1.06rem] max-w-xl leading-relaxed font-normal"
            >
              Curaduría confidencial de residencias, lotes exclusivos y chacras
              en Cipolletti, San Carlos de Bariloche, General Roca y Catriel,
              bajo dirección personal colegiada y auditoría dominial previa.
            </p>

            {/* Acciones Primarias Editoriales */}
            <div
              style={{ "--d": "0.7s" } as React.CSSProperties}
              className="hero-rise mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticPull strength={0.18}>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("altum:open-concierge", {
                        detail: { mode: "adquirir" },
                      }),
                    )
                  }
                  className="lux-btn lux-btn-ink !h-12 !pl-6 !pr-2"
                >
                  <span className="rd-roll">
                    <span>Cartera Privada</span>
                    <span aria-hidden="true">Cartera Privada</span>
                  </span>
                  <span className="rd-btn__icon !w-8 !h-8" aria-hidden="true">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              </MagneticPull>

              <MagneticPull strength={0.16}>
                <a
                  href={WA_HERO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[#161513] hover:text-[#9A783C] bg-[#FCFBF8] hover:bg-[#FCFBF8] px-4 h-12 rounded-full border border-[#161513]/[0.14] hover:border-[#9A783C]/55 shadow-[0_10px_28px_-16px_rgba(22,21,19,0.18)] transition-all duration-500"
                >
                  <span className="relative w-6 h-6 rounded-full overflow-hidden ring-1 ring-[#9A783C]/60 shrink-0">
                    <Image
                      src="/estela-avatar.jpg"
                      alt="Estela Mari Rojas"
                      fill
                      sizes="24px"
                      className="object-cover"
                    />
                  </span>
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.18em]">
                    {ctaSecundarioText}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#9A783C]" />
                </a>
              </MagneticPull>
            </div>
          </m.div>

          {/* Columna Derecha: Monolito Fotográfico Luminoso + Tarjeta Flotante de Marfil */}
          <m.div
            style={{ x: rightColX, opacity: heroFade }}
            className="lg:col-span-5 will-change-transform"
          >
            <div className="relative">
              {/* Marco arquitectónico desplazado estilo galería */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -inset-2.5 rounded-[1.85rem] border border-[#9A783C]/25 pointer-events-none"
              />

              <KineticCard3D maxTilt={3.5} className="rounded-3xl">
                <m.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.95, delay: 0.45, ease: LUX_EASE }}
                  className="relative overflow-hidden rounded-3xl bg-[#EFEAE0] border border-[#161513]/[0.1] shadow-[0_32px_80px_-28px_rgba(22,21,19,0.22)]"
                >
                  {/* Barra de progreso editorial en el borde superior */}
                  {slideCount > 1 && (
                    <m.div
                      key={`bar-${activeIdx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 6.2, ease: "linear" }}
                      className="absolute top-0 left-0 right-0 z-20 h-[2px] bg-gradient-to-r from-[#9A783C]/40 via-[#DFC27D] to-[#9A783C] origin-left"
                    />
                  )}

                  {/* Fotografía luminosa con revelado arquitectónico clip-path y Ken Burns suave */}
                  <div
                    data-cursor={currentProp ? "VER DOSSIER" : "EXPLORAR PLAZA"}
                    className="relative aspect-[4/3.6] sm:aspect-[16/11] lg:aspect-[4/4.2] w-full overflow-hidden bg-[#EAE3D6]"
                  >
                    <AnimatePresence mode="wait">
                      <m.div
                        key={currentProp ? currentProp.id : currentCurated.id}
                        initial={{
                          opacity: 0.2,
                          clipPath: "inset(0% 0% 100% 0%)",
                          scale: 1.07,
                        }}
                        animate={{
                          opacity: 1,
                          clipPath: "inset(0% 0% 0% 0%)",
                          scale: 1,
                        }}
                        exit={{
                          opacity: 0,
                          clipPath: "inset(100% 0% 0% 0%)",
                          scale: 1.02,
                        }}
                        transition={{
                          clipPath: { duration: 0.9, ease: LUX_EASE },
                          opacity: { duration: 0.65, ease: LUX_EASE },
                          scale: { duration: 6.2, ease: "linear" },
                        }}
                        className="absolute inset-0"
                      >
                        <Image
                          src={
                            currentProp
                              ? coverImage(currentProp.imagenes)
                              : currentCurated.image
                          }
                          alt={
                            currentProp
                              ? currentProp.titulo
                              : currentCurated.title
                          }
                          fill
                          priority
                          placeholder="blur"
                          blurDataURL={LUXURY_BLUR_DATA_URL}
                          sizes="(max-width: 1024px) 100vw, 520px"
                          className="object-cover"
                        />
                      </m.div>
                    </AnimatePresence>

                    {/* Sutil veladura inferior para asentar la ficha flotante */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/40 via-transparent to-[#161513]/10 pointer-events-none" />

                    {/* Indicadores superiores en cápsula de marfil esmerilado */}
                    <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] font-body text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#161513] shadow-sm">
                        <span className="font-mono text-[#9A783C]">
                          0{(activeIdx % slideCount) + 1}/0{slideCount}
                        </span>
                        <span className="h-2.5 w-px bg-[#161513]/15" />
                        <span>
                          {currentProp
                            ? "Selección Privada"
                            : "Private Office · Río Negro"}
                        </span>
                      </span>

                      {slideCount > 1 && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] shadow-sm">
                          {Array.from({ length: slideCount }).map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveIdx(idx)}
                              aria-label={`Ver destacada ${idx + 1}`}
                              className={`h-1 rounded-full transition-all duration-500 ${
                                idx === activeIdx % slideCount
                                  ? "w-5 bg-[#9A783C]"
                                  : "w-1.5 bg-[#161513]/25 hover:bg-[#161513]/50"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Ficha flotante de Marfil Cálido dentro del marco */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10">
                      <AnimatePresence mode="wait">
                        <m.div
                          key={currentProp ? currentProp.id : currentCurated.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.45, ease: LUX_EASE }}
                          className="rounded-2xl bg-[#FCFBF8]/95 backdrop-blur-xl border border-[#161513]/[0.1] p-4 shadow-[0_18px_40px_-18px_rgba(22,21,19,0.28)]"
                        >
                          <Link
                            href={
                              currentProp
                                ? `/proyectos/${currentProp.id}`
                                : currentCurated.href
                            }
                            className="group block"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="font-body text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#9A783C] truncate">
                                {currentProp
                                  ? `${tipoLabel[currentProp.tipo] ?? currentProp.tipo} · ${currentProp.ciudad}`
                                  : currentCurated.eyebrow}
                              </span>
                              <span className="font-display italic text-sm text-[#9A783C] shrink-0">
                                {currentProp
                                  ? "Valor privado"
                                  : currentCurated.tag}
                              </span>
                            </div>

                            <div className="flex items-end justify-between gap-3">
                              <h2 className="font-display text-xl sm:text-[1.35rem] text-[#161513] group-hover:text-[#9A783C] transition-colors duration-400 leading-snug line-clamp-1">
                                {currentProp
                                  ? currentProp.titulo
                                  : currentCurated.title}
                              </h2>
                              <span className="w-7 h-7 rounded-full bg-[#161513] text-[#F7F4EE] group-hover:bg-[#9A783C] transition-colors duration-400 flex items-center justify-center shrink-0">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </Link>
                        </m.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </m.div>
              </KineticCard3D>
            </div>
          </m.div>
        </div>

        {/* Buscador Arquitectónico en Marfil Cálido */}
        <m.div
          style={{ scale: searchScale }}
          className="relative z-30 w-full will-change-transform"
        >
          <div
            style={{ "--d": "0.8s" } as React.CSSProperties}
            className="hero-rise [--rise:18px] rounded-2xl md:rounded-full border border-[#161513]/[0.11] bg-[#FCFBF8]/95 backdrop-blur-xl shadow-[0_24px_60px_-28px_rgba(22,21,19,0.16)] p-2.5"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-center divide-y md:divide-y-0 md:divide-x divide-[#161513]/[0.08]">
              <div className="md:col-span-3 px-4 py-2">
                <EditorialSelect
                  id="hero-op"
                  label="Operación"
                  value={operacion}
                  options={OPERACIONES}
                  onChange={setOperacion}
                  icon={<Compass className="w-3 h-3 text-[#9A783C]" />}
                />
              </div>

              <div className="md:col-span-4 px-4 py-2">
                <EditorialSelect
                  id="hero-tipo"
                  label="Tipología"
                  value={tipo}
                  options={TIPOS}
                  onChange={setTipo}
                  icon={<Building2 className="w-3 h-3 text-[#9A783C]" />}
                />
              </div>

              <div className="md:col-span-3 px-4 py-2">
                <EditorialSelect
                  id="hero-zona"
                  label="Río Negro"
                  value={zona}
                  options={ZONAS_RIO_NEGRO}
                  onChange={setZona}
                  icon={<MapPin className="w-3 h-3 text-[#9A783C]" />}
                />
              </div>

              <div className="md:col-span-2 pt-2.5 md:pt-0 md:pl-2.5">
                <MagneticPull className="w-full" strength={0.18}>
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="lux-btn lux-btn-ink w-full justify-between !h-11 !pl-5 !pr-1.5"
                  >
                    <span className="rd-roll">
                      <span>Explorar</span>
                      <span aria-hidden="true">Explorar</span>
                    </span>
                    <span className="rd-btn__icon !w-7 !h-7">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </MagneticPull>
              </div>
            </div>
          </div>

          {/* Accesos rápidos por perfil de visitante */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#5E584F] mr-1">
              Accesos directos:
            </span>
            <Link
              href="/tasaciones"
              className="altum-pill-sheen inline-flex items-center gap-1.5 rounded-full border border-[#161513]/[0.11] bg-[#FCFBF8]/80 px-3.5 py-1.5 font-body text-[10.5px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
            >
              <span>Tasación Oficial 48 hs</span>
              <ArrowUpRight className="h-3 w-3 text-[#9A783C]" />
            </Link>
            <Link
              href="/servicios"
              className="altum-pill-sheen inline-flex items-center gap-1.5 rounded-full border border-[#161513]/[0.11] bg-[#FCFBF8]/80 px-3.5 py-1.5 font-body text-[10.5px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
            >
              <span>Calculadora de Escrituración RN</span>
              <ArrowUpRight className="h-3 w-3 text-[#9A783C]" />
            </Link>
            <Link
              href="/guias"
              className="altum-pill-sheen inline-flex items-center gap-1.5 rounded-full border border-[#161513]/[0.11] bg-[#FCFBF8]/80 px-3.5 py-1.5 font-body text-[10.5px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
            >
              <span>Guías de Inversión</span>
              <ArrowUpRight className="h-3 w-3 text-[#9A783C]" />
            </Link>
          </div>
        </m.div>

        {/* Barra Inferior de Credencial Colegiada + Indicador de Scroll */}
        <div
          style={{ "--d": "0.94s" } as React.CSSProperties}
          className="hero-rise mt-5 flex flex-wrap items-center justify-between gap-y-3 font-body text-xs text-[#4E4A43] pt-4 border-t border-[#161513]/[0.09]"
        >
          <span className="inline-flex items-center gap-2.5 text-[#161513]/80">
            <ShieldCheck className="w-4 h-4 text-[#9A783C]" />
            <span>
              Estela Mari Rojas · Martillera Pública Colegiada · Mat. 35 RP 2026
            </span>
          </span>

          <a
            href="#sec-propuesta"
            className="hidden md:inline-flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#5E584F] hover:text-[#9A783C] transition-colors"
          >
            <span>Descubrir</span>
            <span className="relative h-5 w-px bg-[#161513]/15 overflow-hidden">
              <m.span
                animate={{ y: ["-100%", "100%"] }}
                transition={{
                  duration: 1.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-x-0 h-3 bg-[#9A783C]"
              />
            </span>
          </a>
        </div>
      </m.div>
    </section>
  );
}
