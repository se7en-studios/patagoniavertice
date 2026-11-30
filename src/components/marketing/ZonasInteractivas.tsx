"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  m,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { ArrowUpRight, MapPin, MoveHorizontal } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import type { ZonaConfig } from "@/lib/site-config-types";
import { SplitLineReveal } from "@/components/ui/LuxuryMotion";
import {
  KineticCard3D,
  MagneticPull,
  VelocitySkew,
} from "@/components/ui/KineticCard3D";

interface ZonaInfo {
  id: string;
  nombre: string;
  corto: string;
  region: string;
  coords: string;
  tagline: string;
  descripcion: string;
  destacados: string[];
  imagen: string;
  enlace: string;
  enfoque: string;
}

// Tramo del progreso vertical en el que ocurre el viaje horizontal: deja un breve
// reposo al inicio y al final para que el primer y el último panel asienten alineados.
const VIAJE_INICIO = 0.05;
const VIAJE_FIN = 0.94;

const ZONAS_RIO_NEGRO: ZonaInfo[] = [
  {
    id: "cipolletti",
    nombre: "Cipolletti",
    corto: "Cipolletti",
    region: "Alto Valle · Río Negro",
    coords: "38°56'S · 67°59'W",
    tagline: "Residencias contemporáneas y barrios cerrados consolidados",
    descripcion:
      "El enclave residencial más valorado del Alto Valle rionegrino. Entornos arbolados, clubes de campo con seguridad permanente y arquitectura moderna de liquidez patrimonial sostenida.",
    destacados: [
      "Barrios cerrados y clubes de campo consolidados",
      "Residencias de diseño y semipisos de categoría",
      "Entorno verde, privacidad y serenidad urbana",
      "Auditoría dominial completa previa a cada operación",
    ],
    imagen: "/luxury/cipolletti-villa.jpg",
    enlace: "/inmobiliaria-cipolletti",
    enfoque: "Residencias & Barrios Privados",
  },
  {
    id: "bariloche",
    nombre: "San Carlos de Bariloche",
    corto: "Bariloche",
    region: "Cordillera · Río Negro",
    coords: "41°08'S · 71°18'W",
    tagline: "Arquitectura andina, lagos y refugios de máxima reserva",
    descripcion:
      "Destino patrimonial por excelencia de la cordillera rionegrina. Residencias de autor frente al paisaje andino, lotes panorámicos reservados y activos con proyección internacional.",
    destacados: [
      "Residencias de montaña y visuales panorámicas abiertas",
      "Enclaves exclusivos de altísima privacidad",
      "Operatoria remota asistida para compradores del exterior",
      "Asesoría urbanística y notarial integral",
    ],
    imagen: "/luxury/bariloche-estate.jpg",
    enlace: "/inmobiliaria-bariloche",
    enfoque: "Cordillera & Segunda Residencia",
  },
  {
    id: "general-roca",
    nombre: "General Roca",
    corto: "General Roca",
    region: "Alto Valle · Río Negro",
    coords: "39°01'S · 67°34'W",
    tagline: "Chacras de autor, fincas privadas y desarrollos",
    descripcion:
      "El corazón histórico y productivo del Alto Valle rionegrino. Chacras parquizadas con alamedas centenarias, fracciones con derecho de riego y loteos residenciales de alto estándar.",
    destacados: [
      "Chacras de descanso con arboledas consolidadas",
      "Desarrollos residenciales en expansión ordenada",
      "Conectividad estratégica en todo el Alto Valle",
      "Mensuras verificadas y títulos perfectos",
    ],
    imagen: "/luxury/roca-chacra.jpg",
    enlace: "/inmobiliaria-general-roca",
    enfoque: "Chacras, Fincas & Loteos",
  },
  {
    id: "catriel",
    nombre: "Catriel",
    corto: "Catriel",
    region: "Norte Rionegrino · Río Negro",
    coords: "37°52'S · 67°47'W",
    tagline: "Activos corporativos y estratégicos en el norte provincial",
    descripcion:
      "Plaza clave del norte de Río Negro con demanda sostenida de inmuebles residenciales, viviendas ejecutivas y fracciones estratégicas gestionadas bajo contratos colegiados.",
    destacados: [
      "Propiedades acondicionadas para ejecutivos y empresas",
      "Fracciones estratégicas con accesos consolidados",
      "Administración profesional y contratos supervisados",
      "Gestión integral llave en mano en Río Negro",
    ],
    imagen: "/luxury/private-salon.jpg",
    enlace: "/inmobiliaria-catriel",
    enfoque: "Activos Corporativos & Desarrollo",
  },
  {
    id: "viedma-las-grutas",
    nombre: "Viedma & Las Grutas",
    corto: "Costa Atlántica",
    region: "Costa Atlántica · Río Negro",
    coords: "40°48'S · 62°59'W",
    tagline: "Residencias costeras, frente al mar y capital provincial",
    descripcion:
      "Del valle inferior del río Negro en Viedma a los acantilados de Las Grutas: propiedades residenciales consolidadas, terrenos frente al golfo y renta estacional planificada.",
    destacados: [
      "Residencias consolidadas en Viedma y balnearios",
      "Lotes estratégicos con proyección costera en Las Grutas",
      "Acompañamiento notarial y registral en la capital provincial",
      "Evaluación técnica de rentabilidad estacional y patrimonial",
    ],
    imagen: "/luxury/bariloche-estate.jpg",
    enlace: "/inmobiliaria-viedma-las-grutas",
    enfoque: "Costa Atlántica & Renta Estacional",
  },
];

function DesktopTerritorioSlide({
  zona,
  index,
  total,
  progress,
}: {
  zona: ZonaInfo;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  // Contra-parallax horizontal interno de la foto: mientras la tarjeta viaja a izquierda, el paisaje respira dentro del marco
  const imgX = useTransform(progress, [0, 1], ["-5%", "5%"]);

  return (
    <VelocitySkew maxSkew={1.8} className="w-[78vw] max-w-[1060px] shrink-0">
      <KineticCard3D maxTilt={2.5} className="rounded-3xl">
        <article className="w-full lux-light-surface rounded-3xl overflow-hidden grid grid-cols-12 min-h-[500px] xl:min-h-[530px] shadow-[0_32px_80px_-30px_rgba(22,21,19,0.2)]">
          {/* Fotografía panorámica con contra-parallax horizontal */}
          <div
            data-cursor="EXPLORAR PLAZA"
            className="col-span-6 relative overflow-hidden bg-[#EAE3D6]"
          >
            <m.div
              style={{ x: imgX }}
              className="absolute -inset-x-10 inset-y-0 will-change-transform"
            >
              <Image
                src={zona.imagen}
                alt={`${zona.nombre}, Provincia de Río Negro`}
                fill
                loading="eager"
                sizes="(max-width: 1280px) 520px, 640px"
                className="object-cover"
              />
            </m.div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/80 via-[#161513]/20 to-transparent" />

            {/* Número monumental + Coordenadas en cápsulas de marfil esmerilado */}
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between gap-3">
              <span className="px-3.5 py-1.5 rounded-full bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] font-display text-lg text-[#161513] leading-none shadow-sm">
                0{index + 1}
                <span className="text-xs text-[#5E584F] ml-1">/ 0{total}</span>
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] font-mono text-[10px] text-[#7D5E29] shadow-sm">
                {zona.coords}
              </span>
            </div>

            <div className="absolute bottom-6 left-6 right-6">
              <span className="inline-flex items-center gap-1.5 font-body text-[10px] uppercase tracking-[0.22em] text-[#DFC27D] mb-1.5">
                <MapPin className="w-3 h-3" />
                {zona.region}
              </span>
              <h3 className="font-display text-4xl xl:text-[2.75rem] text-[#FCFBF8] leading-tight">
                {zona.nombre}
              </h3>
              <span className="block font-body text-[11px] uppercase tracking-[0.18em] text-[#FCFBF8]/80 mt-1.5">
                {zona.enfoque}
              </span>
            </div>
          </div>

          {/* Dossier editorial de la plaza en Marfil */}
          <div className="col-span-6 p-9 xl:p-11 flex flex-col justify-between bg-[#FCFBF8]">
            <div className="space-y-5">
              <p className="font-editorial italic text-2xl xl:text-[1.75rem] text-[#9A783C] leading-snug">
                {zona.tagline}
              </p>

              <p className="font-body text-sm text-[#4E4A43] leading-relaxed font-normal">
                {zona.descripcion}
              </p>

              <div className="grid grid-cols-1 gap-2.5 pt-4 border-t border-[#161513]/[0.09]">
                {zona.destacados.map((d) => (
                  <div
                    key={d}
                    className="flex items-start gap-2.5 text-xs font-body text-[#161513]/85"
                  >
                    <span className="text-[#7D5E29] mt-0.5 shrink-0">✦</span>
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#161513]/[0.09] flex items-center justify-between gap-3">
              <MagneticPull strength={0.18}>
                <Link
                  href={zona.enlace}
                  className="lux-btn lux-btn-ink !h-11 !pl-5 !pr-2"
                >
                  <span className="rd-roll">
                    <span>Explorar {zona.corto}</span>
                    <span aria-hidden="true">Explorar {zona.corto}</span>
                  </span>
                  <span className="rd-btn__icon !w-7 !h-7">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </MagneticPull>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en ${zona.nombre}, Río Negro.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#7D5E29] hover:text-[#161513] transition-colors"
              >
                Consulta directa →
              </a>
            </div>
          </div>
        </article>
      </KineticCard3D>
    </VelocitySkew>
  );
}

export default function ZonasInteractivas({
  zonasCustom,
}: {
  zonasCustom?: ZonaConfig[];
}) {
  const zonasFiltradas: ZonaInfo[] = (() => {
    if (!zonasCustom || zonasCustom.length === 0) return ZONAS_RIO_NEGRO;
    const activos = zonasCustom.filter(
      (z) =>
        z.activo !== false &&
        !`${z.id} ${z.nombre}`.toLowerCase().includes("menuco") &&
        !`${z.id} ${z.nombre}`.toLowerCase().includes("neuq"),
    );
    if (activos.length === 0) return ZONAS_RIO_NEGRO;
    return activos.map((z, idx) => {
      const base = ZONAS_RIO_NEGRO.find((b) => b.id === z.id);
      return {
        id: z.id,
        num: String(idx + 1).padStart(2, "0"),
        nombre: z.nombre || base?.nombre || "Río Negro",
        corto: base?.corto || z.nombre.split(" ")[0] || "Plaza",
        region: base?.region || `${z.provincia || "Río Negro"}`,
        coords: z.coords || base?.coords || "Provincia de Río Negro",
        tagline: z.destacado || base?.tagline || z.tipoInversion,
        enfoque: z.tipoInversion || base?.enfoque || "Cartera Seleccionada",
        descripcion: z.descripcion || base?.descripcion || "",
        destacados:
          base?.destacados || [z.tipoInversion, z.destacado].filter(Boolean),
        imagen: z.imagen || base?.imagen || "/luxury/cipolletti-villa.jpg",
        enlace:
          z.enlace ||
          base?.enlace ||
          `/proyectos?zona=${encodeURIComponent(z.nombre)}`,
      };
    });
  })();

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();

  const [maxTravel, setMaxTravel] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  // Carrusel móvil: índice visible + navegación por puntos
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const [mobileIndex, setMobileIndex] = useState(0);

  const pasoMobile = () => {
    const el = mobileRailRef.current;
    const first = el?.firstElementChild as HTMLElement | null;
    return first ? first.offsetWidth + 16 : 1;
  };

  const onMobileScroll = () => {
    const el = mobileRailRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const idx =
      el.scrollLeft >= max - 4
        ? zonasFiltradas.length - 1
        : Math.round(el.scrollLeft / pasoMobile());
    setMobileIndex((prev) => (prev === idx ? prev : idx));
  };

  const irAZonaMobile = (idx: number) => {
    mobileRailRef.current?.scrollTo({
      left: idx * pasoMobile(),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  // Medición exacta del recorrido horizontal en desktop para cualquier resolución
  useEffect(() => {
    const measure = () => {
      if (!stageRef.current || !railRef.current) return;
      const stageW = stageRef.current.clientWidth;
      const railW = railRef.current.scrollWidth;
      setMaxTravel(Math.max(0, railW - stageW));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    if (railRef.current) ro.observe(railRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [zonasFiltradas.length]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 78,
    damping: 26,
    mass: 0.45,
  });

  // Desplazamiento horizontal de derecha a izquierda mientras se hace scroll vertical
  const railX = useTransform(
    smoothProgress,
    [VIAJE_INICIO, VIAJE_FIN],
    [0, -maxTravel],
    { clamp: true },
  );

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const t = Math.min(
      1,
      Math.max(0, (latest - VIAJE_INICIO) / (VIAJE_FIN - VIAJE_INICIO)),
    );
    const idx = Math.min(
      zonasFiltradas.length - 1,
      Math.max(0, Math.round(t * (zonasFiltradas.length - 1))),
    );
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const scrollToZona = (index: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(
      1,
      trackRef.current.offsetHeight - window.innerHeight,
    );
    const ratio =
      VIAJE_INICIO +
      (VIAJE_FIN - VIAJE_INICIO) *
        (zonasFiltradas.length > 1 ? index / (zonasFiltradas.length - 1) : 0);
    window.scrollTo({
      top: top + scrollable * ratio,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const matchZona = (raw: string) => {
      const norm = raw
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return zonasFiltradas.findIndex((z) => {
        const hay = `${z.id} ${z.corto} ${z.nombre}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return z.id === norm || hay.includes(norm);
      });
    };

    const goToIdx = (idx: number) => {
      if (idx === -1) return;
      setActiveIndex(idx);
      if (window.innerWidth >= 1024) {
        scrollToZona(idx);
      } else {
        irAZonaMobile(idx);
        document
          .getElementById("sec-zonas")
          ?.scrollIntoView({ behavior: "smooth" });
      }
    };

    const onSelectZona = (event: Event) => {
      const zonaId = (event as CustomEvent<{ zonaId?: string }>).detail?.zonaId;
      if (!zonaId) return;
      goToIdx(matchZona(zonaId));
    };

    window.addEventListener("altum:select-zona", onSelectZona);

    const urlZona = new URLSearchParams(window.location.search).get("zona");
    if (urlZona) {
      const idx = matchZona(urlZona);
      if (idx !== -1) {
        const t = window.setTimeout(() => goToIdx(idx), 450);
        return () => {
          window.clearTimeout(t);
          window.removeEventListener("altum:select-zona", onSelectZona);
        };
      }
    }

    return () => window.removeEventListener("altum:select-zona", onSelectZona);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zonasFiltradas.length]);

  return (
    <section className="relative bg-[#EFEAE0] text-[#161513]">
      {/* ── DESKTOP (lg+): Galería Horizontal Fijada al Scroll ── */}
      <div
        ref={trackRef}
        className="hidden lg:block relative"
        style={{
          height: reduced ? "auto" : `${zonasFiltradas.length * 62 + 40}vh`,
        }}
      >
        <div
          ref={stageRef}
          className={`${
            reduced ? "relative py-24" : "sticky top-0 h-screen"
          } flex flex-col justify-between overflow-hidden pt-24 pb-10`}
        >
          {/* Luz ambiental cálida */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(880px circle at 80% 25%, rgba(154,120,60,0.08), transparent 62%)",
            }}
          />

          {/* HUD Superior */}
          <div className="relative z-10 max-w-7xl mx-auto w-full px-8 lg:px-12">
            <div className="flex items-end justify-between gap-8 mb-5">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="h-px w-8 bg-[#9A783C]" />
                  <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
                    Plazas en Río Negro
                  </span>
                </div>
                <h2
                  className="lux-display text-[#161513]"
                  style={{ fontSize: "clamp(2.25rem, 3.8vw, 3.45rem)" }}
                >
                  <SplitLineReveal>
                    Territorios{" "}
                    <em className="rd-serif text-[#9A783C]">rionegrinos</em>
                  </SplitLineReveal>
                </h2>
              </div>

              {/* Navegación rápida por localidad + contador vivo */}
              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center gap-2">
                  {zonasFiltradas.map((z, idx) => {
                    const isAct = idx === activeIndex;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => scrollToZona(idx)}
                        className={`px-3.5 py-1.5 rounded-full font-body text-[10px] uppercase tracking-[0.2em] border transition-all duration-400 ${
                          isAct
                            ? "bg-[#161513] text-[#F7F4EE] border-[#161513] font-medium shadow-sm"
                            : "bg-[#FCFBF8]/80 text-[#4E4A43] border-[#161513]/[0.12] hover:border-[#9A783C]/50 hover:text-[#161513]"
                        }`}
                      >
                        0{idx + 1} · {z.corto}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-[10px] font-body uppercase tracking-[0.22em] text-[#5E584F]">
                  <MoveHorizontal className="w-3.5 h-3.5 text-[#9A783C]" />
                  <span>Desplazar para recorrer</span>
                  <span className="text-[#7D5E29] font-mono font-medium">
                    0{activeIndex + 1} / 0{zonasFiltradas.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Riel de progreso bronce vinculado al scroll */}
            <div className="relative h-[1.5px] w-full bg-[#161513]/[0.1] overflow-hidden rounded-full">
              <m.div
                className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#9A783C] via-[#C9A85C] to-[#9A783C] origin-left will-change-transform"
                style={{ scaleX: reduced ? 1 : smoothProgress }}
              />
            </div>
          </div>

          {/* Carril Horizontal Deslizante */}
          <div className="relative z-10 flex-1 flex items-center my-4">
            <m.div
              ref={railRef}
              style={reduced ? undefined : { x: railX }}
              className="flex items-stretch gap-8 pl-[max(3rem,calc((100vw-80rem)/2+3rem))] pr-[max(3rem,calc((100vw-80rem)/2+3rem))] will-change-transform"
            >
              {zonasFiltradas.map((zona, idx) => (
                <DesktopTerritorioSlide
                  key={zona.id}
                  zona={zona}
                  index={idx}
                  total={zonasFiltradas.length}
                  progress={smoothProgress}
                />
              ))}
            </m.div>
          </div>
        </div>
      </div>

      {/* ── MÓVIL & TABLET (< lg): Carrusel Horizontal Táctil con Snap ── */}
      <div className="lg:hidden py-14 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
              Plazas en Río Negro
            </span>
          </div>
          <h2
            className="lux-display text-[#161513]"
            style={{ fontSize: "clamp(2.1rem, 7vw, 3rem)" }}
          >
            <SplitLineReveal>
              Territorios{" "}
              <em className="rd-serif text-[#9A783C]">rionegrinos</em>
            </SplitLineReveal>
          </h2>
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="inline-flex items-center gap-2 font-body text-[13px] text-[#4E4A43]">
              <MoveHorizontal className="w-4 h-4 text-[#9A783C] shrink-0" />
              Deslizar para ver las {zonasFiltradas.length} plazas
            </p>
            <span
              className="font-body text-[11px] tabular-nums tracking-[0.18em] text-[#5E584F] shrink-0"
              aria-live="polite"
            >
              <span className="text-[#161513] font-medium">
                {String(mobileIndex + 1).padStart(2, "0")}
              </span>{" "}
              / {String(zonasFiltradas.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div
          ref={mobileRailRef}
          onScroll={onMobileScroll}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-6 scroll-px-6 sm:px-8 sm:scroll-px-8 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {zonasFiltradas.map((zona, idx) => (
            <article
              key={zona.id}
              className="snap-start shrink-0 w-[84vw] max-w-[420px] sm:w-[62vw] lux-light-surface rounded-3xl overflow-hidden flex flex-col"
            >
              <div className="relative h-44 sm:h-56 bg-[#EAE3D6]">
                <Image
                  src={zona.imagen}
                  alt={`${zona.nombre}, Provincia de Río Negro`}
                  fill
                  loading={idx < 2 ? "eager" : "lazy"}
                  sizes="(max-width: 640px) 84vw, 62vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/80 via-[#161513]/15 to-transparent" />
                <span className="absolute top-3.5 left-3.5 px-2.5 py-0.5 rounded-full bg-[#FCFBF8]/95 font-display text-base text-[#161513] shadow-sm">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="absolute bottom-3.5 left-5 right-5">
                  <h3 className="font-display text-[1.65rem] leading-tight text-[#FCFBF8]">
                    {zona.nombre}
                  </h3>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4 bg-[#FCFBF8]">
                <div className="space-y-2">
                  <p className="font-display italic text-[1.15rem] leading-snug text-[#7D5E29]">
                    {zona.tagline}
                  </p>
                  <p className="font-body text-[15px] text-[#4E4A43] leading-relaxed font-normal line-clamp-3">
                    {zona.descripcion}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#161513]/[0.09] flex items-center justify-between gap-2">
                  <Link
                    href={zona.enlace}
                    aria-label={`Explorar plaza: ${zona.nombre}`}
                    className="lux-btn lux-btn-ink !h-11 !pl-5 !pr-1.5 !text-[10px]"
                  >
                    <span>Explorar plaza</span>
                    <span className="rd-btn__icon !w-8 !h-8">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en ${zona.nombre}, Río Negro.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] px-1 whitespace-nowrap font-body text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#7D5E29]"
                  >
                    Consultar
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Indicador de posición: puntos táctiles */}
        <div className="mt-3 flex items-center justify-center">
          {zonasFiltradas.map((z, idx) => (
            <button
              key={z.id}
              type="button"
              aria-label={`Ver ${z.nombre}`}
              aria-current={idx === mobileIndex}
              onClick={() => irAZonaMobile(idx)}
              className="group h-11 w-8 flex items-center justify-center"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-500 ${
                  idx === mobileIndex
                    ? "w-6 bg-[#9A783C]"
                    : "w-2.5 bg-[#161513]/20 group-hover:bg-[#161513]/40"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
