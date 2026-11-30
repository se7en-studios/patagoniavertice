"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  m,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SplitLineReveal } from "@/components/ui/LuxuryMotion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface Foto {
  src: string;
  alt: string;
  lugar: string;
  /** Versión corta para tarjetas angostas (mobile). */
  corto: string;
  href: string;
  /** Proporción ancho/alto de la tarjeta (ritmo visual). */
  ratio: number;
}

const FOTOS: Record<string, Foto> = {
  bariloche: {
    src: "/luxury/bariloche-estate.jpg",
    alt: "Residencia frente al lago con vista a la cordillera",
    lugar: "San Carlos de Bariloche",
    corto: "Bariloche",
    href: "/inmobiliaria-bariloche",
    ratio: 1.5,
  },
  cipolletti: {
    src: "/luxury/cipolletti-villa.jpg",
    alt: "Casa contemporánea con espejo de agua y jardín",
    lugar: "Cipolletti",
    corto: "Cipolletti",
    href: "/inmobiliaria-cipolletti",
    ratio: 1.22,
  },
  cordillera: {
    src: "/bosque.avif",
    alt: "Valle de montaña con araucaria entre la bruma",
    lugar: "Cordillera rionegrina",
    corto: "Cordillera",
    href: "/inmobiliaria-bariloche",
    ratio: 0.86,
  },
  roca: {
    src: "/luxury/roca-chacra.jpg",
    alt: "Chacra entre álamos con galería y piscina",
    lugar: "General Roca",
    corto: "Gral. Roca",
    href: "/inmobiliaria-general-roca",
    ratio: 1.5,
  },
  catriel: {
    src: "/casa.avif",
    alt: "Vivienda moderna de dos plantas con jardín al frente",
    lugar: "Catriel",
    corto: "Catriel",
    href: "/inmobiliaria-catriel",
    ratio: 1.1,
  },
  viedma: {
    src: "/luxury/private-salon.jpg",
    alt: "Comedor luminoso con ventanales al jardín",
    lugar: "Viedma · Las Grutas",
    corto: "Las Grutas",
    href: "/inmobiliaria-viedma-las-grutas",
    ratio: 0.9,
  },
};

const FILA_1: Foto[] = [
  FOTOS.bariloche,
  FOTOS.cipolletti,
  FOTOS.cordillera,
  FOTOS.roca,
  FOTOS.catriel,
  FOTOS.viedma,
];
const FILA_2: Foto[] = [
  FOTOS.roca,
  FOTOS.viedma,
  FOTOS.bariloche,
  FOTOS.catriel,
  FOTOS.cordillera,
  FOTOS.cipolletti,
];

const SKEW_SPRING = { stiffness: 260, damping: 42, mass: 0.4 };

function FotoCard({ foto, oculta }: { foto: Foto; oculta?: boolean }) {
  return (
    <Link
      href={foto.href}
      tabIndex={oculta ? -1 : undefined}
      aria-hidden={oculta || undefined}
      onClick={() =>
        track("cta_click", { seccion: "galeria", destino: foto.href })
      }
      className="group/foto relative block h-full shrink-0 snap-start overflow-hidden rounded-[14px] bg-[#24221E] lg:rounded-[18px]"
      style={{ aspectRatio: `${foto.ratio}` }}
    >
      <Image
        src={foto.src}
        alt={oculta ? "" : foto.alt}
        fill
        sizes="(min-width: 1024px) 34vw, 60vw"
        placeholder="blur"
        blurDataURL={LUXURY_BLUR_DATA_URL}
        className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/foto:scale-[1.06]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161513]/75 via-[#161513]/10 to-transparent"
      />
      <span className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 lg:inset-x-5 lg:bottom-4">
        <span className="truncate font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F7F4EE] lg:text-[12px] lg:tracking-[0.16em]">
          <span className="lg:hidden">{foto.corto}</span>
          <span className="hidden lg:inline">{foto.lugar}</span>
        </span>
        <ArrowUpRight
          className="h-3.5 w-3.5 shrink-0 text-[#DFC27D] opacity-70 transition-all duration-500 group-hover/foto:-translate-y-0.5 group-hover/foto:translate-x-0.5 group-hover/foto:opacity-100 lg:h-4 lg:w-4"
          strokeWidth={1.6}
        />
      </span>
    </Link>
  );
}

function Fila({
  fotos,
  x,
  skewX,
  reduced,
}: {
  fotos: Foto[];
  x: MotionValue<string>;
  skewX: MotionValue<number>;
  reduced: boolean;
}) {
  const filaClase = "h-[38vw] sm:h-[30vw] lg:h-[clamp(200px,18vw,300px)]";

  if (reduced) {
    return (
      <div
        className={cn(
          "flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 [scrollbar-width:none] sm:px-8 lg:gap-5 lg:px-12 [&::-webkit-scrollbar]:hidden",
          filaClase,
        )}
      >
        {fotos.map((f) => (
          <FotoCard key={f.src} foto={f} />
        ))}
      </div>
    );
  }

  // Se duplica la fila para cubrir todo el recorrido lateral sin huecos.
  return (
    <m.div
      style={{ x, skewX }}
      className={cn("flex w-max gap-3 will-change-transform lg:gap-5", filaClase)}
    >
      {[...fotos, ...fotos].map((f, i) => (
        <FotoCard key={`${f.src}-${i}`} foto={f} oculta={i >= fotos.length} />
      ))}
    </m.div>
  );
}

export default function GaleriaEnMovimiento() {
  const reduced = useSafeReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const lineaRef = useRef<HTMLParagraphElement>(null);
  const recorrido = useRef({ desde: 0, hasta: -600 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Fila 1 → derecha · Fila 2 → izquierda (en vw para que funcione igual en mobile)
  const x1 = useTransform(scrollYProgress, [0, 1], ["-58vw", "-14vw"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-14vw", "-58vw"]);

  // Línea tipográfica gigante: cruza hacia la izquierda, en sentido contrario a la fila 1.
  const xLinea = useTransform(scrollYProgress, (p) => {
    const { desde, hasta } = recorrido.current;
    const t = Math.min(1, Math.max(0, (p - 0.05) / 0.8));
    return desde + (hasta - desde) * t;
  });

  useEffect(() => {
    const medir = () => {
      const el = lineaRef.current;
      if (!el) return;
      const vw = window.innerWidth;
      const ancho = el.scrollWidth;
      recorrido.current = {
        desde: vw * 0.06,
        hasta: Math.min(vw * 0.06, vw - ancho - vw * 0.06),
      };
    };
    medir();
    window.addEventListener("resize", medir);
    document.fonts?.ready.then(medir).catch(() => undefined);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // Inclinación viva según la velocidad del scroll
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, SKEW_SPRING);
  const skewFila1 = useTransform(smoothVelocity, [-2400, 2400], [-3.2, 3.2], {
    clamp: true,
  });
  const skewFila2 = useTransform(skewFila1, (v) => -v);
  const skewLinea = useTransform(skewFila1, (v) => -v * 1.6);
  const scaleLinea = useTransform(
    smoothVelocity,
    [-2400, 0, 2400],
    [0.97, 1, 0.97],
    { clamp: true },
  );

  return (
    <section
      ref={sectionRef}
      id="sec-galeria"
      aria-labelledby="galeria-titulo"
      className="relative overflow-hidden bg-[#161513] py-14 text-[#F7F4EE] lg:py-28"
    >
      {/* Grano y halo cálido */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(223,194,125,0.10),transparent)]"
      />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-3 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:px-12">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#DFC27D]" />
            <span className="lux-eyebrow text-[10px] text-[#DFC27D]">
              Territorio
            </span>
          </div>
          <h2
            id="galeria-titulo"
            className="lux-display text-[#F7F4EE]"
            style={{ fontSize: "clamp(1.95rem, 3.6vw, 3.2rem)" }}
          >
            <SplitLineReveal>
              Cinco plazas,{" "}
              <em className="rd-serif text-[#DFC27D]">un mismo estándar.</em>
            </SplitLineReveal>
          </h2>
        </div>
        <p className="max-w-sm font-body text-[15px] leading-relaxed text-[#F7F4EE]/70">
          Recorremos cada localidad de la provincia. Toque una imagen para
          conocer la plaza.
        </p>
      </div>

      {/* Línea tipográfica gigante */}
      <div className="relative mt-8 overflow-hidden lg:mt-14" aria-hidden="true">
        {reduced ? (
          <p className="lux-display px-5 text-[12vw] leading-[0.95] text-[#F7F4EE]/90 sm:px-8 lg:px-12">
            Del Alto Valle{" "}
            <em className="rd-serif text-[#DFC27D]">a la Cordillera</em>
          </p>
        ) : (
          <m.p
            ref={lineaRef}
            style={{ x: xLinea, skewX: skewLinea, scale: scaleLinea }}
            className="lux-display w-max whitespace-nowrap pb-[0.06em] text-[12vw] leading-[1] text-[#F7F4EE]/90 will-change-transform"
          >
            Del Alto Valle{" "}
            <em className="rd-serif text-[#DFC27D]">a la Cordillera</em>
          </m.p>
        )}
      </div>

      {/* Filas en direcciones opuestas */}
      <div className="mt-6 flex flex-col gap-3 lg:mt-10 lg:gap-5">
        <Fila fotos={FILA_1} x={x1} skewX={skewFila1} reduced={reduced} />
        <Fila fotos={FILA_2} x={x2} skewX={skewFila2} reduced={reduced} />
      </div>

      {/* Cierre de valor */}
      <div className="relative mx-auto mt-10 max-w-7xl px-5 sm:px-8 lg:mt-16 lg:px-12">
        <div className="h-px w-full bg-gradient-to-r from-[#DFC27D]/50 via-[#F7F4EE]/15 to-transparent" />
        <div className="mt-6 flex flex-col gap-6 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
          <p
            className="lux-display max-w-3xl text-[#F7F4EE]"
            style={{ fontSize: "clamp(1.55rem, 2.6vw, 2.35rem)", lineHeight: 1.12 }}
          >
            Valuamos con escrituras reales, no con avisos:{" "}
            <em className="rd-serif text-[#DFC27D]">
              por eso cada propiedad llega verificada.
            </em>
          </p>
          <Link
            href="/proyectos"
            onClick={() => track("cta_click", { seccion: "galeria", destino: "/proyectos" })}
            className="lux-btn !h-12 shrink-0 self-start !pl-6 !pr-1.5 lg:self-auto"
            style={
              {
                "--btn-bg": "#F7F4EE",
                "--btn-fg": "#161513",
                "--btn-hover-bg": "#DFC27D",
                "--btn-hover-fg": "#161513",
              } as CSSProperties
            }
          >
            <span className="rd-roll">
              <span>Ver la cartera</span>
              <span aria-hidden="true">Ver la cartera</span>
            </span>
            <span className="rd-btn__icon !bg-[#161513] !text-[#DFC27D]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
