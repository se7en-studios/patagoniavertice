"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import {
  motion,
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
import { tipoLabel } from "@/components/catalogo/ui";
import { LUX_EASE } from "@/lib/animation-config";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";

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

const DEFAULT_TITLE_LINES = [
  { text: "Patrimonio inmobiliario", cls: "text-[#F4EFE6] font-light" },
  { text: "exclusivo en Río Negro.", cls: "rd-serif text-champagne" },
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
  const bgScale = useTransform(smoothScroll, [0, 1], [1.02, 1.16]);
  const bgY = useTransform(smoothScroll, [0, 1], ["0%", "14%"]);
  const contentY = useTransform(smoothScroll, [0, 1], [0, -34]);
  const leftColX = useTransform(smoothScroll, [0, 1], [0, -72]);
  const rightColX = useTransform(smoothScroll, [0, 1], [0, 76]);
  const heroFade = useTransform(smoothScroll, [0, 0.85], [1, 0.35]);
  const searchScale = useTransform(smoothScroll, [0, 1], [1, 0.96]);

  const [operacion, setOperacion] = useState("venta");
  const [tipo, setTipo] = useState("todos");
  const [zona, setZona] = useState("todas");
  const [activeIdx, setActiveIdx] = useState(0);

  const featuredSlides = propiedades.slice(0, 3);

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
        { text: heroConfig!.tituloPrincipal!, cls: "text-[#F4EFE6]" },
        {
          text: heroConfig!.tituloCursiva || "en Río Negro.",
          cls: "rd-serif text-champagne",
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
    if (featuredSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % featuredSlides.length);
    }, 6200);
    return () => clearInterval(timer);
  }, [featuredSlides.length]);

  const currentProp =
    featuredSlides.length > 0
      ? featuredSlides[activeIdx % featuredSlides.length]
      : null;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[98vh] lg:min-h-screen flex flex-col overflow-hidden bg-[#070A10]"
    >
      {/* Fondo arquitectónico de lujo con Ken Burns suave y parallax en GPU */}
      <motion.div
        style={{ scale: bgScale, y: bgY }}
        className="absolute inset-0 overflow-hidden will-change-transform"
      >
        <div
          className="absolute inset-0"
          style={{
            animation: "kenBurnsSlow 28s ease-in-out infinite alternate",
          }}
        >
          <Image
            src="/luxury/bariloche-estate.jpg"
            alt="Residencia contemporánea de alta gama en la Provincia de Río Negro"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-70"
          />
        </div>

        {/* Veladuras editoriales obsidiana + luz champán */}
        <div className="absolute inset-0 bg-[#070A10]/45" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(960px circle at 76% 26%, rgba(223,194,125,0.14), transparent 62%)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070A10]/94 via-[#070A10]/70 to-[#070A10]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070A10] via-[#070A10]/25 to-[#070A10]/55" />
        <PatagoniaTopographyCanvas className="opacity-70" />
        <div className="grain-overlay absolute inset-0 opacity-[0.045]" />
      </motion.div>

      <motion.div
        style={{ y: contentY }}
        className="relative z-10 flex-1 flex flex-col justify-end max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full pt-32 md:pt-40 pb-14 md:pb-16 will-change-transform"
      >
        {/* Encabezado editorial con línea dibujada */}
        <div
          style={{ "--d": "0.1s" } as React.CSSProperties}
          className="hero-rise flex items-center justify-between gap-4 text-[#F4EFE6]/65 mb-7 border-b border-dorado/20 pb-4"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-champagne" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              {eyebrowText}
            </span>
          </div>
          <span className="hidden sm:inline lux-eyebrow text-[10px] text-[#F4EFE6]/55">
            Provincia de Río Negro · Mat. 35 RP 2026
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-10">
          {/* Columna Izquierda: Titular Editorial (desliza a la izquierda al scrollear) */}
          <motion.div
            style={{ x: leftColX, opacity: heroFade }}
            className="lg:col-span-8 will-change-transform"
          >
            <h1
              className="lux-display mb-6 max-w-4xl"
              style={{
                fontSize: "clamp(2.85rem, min(6.4vw, 9.4vh), 5.6rem)",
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
                      { "--d": `${0.24 + i * 0.14}s` } as React.CSSProperties
                    }
                  >
                    {line.text}
                  </span>
                </span>
              ))}
            </h1>

            <p
              style={{ "--d": "0.62s" } as React.CSSProperties}
              className="hero-rise font-body text-[#F4EFE6]/78 text-base sm:text-lg max-w-xl leading-relaxed font-light"
            >
              Curaduría confidencial de residencias, lotes exclusivos y chacras
              en Cipolletti, San Carlos de Bariloche, General Roca y Catriel,
              bajo dirección personal colegiada y auditoría dominial previa.
            </p>
          </motion.div>

          {/* Columna Derecha (Desktop): desliza a la derecha al scrollear + tilt 3D */}
          <motion.div
            style={{ x: rightColX, opacity: heroFade }}
            className="hidden lg:block lg:col-span-4 will-change-transform"
          >
            <KineticCard3D maxTilt={4} className="rounded-3xl">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.55, ease: LUX_EASE }}
              className="relative overflow-hidden rounded-3xl bg-[#090E18]/86 border border-dorado/30 p-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
            >
              {currentProp ? (
                <>
                  {featuredSlides.length > 1 && (
                    <motion.div
                      key={`bar-${activeIdx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 6.2, ease: "linear" }}
                      className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-dorado/40 via-champagne to-dorado/40 origin-left"
                    />
                  )}

                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="lux-eyebrow text-[9.5px] text-champagne">
                      Selección Privada
                    </span>
                    {featuredSlides.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        {featuredSlides.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            aria-label={`Ver propiedad destacada ${idx + 1}`}
                            className={`h-1 rounded-full transition-all duration-500 ${
                              idx === activeIdx % featuredSlides.length
                                ? "w-6 bg-champagne"
                                : "w-1.5 bg-white/25 hover:bg-white/45"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentProp.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.55, ease: LUX_EASE }}
                    >
                      <Link
                        href={`/proyectos/${currentProp.id}`}
                        data-cursor="VER DOSSIER"
                        className="group block"
                      >
                        <div className="relative h-40 w-full rounded-2xl overflow-hidden mb-4 border border-white/10">
                          <Image
                            src={coverImage(currentProp.imagenes)}
                            alt={currentProp.titulo}
                            fill
                            sizes="360px"
                            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#070A10]/85 via-transparent to-transparent" />
                          <span className="absolute bottom-3 left-3 lux-eyebrow text-[9px] text-champagne">
                            {tipoLabel[currentProp.tipo] ?? currentProp.tipo} ·{" "}
                            {currentProp.ciudad}
                          </span>
                        </div>

                        <h2 className="font-display text-xl text-[#F4EFE6] group-hover:text-champagne transition-colors duration-500 line-clamp-1">
                          {currentProp.titulo}
                        </h2>
                        <div className="mt-2.5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-body">
                          <span className="font-display italic text-champagne text-sm">
                            Valor privado
                          </span>
                          <span className="text-[#F4EFE6]/60 group-hover:text-[#F4EFE6] transition-colors inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em]">
                            Dossier <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="relative h-36 w-full rounded-2xl overflow-hidden border border-dorado/20">
                    <Image
                      src="/luxury/private-salon.jpg"
                      alt="Salón Privado ALTUM SCI"
                      fill
                      sizes="360px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090E18] via-[#090E18]/25 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="lux-eyebrow text-[9px] text-champagne">
                        Private Office · Río Negro
                      </span>
                      <span className="font-body text-[9px] uppercase tracking-[0.2em] text-[#F4EFE6]/60">
                        Off-Market
                      </span>
                    </div>
                  </div>

                  <p className="font-display text-[1.45rem] text-[#F4EFE6] leading-snug">
                    Discreción absoluta en cada operación{" "}
                    <em className="rd-serif text-champagne">patrimonial.</em>
                  </p>

                  <p className="font-body text-xs text-[#F4EFE6]/62 leading-relaxed font-light">
                    Valores reservados bajo consulta directa. Auditoría legal
                    previa y representación exclusiva en Río Negro.
                  </p>

                  <a
                    href={WA_HERO}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-between w-full pt-3.5 border-t border-white/[0.08] text-[10px] uppercase tracking-[0.22em] text-champagne hover:text-[#F4EFE6] transition-colors duration-400"
                  >
                    <span>Solicitar acceso privado</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              )}
            </motion.div>
            </KineticCard3D>
          </motion.div>
        </div>

        {/* Buscador Arquitectónico Dark Glass */}
        <motion.div
          style={{ scale: searchScale }}
          className="w-full max-w-5xl will-change-transform"
        >
          <div
            style={{ "--d": "0.78s" } as React.CSSProperties}
            className="hero-rise [--rise:20px] rounded-2xl md:rounded-full border border-dorado/25 bg-[#090E18]/86 backdrop-blur-2xl shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)] p-2.5"
          >
          <div className="grid grid-cols-1 md:grid-cols-12 items-center divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
            <div className="md:col-span-3 px-4 py-2.5">
              <label
                htmlFor="hero-op"
                className="flex items-center gap-1.5 font-body text-[9.5px] uppercase tracking-[0.22em] text-champagne/85 mb-1"
              >
                <Compass className="w-3 h-3 text-dorado" />
                <span>Operación</span>
              </label>
              <select
                id="hero-op"
                value={operacion}
                onChange={(e) => setOperacion(e.target.value)}
                className="w-full bg-transparent font-body text-sm text-[#F4EFE6] focus:outline-none cursor-pointer [&>option]:bg-[#0B101B] [&>option]:text-[#F4EFE6]"
              >
                {OPERACIONES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 px-4 py-2.5">
              <label
                htmlFor="hero-tipo"
                className="flex items-center gap-1.5 font-body text-[9.5px] uppercase tracking-[0.22em] text-champagne/85 mb-1"
              >
                <Building2 className="w-3 h-3 text-dorado" />
                <span>Tipología</span>
              </label>
              <select
                id="hero-tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full bg-transparent font-body text-sm text-[#F4EFE6] focus:outline-none cursor-pointer [&>option]:bg-[#0B101B] [&>option]:text-[#F4EFE6]"
              >
                {TIPOS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 px-4 py-2.5">
              <label
                htmlFor="hero-zona"
                className="flex items-center gap-1.5 font-body text-[9.5px] uppercase tracking-[0.22em] text-champagne/85 mb-1"
              >
                <MapPin className="w-3 h-3 text-dorado" />
                <span>Río Negro</span>
              </label>
              <select
                id="hero-zona"
                value={zona}
                onChange={(e) => setZona(e.target.value)}
                className="w-full bg-transparent font-body text-sm text-[#F4EFE6] focus:outline-none cursor-pointer [&>option]:bg-[#0B101B] [&>option]:text-[#F4EFE6]"
              >
                {ZONAS_RIO_NEGRO.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 pt-2.5 md:pt-0 md:pl-2.5">
              <MagneticPull className="w-full" strength={0.18}>
                <button
                  type="button"
                  onClick={handleSearch}
                  className="lux-btn w-full justify-between !h-11 !pl-5 !pr-1.5"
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
        </motion.div>

        {/* Barra Inferior + Indicador de Scroll */}
        <div
          style={{ "--d": "0.94s" } as React.CSSProperties}
          className="hero-rise mt-7 flex flex-wrap items-center justify-between gap-y-3 font-body text-xs text-[#F4EFE6]/70 pt-5 border-t border-white/[0.1] max-w-5xl"
        >
          <span className="inline-flex items-center gap-2.5 text-[#F4EFE6]/85">
            <ShieldCheck className="w-4 h-4 text-champagne" />
            <span>
              Estela Mari Rojas · Martillera Pública Colegiada · Mat. 35 RP 2026
            </span>
          </span>

          <div className="flex items-center gap-4">
            <a
              href="#sec-propuesta"
              className="hidden md:inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.24em] text-[#F4EFE6]/55 hover:text-champagne transition-colors"
            >
              <span>Descubrir</span>
              <span className="relative h-5 w-px bg-white/20 overflow-hidden">
                <motion.span
                  animate={{ y: ["-100%", "100%"] }}
                  transition={{
                    duration: 1.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-x-0 h-3 bg-champagne"
                />
              </span>
            </a>

            <MagneticPull strength={0.18}>
              <a
                href={WA_HERO}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-[#F4EFE6] hover:text-champagne bg-[#090E18]/75 hover:bg-[#090E18] px-4 py-2 rounded-full border border-dorado/30 hover:border-champagne transition-all duration-500 backdrop-blur-md"
              >
                <span className="relative w-5 h-5 rounded-full overflow-hidden ring-1 ring-dorado/80 shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="20px"
                    className="object-cover"
                  />
                </span>
                <span className="text-[10.5px] uppercase tracking-[0.18em]">
                  {ctaSecundarioText}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-champagne" />
              </a>
            </MagneticPull>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
