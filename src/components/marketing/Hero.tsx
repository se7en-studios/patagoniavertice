"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import {
  m,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Building2,
  Compass,
  ShieldCheck,
  Stamp,
  FileSearch,
  Search,
  ChevronDown,
} from "lucide-react";
import type { HeroLandingConfig } from "@/lib/site-config-types";
import type { PropiedadDestacada } from "@/components/marketing/PropiedadesDestacadasHome";
import { coverImage } from "@/lib/property-images";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { tipoLabel } from "@/components/catalogo/ui";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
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

/* ─── Copy por defecto (el CMS lo reemplaza si trae textos propios) ─── */
const DEFAULT_EYEBROW = "ALTUM SCI · Río Negro";
const DEFAULT_TITLE = "Comprar, vender y tasar";
// Espacio duro: el corte cae después de "Negro," y nunca deja "sin" huérfano.
const DEFAULT_TITLE_ITALIC = "en Río Negro, sin\u00A0intermediarios.";
const DEFAULT_SUBTITLE =
  "Residencias, lotes y chacras con auditoría legal previa, trato confidencial y la dirección personal de Estela Mari Rojas, martillera colegiada.";
const DEFAULT_WA_LABEL = "Hablar con Estela por WhatsApp";

/**
 * Textos de versiones anteriores del sitio que quedaron guardados como valores
 * por defecto del CMS. Se tratan como "no cargados" para que el titular nuevo
 * de propuesta de valor se muestre sin tener que editar la configuración.
 */
const LEGACY_COPY = new Set(
  [
    "Patrimonio inmobiliario exclusivo",
    "Patrimonio inmobiliario",
    "ALTUM SCI · Real Estate & Consultoría Patrimonial",
    "ALTUM SCI · Private Real Estate Office",
    "Curaduría confidencial de residencias, lotes seleccionados y chacras en Cipolletti, San Carlos de Bariloche, General Roca y Catriel, bajo dirección personal colegiada.",
    "Entrevista directa con Estela",
  ].map((s) => s.trim().toLowerCase()),
);

function cmsText(value: string | undefined | null): string | null {
  if (!value) return null;
  const v = value.trim();
  const lower = v.toLowerCase();
  if (!v) return null;
  if (lower.includes("neuqu") || lower.includes("menuco")) return null;
  if (LEGACY_COPY.has(lower)) return null;
  return v;
}

const PRUEBAS = [
  {
    icon: ShieldCheck,
    title: "Mat. 35 RP 2026",
    detail: "Martillera y corredora pública colegiada",
    mobile: "Martillera colegiada · Mat. 35 RP 2026",
    href: undefined as string | undefined,
  },
  {
    icon: Stamp,
    title: "Tasación oficial en 48 hs",
    detail: "Informe firmado con valores de mercado",
    mobile: "Tasación oficial firmada en 48 hs",
    href: "/tasaciones",
  },
  {
    icon: FileSearch,
    title: "Auditoría dominial previa",
    detail: "Títulos y deudas revisados antes de visitar",
    mobile: "Auditoría dominial antes de cada visita",
    href: undefined as string | undefined,
  },
];

const GIANT_WORDS = ["Comprar", "Vender", "Tasar", "Río Negro"];

function openConcierge(mode: "adquirir" | "vender" | "tasacion") {
  track("cta_click", { location: "hero", mode });
  window.dispatchEvent(
    new CustomEvent("altum:open-concierge", { detail: { mode } }),
  );
}

/** true en viewport ≥ lg; false durante SSR y el primer render (hydration-safe). */
function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

/** Combina la entrada (desde la derecha) y la salida del encuadre fotográfico. */
function useFrameMotion(
  exit: MotionValue<number>,
  enter: MotionValue<number>,
  isDesktop: boolean,
) {
  const shiftRef = useRef(28);
  useEffect(() => {
    shiftRef.current = isDesktop ? 76 : 28;
  }, [isDesktop]);

  const x = useTransform([exit, enter], ([p, e]: number[]) => {
    const entering = (1 - e) * 40;
    return entering + p * shiftRef.current;
  });
  const clipPath = useTransform([exit, enter], ([p, e]: number[]) => {
    const left = (1 - e) * 18 + p * 14;
    const vertical = p * 7;
    return `inset(${vertical.toFixed(2)}% 0% ${vertical.toFixed(2)}% ${left.toFixed(2)}% round 1.5rem)`;
  });
  const imageScale = useTransform([exit, enter], ([p, e]: number[]) => {
    return 1 + (1 - e) * 0.1 + p * 0.12;
  });
  return { x, clipPath, imageScale };
}

/** Estilos estáticos con reduced motion: limpian cualquier valor inline previo. */
const STATIC_TEXT = { x: 0, opacity: 1 };
const STATIC_X = { x: 0 };
const STATIC_CLIP = { clipPath: "inset(0% 0% 0% 0% round 1.5rem)" };
const STATIC_SCALE = { scale: 1 };

/** Ancho real de la banda fotográfica: 100vw menos el gutter (20px/32px por lado)
    en mobile/tablet; columna de ~460px en desktop. */
const HERO_IMAGE_SIZES =
  "(min-width: 1024px) 460px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)";

export default function Hero({
  heroConfig,
  propiedades = [],
}: {
  heroConfig?: HeroLandingConfig;
  propiedades?: PropiedadDestacada[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const reduced = useSafeReducedMotion();
  const isDesktop = useIsDesktop();
  // Framer no limpia un transform inline al pasar de motion value a valor fijo:
  // remontar los nodos animados garantiza el layout estático con reduced motion.
  const motionKey = reduced ? "static" : "motion";

  /* ─── Coreografía ligada al scroll ───
     · Salida: el texto se desliza a la IZQUIERDA y la fotografía a la DERECHA
       mientras su encuadre se cierra (clip-path) y la imagen escala.
     · Entrada (mobile): la banda fotográfica llega desde la derecha y se abre.
     · Titular gigante de fondo: se desplaza lateralmente con el scroll. */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const exit = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.4,
  });
  const { scrollYProgress: frameProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "start 0.6"],
  });
  const enter = useSpring(frameProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.4,
  });

  /* LCP: el HTML inicial y el primer render pintan la fotografía SIN clip-path,
     desplazamiento ni escala. La coreografía de scroll se "arma" recién después
     de hidratar, saltando el resorte al valor medido para que no haya un
     revelado artificial al cargar (la foto ya está pintada y estable). */
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        enter.jump(frameProgress.get());
        setArmed(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [enter, frameProgress]);
  const staticFrame = reduced || !armed;

  // En mobile el contenido se lee de a bloques: la salida lateral arranca recién
  // cuando el bloque ya está dejando la pantalla (p > 0.45).
  const desktopRef = useRef(false);
  useEffect(() => {
    desktopRef.current = isDesktop;
  }, [isDesktop]);
  const exitLate = useTransform(exit, (p) =>
    desktopRef.current ? p : Math.max(0, (p - 0.45) / 0.55),
  );
  const textX = useTransform(exitLate, (p) =>
    desktopRef.current ? -p * 72 : -p * 32,
  );
  const textOpacity = useTransform(exitLate, [0.2, 1], [1, 0.55]);
  const frame = useFrameMotion(exitLate, enter, isDesktop);
  const giantX = useTransform(exit, [0, 1], ["2%", "-30%"]);
  const giantXReverse = useTransform(exit, [0, 1], ["-34%", "-6%"]);

  const [operacion, setOperacion] = useState("venta");
  const [tipo, setTipo] = useState("todos");
  const [zona, setZona] = useState("todas");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  // La ficha del primer slide se pinta ya visible; sólo anima a partir del 2.º.
  const [rotated, setRotated] = useState(false);
  const goTo = (idx: number) => {
    setRotated(true);
    setActiveIdx(idx);
  };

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

  const slides =
    featuredSlides.length > 0
      ? featuredSlides.map((p) => ({
          id: p.id,
          eyebrow: `${tipoLabel[p.tipo] ?? p.tipo} · ${p.ciudad}`,
          title: p.titulo,
          image: coverImage(p.imagenes),
          tag: "Valor privado",
          href: `/proyectos/${p.id}`,
          isProperty: true,
        }))
      : curatedGallery.map((c) => ({ ...c, isProperty: false }));
  const slideCount = slides.length;
  const current = slides[activeIdx % slideCount];

  const eyebrowText = cmsText(heroConfig?.eyebrow) ?? DEFAULT_EYEBROW;
  const customTitle = cmsText(heroConfig?.tituloPrincipal);
  const lines = customTitle
    ? [
        { text: customTitle, cls: "text-[#161513]" },
        {
          text: cmsText(heroConfig?.tituloCursiva) || "en Río Negro.",
          cls: "rd-serif text-[#9A783C]",
        },
      ]
    : [
        { text: DEFAULT_TITLE, cls: "text-[#161513]" },
        { text: DEFAULT_TITLE_ITALIC, cls: "rd-serif text-[#9A783C]" },
      ];
  const subtitle = cmsText(heroConfig?.subtitulo) ?? DEFAULT_SUBTITLE;
  const waLabel = cmsText(heroConfig?.ctaSecundario) ?? DEFAULT_WA_LABEL;

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (tipo !== "todos") params.set("tipo", tipo);
    if (zona !== "todas") params.set("ciudad", zona);
    if (operacion !== "venta") params.set("operacion", operacion);
    track("search_submit", { location: "hero", tipo, zona, operacion });
    router.push(`/proyectos${params.toString() ? `?${params}` : ""}`);
  };

  useEffect(() => {
    if (slideCount <= 1 || reduced) return;
    const timer = setInterval(() => {
      setRotated(true);
      setActiveIdx((prev) => (prev + 1) % slideCount);
    }, 6200);
    return () => clearInterval(timer);
  }, [slideCount, reduced]);

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col overflow-hidden bg-[#F7F4EE] text-[#161513] lg:min-h-screen"
    >
      {/* Fondo: luz cálida patagónica + topografía en bronce */}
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
        <PatagoniaTopographyCanvas
          variant="light"
          className="opacity-35 lg:opacity-75"
        />
        <div className="grain-overlay absolute inset-0 opacity-[0.025]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-12 pt-[5.75rem] sm:pt-28 lg:pt-[7.5rem] pb-10 lg:pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.66fr)] gap-7 lg:gap-14 items-center lg:my-auto">
          {/* ─── Columna de propuesta de valor (sale hacia la izquierda) ─── */}
          <m.div
            key={`text-${motionKey}`}
            style={reduced ? STATIC_TEXT : { x: textX, opacity: textOpacity }}
            className="will-change-transform"
          >
            <div
              style={{ "--d": "0.1s" } as React.CSSProperties}
              className="hero-rise flex items-center gap-3 mb-4 lg:mb-7"
            >
              <span className="h-px w-8 lg:w-10 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10.5px] lg:text-[11px] text-[#9A783C]">
                {eyebrowText}
              </span>
            </div>

            <h1
              className="lux-display"
              style={{
                fontSize: "clamp(2.45rem, min(4.3vw, 7vh), 4.6rem)",
                lineHeight: 1.02,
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
                      { "--d": `${0.2 + i * 0.14}s` } as React.CSSProperties
                    }
                  >
                    {line.text}
                  </span>
                </span>
              ))}
            </h1>

            <p
              style={{ "--d": "0.5s" } as React.CSSProperties}
              className="hero-rise mt-4 lg:mt-6 font-body text-[#4E4A43] text-[15.5px] lg:text-[1.08rem] leading-[1.6] max-w-[37rem]"
            >
              {subtitle}
            </p>

            {/* CTAs orientados a intención */}
            <div
              style={{ "--d": "0.62s" } as React.CSSProperties}
              className="hero-rise mt-6 lg:mt-8 flex flex-col lg:flex-row lg:flex-wrap lg:items-center gap-3 lg:gap-x-4 lg:gap-y-3"
            >
              <div className="grid grid-cols-2 gap-2.5 lg:flex lg:gap-3">
                <MagneticPull strength={0.18} className="w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => openConcierge("vender")}
                    className="lux-btn lux-btn-ink w-full justify-between lg:justify-start !gap-2 lg:!gap-3 !h-12 !pl-4 lg:!pl-6 !pr-1.5 !normal-case !tracking-[0.005em] !text-[15px] !font-medium"
                  >
                    <span className="rd-roll">
                      <span>Quiero vender</span>
                      <span aria-hidden="true">Quiero vender</span>
                    </span>
                    <span
                      className="rd-btn__icon !w-8 !h-8 lg:!w-9 lg:!h-9"
                      aria-hidden="true"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </button>
                </MagneticPull>

                <MagneticPull strength={0.16} className="w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => openConcierge("adquirir")}
                    className="lux-btn lux-btn-outline w-full justify-center lg:justify-start !h-12 !px-5 lg:!pl-6 lg:!pr-1.5 !normal-case !tracking-[0.005em] !text-[15px] !font-medium"
                  >
                    <span className="rd-roll">
                      <span>Busco propiedad</span>
                      <span aria-hidden="true">Busco propiedad</span>
                    </span>
                    <span
                      className="rd-btn__icon !w-9 !h-9 !hidden lg:!inline-flex"
                      aria-hidden="true"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                </MagneticPull>
              </div>

              <a
                href={WA_HERO}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("whatsapp_click", { location: "hero" })}
                className="group inline-flex items-center gap-2.5 self-start min-h-[44px] lg:ml-2 font-body text-[14.5px] text-[#161513] hover:text-[#9A783C] transition-colors duration-300"
              >
                <span className="relative w-8 h-8 rounded-full overflow-hidden ring-1 ring-[#9A783C]/55 ring-offset-2 ring-offset-[#F7F4EE] shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt=""
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </span>
                <span className="border-b border-[#161513]/20 group-hover:border-[#9A783C]/60 pb-px transition-colors duration-300">
                  {waLabel}
                </span>
              </a>
            </div>

            {/* Pruebas concretas */}
            <ul
              style={{ "--d": "0.76s" } as React.CSSProperties}
              className="hero-rise mt-6 lg:mt-9 flex flex-col gap-2.5 lg:grid lg:grid-cols-3 lg:gap-0 lg:border-t lg:border-[#161513]/[0.1]"
            >
              {PRUEBAS.map((p, i) => {
                const Icon = p.icon;
                const body = (
                  <>
                    <span className="flex lg:mb-3 h-6 w-6 lg:h-9 lg:w-9 shrink-0 items-center justify-center rounded-full lg:border lg:border-[#9A783C]/30 lg:bg-[#FCFBF8]/70">
                      <Icon
                        className="h-[17px] w-[17px] text-[#9A783C]"
                        strokeWidth={1.6}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="lg:hidden font-body text-[14.5px] leading-snug text-[#161513]/85">
                        {p.mobile}
                      </span>
                      <span className="hidden lg:block font-body text-[15px] font-medium text-[#161513] leading-snug">
                        {p.title}
                      </span>
                      <span className="hidden lg:block mt-1 font-body text-[13px] leading-snug text-[#5E584F]">
                        {p.detail}
                      </span>
                    </span>
                  </>
                );
                const cls = cn(
                  "flex items-center gap-3 lg:block lg:pt-6",
                  i > 0 && "lg:pl-6 lg:border-l lg:border-[#161513]/[0.08]",
                  i < PRUEBAS.length - 1 && "lg:pr-6",
                );
                return (
                  <li key={p.title}>
                    {p.href ? (
                      <Link
                        href={p.href}
                        className={cn(
                          cls,
                          "group hover:[&_span]:text-[#9A783C] transition-colors",
                        )}
                      >
                        {body}
                      </Link>
                    ) : (
                      <div className={cls}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </m.div>

          {/* ─── Encuadre fotográfico (entra y sale hacia la derecha) ─── */}
          <div ref={frameRef} className="mt-1 lg:mt-0">
            <div
              style={{ "--d": "0.4s", "--rise": "28px" } as React.CSSProperties}
              className="hero-shift"
            >
              <m.div
                key={`frame-${motionKey}`}
                style={staticFrame ? STATIC_X : { x: frame.x }}
                className="relative will-change-transform"
              >
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute -inset-2.5 rounded-[1.85rem] border border-[#9A783C]/25 pointer-events-none"
                />

                <KineticCard3D maxTilt={3} className="rounded-3xl">
                  <m.div
                    style={
                      staticFrame ? STATIC_CLIP : { clipPath: frame.clipPath }
                    }
                    className="relative overflow-hidden rounded-3xl border border-[#161513]/[0.08] shadow-[0_32px_80px_-28px_rgba(22,21,19,0.24)]"
                  >
                    <div
                      data-cursor={
                        current?.isProperty ? "VER DOSSIER" : "EXPLORAR PLAZA"
                      }
                      className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/4.5] w-full overflow-hidden bg-[linear-gradient(135deg,#EFE6D4_0%,#E2D3B6_55%,#CDB892_100%)]"
                    >
                      {/* Crossfade apilado: nunca queda un hueco vacío entre fotografías */}
                      <m.div
                        style={
                          staticFrame
                            ? STATIC_SCALE
                            : { scale: frame.imageScale }
                        }
                        className="absolute inset-0 will-change-transform"
                      >
                        {slides.map((s, idx) => {
                          const isActive = idx === activeIdx % slideCount;
                          return (
                            <div
                              key={s.id}
                              aria-hidden={!isActive}
                              className={cn(
                                "absolute inset-0 transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)]",
                                isActive
                                  ? "opacity-100 z-[1] scale-100 duration-[1100ms,6200ms]"
                                  : "opacity-0 z-0 scale-[1.06] duration-[1100ms,1100ms]",
                                reduced && "!transition-none !scale-100",
                              )}
                            >
                              <Image
                                src={s.image}
                                alt={`${s.title} — ${s.eyebrow}`}
                                fill
                                priority={idx === 0}
                                fetchPriority={idx === 0 ? "high" : "low"}
                                placeholder={idx === 0 ? "empty" : "blur"}
                                blurDataURL={
                                  idx === 0 ? undefined : LUXURY_BLUR_DATA_URL
                                }
                                sizes={HERO_IMAGE_SIZES}
                                className="object-cover"
                              />
                            </div>
                          );
                        })}
                      </m.div>

                      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#161513]/45 via-transparent to-[#161513]/10 pointer-events-none" />
                      {/* Revelado de entrada: un velo cálido se disuelve sobre la foto
                          (la imagen ya está pintada debajo → no retrasa el LCP). */}
                      <div
                        aria-hidden="true"
                        style={{ "--d": "0.4s" } as React.CSSProperties}
                        className="hero-veil absolute inset-0 z-[2] pointer-events-none bg-[linear-gradient(135deg,#EFE6D4_0%,#E2D3B6_55%,#CDB892_100%)]"
                      />

                      {slideCount > 1 && !reduced && (
                        <m.div
                          key={`bar-${activeIdx}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 6.2, ease: "linear" }}
                          className="absolute top-0 left-0 right-0 z-[3] h-[2px] bg-gradient-to-r from-[#9A783C]/40 via-[#DFC27D] to-[#9A783C] origin-left"
                        />
                      )}

                      {/* Indicadores */}
                      <div className="absolute top-3 left-3 right-3 lg:top-4 lg:left-4 lg:right-4 z-[3] flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FCFBF8]/90 backdrop-blur-md border border-[#161513]/[0.08] font-body text-[11px] text-[#161513] shadow-sm">
                          <span className="font-mono text-[10.5px] text-[#9A783C]">
                            0{(activeIdx % slideCount) + 1}/0{slideCount}
                          </span>
                          <span className="hidden lg:inline h-2.5 w-px bg-[#161513]/15" />
                          <span className="hidden lg:inline">
                            {current?.isProperty
                              ? "Selección privada"
                              : "Cartera en Río Negro"}
                          </span>
                        </span>

                        {slideCount > 1 && (
                          <div className="flex items-center rounded-full bg-[#FCFBF8]/90 backdrop-blur-md border border-[#161513]/[0.08] shadow-sm">
                            {slides.map((s, idx) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => goTo(idx)}
                                aria-label={`Ver destacada ${idx + 1}`}
                                aria-current={idx === activeIdx % slideCount}
                                className="group flex h-9 min-w-[28px] items-center justify-center px-1 first:pl-2.5 last:pr-2.5 lg:h-10 lg:min-w-[32px]"
                              >
                                <span
                                  className={`block h-1 rounded-full transition-all duration-500 ${
                                    idx === activeIdx % slideCount
                                      ? "w-5 bg-[#9A783C]"
                                      : "w-1.5 bg-[#161513]/25 group-hover:bg-[#161513]/50"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Ficha flotante */}
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 lg:bottom-3.5 lg:left-3.5 lg:right-3.5 z-[3]">
                        <m.div
                          key={current?.id}
                          initial={
                            reduced || !rotated ? false : { opacity: 0, y: 8 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.5,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="rounded-xl lg:rounded-2xl bg-[#FCFBF8]/95 backdrop-blur-xl border border-[#161513]/[0.08] px-3.5 py-2.5 lg:p-4 shadow-[0_18px_40px_-18px_rgba(22,21,19,0.28)]"
                        >
                          <Link
                            href={current?.href ?? "/proyectos"}
                            className="group flex items-center justify-between gap-3"
                          >
                            <span className="min-w-0">
                              <span className="block font-body text-[11px] lg:text-[12px] text-[#9A783C] truncate">
                                {current?.eyebrow}
                                <span className="hidden lg:inline font-display italic text-[13px]">
                                  {" "}
                                  · {current?.tag}
                                </span>
                              </span>
                              <span className="block mt-0.5 font-display text-[1.05rem] lg:text-[1.35rem] text-[#161513] group-hover:text-[#9A783C] transition-colors duration-300 leading-snug truncate">
                                {current?.title}
                              </span>
                            </span>
                            <span className="w-8 h-8 rounded-full bg-[#161513] text-[#F7F4EE] group-hover:bg-[#9A783C] transition-colors duration-300 flex items-center justify-center shrink-0">
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </Link>
                        </m.div>
                      </div>
                    </div>
                  </m.div>
                </KineticCard3D>
              </m.div>
            </div>
          </div>
        </div>

        {/* ─── Buscador: barra completa en desktop, plegable en mobile ─── */}
        <div
          style={{ "--d": "0.86s", "--rise": "18px" } as React.CSSProperties}
          className="hero-rise relative z-30 w-full mt-4 lg:mt-10"
        >
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="hero-buscador"
            className="md:hidden flex w-full h-12 items-center justify-between rounded-full border border-[#161513]/[0.14] bg-[#FCFBF8]/90 pl-5 pr-4 font-body text-[15px] text-[#161513] shadow-[0_14px_30px_-20px_rgba(22,21,19,0.25)]"
          >
            <span className="inline-flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#9A783C]" strokeWidth={1.8} />
              Buscar en la cartera
            </span>
            <ChevronDown
              className={cn(
                "w-4 h-4 text-[#5E584F] transition-transform duration-300",
                searchOpen && "rotate-180",
              )}
            />
          </button>

          <div
            id="hero-buscador"
            className={cn(
              searchOpen ? "block mt-2.5" : "hidden",
              "md:block md:mt-0 rounded-2xl md:rounded-full border border-[#161513]/[0.11] bg-[#FCFBF8]/95 backdrop-blur-xl shadow-[0_24px_60px_-28px_rgba(22,21,19,0.16)] p-2.5",
            )}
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
                    className="lux-btn lux-btn-ink w-full justify-between !h-12 !pl-5 !pr-1.5 !normal-case !tracking-[0.005em] !text-[15px] !font-medium"
                  >
                    <span className="rd-roll">
                      <span>Buscar</span>
                      <span aria-hidden="true">Buscar</span>
                    </span>
                    <span className="rd-btn__icon !w-9 !h-9">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </button>
                </MagneticPull>
              </div>
            </div>
          </div>

          {/* Atajos (sólo desktop) + indicador de scroll */}
          <div className="hidden md:flex mt-4 items-center justify-between gap-6 font-body text-[13px] text-[#5E584F]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>También:</span>
              {[
                { href: "/tasaciones", label: "Tasación oficial" },
                { href: "/servicios", label: "Calculadora de escrituración" },
                { href: "/guias", label: "Guías de inversión" },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="inline-flex items-center gap-1 text-[#161513]/80 hover:text-[#9A783C] border-b border-transparent hover:border-[#9A783C]/50 transition-colors"
                >
                  {l.label}
                  <ArrowUpRight className="h-3 w-3 text-[#9A783C]" />
                </Link>
              ))}
            </div>

            <a
              href="#sec-caminos"
              className="inline-flex items-center gap-3 text-[#5E584F] hover:text-[#9A783C] transition-colors"
            >
              <span>Descubrir</span>
              <span className="relative h-6 w-px bg-[#161513]/15 overflow-hidden">
                {!reduced && (
                  <m.span
                    animate={{ y: ["-100%", "100%"] }}
                    transition={{
                      duration: 1.9,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-x-0 h-3 bg-[#9A783C]"
                  />
                )}
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* ─── Titular gigante de fondo: se desliza a izquierda y derecha con el scroll ─── */}
      <div
        aria-hidden="true"
        className="relative z-0 mt-8 hidden select-none overflow-hidden pointer-events-none lg:block"
      >
        <m.div
          key={`giant-a-${motionKey}`}
          style={reduced ? STATIC_X : { x: giantX }}
          className="flex whitespace-nowrap font-display font-light leading-[0.86] tracking-[-0.03em] text-[8.5vw] will-change-transform"
        >
          {[...GIANT_WORDS, ...GIANT_WORDS].map((w, i) => (
            <span key={`${w}-${i}`} className="inline-flex items-center">
              <span
                className={
                  i % 2 === 0
                    ? "lux-outline-text-light [-webkit-text-stroke:1px_rgba(22,21,19,0.16)] text-transparent"
                    : "rd-serif italic text-[#9A783C]/[0.16]"
                }
              >
                {w}
              </span>
              <span className="mx-[0.28em] text-[0.32em] text-[#9A783C]/30">
                ✦
              </span>
            </span>
          ))}
        </m.div>
        <m.div
          key={`giant-b-${motionKey}`}
          style={reduced ? STATIC_X : { x: giantXReverse }}
          className="hidden lg:flex -mt-[1vw] whitespace-nowrap font-display font-light leading-[0.86] tracking-[-0.03em] text-[8.5vw] will-change-transform"
        >
          {[...GIANT_WORDS]
            .reverse()
            .concat([...GIANT_WORDS].reverse())
            .map((w, i) => (
              <span key={`r-${w}-${i}`} className="inline-flex items-center">
                <span
                  className={
                    i % 2 === 1
                      ? "[-webkit-text-stroke:1px_rgba(154,120,60,0.22)] text-transparent"
                      : "rd-serif italic text-[#161513]/[0.05]"
                  }
                >
                  {w}
                </span>
                <span className="mx-[0.28em] text-[0.32em] text-[#161513]/15">
                  ·
                </span>
              </span>
            ))}
        </m.div>
        {/* Corte inferior suave hacia la sección siguiente */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[#F7F4EE]" />
      </div>
    </section>
  );
}
