"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useSmoothScroll } from "@/components/ui/SmoothScroll";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Compass,
  Eye,
  FileCheck2,
  Globe2,
  Home,
  KeyRound,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { LUX_EASE } from "@/lib/animation-config";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { track } from "@/lib/analytics";

interface Etapa {
  paso: string;
  titulo: string;
  detalle: string;
}

interface Escenario {
  id: string;
  label: string;
  eyebrow: string;
  titulo: string;
  plazo: string;
  documentacion: string[];
  etapas: Etapa[];
  waTexto: string;
}

const ESCENARIOS: Escenario[] = [
  {
    id: "comprar",
    label: "Comprar en Río Negro",
    eyebrow: "Adquisición privada",
    titulo: "De la búsqueda reservada a la escritura pública",
    plazo: "Plazo habitual: 30 a 60 días",
    documentacion: [
      "Informe de dominio (RPI)",
      "Plano de mensura vigente",
      "Libre deuda municipal",
      "Boleto y escritura notarial",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Perfil patrimonial y selección curada",
        detalle:
          "Definimos plaza (Cipolletti, Bariloche, Gral. Roca, Catriel o Costa), tipología y criterio de inversión para presentar opciones filtradas, incluidas propiedades off-market.",
      },
      {
        paso: "02",
        titulo: "Visitas privadas y valores confidenciales",
        detalle:
          "Coordinamos recorridas presenciales o en vivo, con informe técnico y condiciones económicas comunicadas exclusivamente en privado.",
      },
      {
        paso: "03",
        titulo: "Auditoría dominial antes de reservar",
        detalle:
          "Verificamos títulos, mensuras y gravámenes antes de comprometer capital, junto a nuestra red de escribanos en Río Negro.",
      },
      {
        paso: "04",
        titulo: "Negociación, boleto y escritura",
        detalle:
          "Acompañamiento personal de Estela Mari Rojas (Mat. 35 RP 2026) hasta la entrega de posesión y la firma de la escritura.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), revisé la hoja de ruta de compra en Río Negro y quisiera coordinar una reunión privada para definir mi búsqueda.",
  },
  {
    id: "vender",
    label: "Vender off-market",
    eyebrow: "Venta reservada",
    titulo: "Cómo vender un activo de categoría sin sobreexponerlo",
    plazo: "Tasación lista en 48 hs",
    documentacion: [
      "Escritura y titularidad",
      "Plano conforme a obra",
      "Comprobantes municipales",
      "Autorización de venta",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Tasación pericial con comparables reales",
        detalle:
          "Fijamos un rango técnico defendible con operaciones efectivamente escrituradas en Río Negro, sin inflar expectativas ni subvaluar el activo.",
      },
      {
        paso: "02",
        titulo: "Producción editorial y dossier privado",
        detalle:
          "Fotografía arquitectónica de luz natural y memoria descriptiva reservada, sin publicar precios en portales masivos.",
      },
      {
        paso: "03",
        titulo: "Presentación a compradores calificados",
        detalle:
          "Activamos nuestra cartera de inversores verificados y filtramos cada consulta antes de coordinar una visita a su propiedad.",
      },
      {
        paso: "04",
        titulo: "Cierre notarial protegido",
        detalle:
          "Negociación reservada, verificación de fondos y coordinación integral con escribanía hasta el cobro y la escritura.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), me interesa vender una propiedad en Río Negro bajo modalidad reservada / off-market y quisiera coordinar una tasación.",
  },
  {
    id: "distancia",
    label: "Comprar a distancia",
    eyebrow: "Desde otra provincia o país",
    titulo: "Invertir en Patagonia sin viajar en cada instancia",
    plazo: "Firma remota en 30 a 60 días",
    documentacion: [
      "DNI o pasaporte, y CDI",
      "Poder especial apostillado",
      "Estudio de títulos",
      "Origen de fondos justificado",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Videollamada de estrategia territorial",
        detalle:
          "Analizamos en vivo las diferencias entre Alto Valle, Cordillera y Costa Atlántica según su objetivo patrimonial o de renta.",
      },
      {
        paso: "02",
        titulo: "Inspección técnica y recorrida en vivo",
        detalle:
          "Recorremos cada inmueble por videollamada en alta definición: entorno, orientación, servicios y estado constructivo.",
      },
      {
        paso: "03",
        titulo: "Firma notarial a distancia",
        detalle:
          "Coordinamos con escribanía local el poder especial o la firma programada, auditando antes toda la cadena dominial.",
      },
      {
        paso: "04",
        titulo: "Posesión y gestión posterior",
        detalle:
          "Si lo necesita, continuamos con la administración y el seguimiento de su propiedad en Río Negro.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), estoy evaluando comprar una propiedad en Río Negro a distancia y quisiera conocer el protocolo notarial.",
  },
  {
    id: "tasacion",
    label: "Tasación pericial",
    eyebrow: "Informe colegiado",
    titulo: "Tasación oficial firmada por Martillera Colegiada",
    plazo: "Informe en 48 a 72 hs hábiles",
    documentacion: [
      "Datos catastrales o escritura",
      "Superficies cubierta y total",
      "Visita o fotos del inmueble",
      "Finalidad del informe",
    ],
    etapas: [
      {
        paso: "01",
        titulo: "Relevamiento físico y documental",
        detalle:
          "Inspeccionamos calidad constructiva, ubicación, orientación, normativa urbanística y potencial de desarrollo del inmueble.",
      },
      {
        paso: "02",
        titulo: "Matriz de comparables efectivos",
        detalle:
          "Contrastamos con valores reales de cierre en la misma plaza de Río Negro, no con valores pedidos en avisos.",
      },
      {
        paso: "03",
        titulo: "Informe técnico firmado",
        detalle:
          "Dictamen formal respaldado por la Matrícula 35 RP 2026 del Colegio de Martilleros y Corredores Públicos de Río Negro.",
      },
      {
        paso: "04",
        titulo: "Devolución estratégica en privado",
        detalle:
          "Revisamos juntos escenarios de salida al mercado, mejoras de alto retorno o estrategia sucesoria y patrimonial.",
      },
    ],
    waTexto:
      "Hola Estela (ALTUM SCI), necesito una tasación pericial oficial en la Provincia de Río Negro.",
  },
];

const IMAGENES = [
  "/luxury/bariloche-estate.jpg",
  "/luxury/private-salon.jpg",
  "/luxury/roca-chacra.jpg",
  "/luxury/cipolletti-villa.jpg",
];

const ICONOS_ETAPA = [Compass, Eye, ShieldCheck, KeyRound];

/** 4 etapas + panel de cierre */
const TOTAL_PANELES = 5;
/** Margen de "reposo" al inicio y al final del recorrido pinneado. */
const DWELL = 0.04;

const pad2 = (n: number) => String(n).padStart(2, "0");

function iconFor(id: string) {
  const cls = "h-3.5 w-3.5 shrink-0";
  switch (id) {
    case "comprar":
      return <Home className={cls} />;
    case "vender":
      return <ShieldCheck className={cls} />;
    case "distancia":
      return <Globe2 className={cls} />;
    default:
      return <Scale className={cls} />;
  }
}

/* ───────────────────────── Selector de escenarios ───────────────────────── */

function SelectorEscenarios({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const idx = ESCENARIOS.findIndex((x) => x.id === activeId);
    const next =
      (idx + (e.key === "ArrowRight" ? 1 : -1) + ESCENARIOS.length) %
      ESCENARIOS.length;
    onSelect(ESCENARIOS[next].id);
    const btn = e.currentTarget.querySelector<HTMLButtonElement>(
      `[data-esc="${ESCENARIOS[next].id}"]`,
    );
    btn?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Escenarios"
      onKeyDown={onKeyDown}
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {ESCENARIOS.map((esc) => {
        const active = esc.id === activeId;
        return (
          <button
            key={esc.id}
            data-esc={esc.id}
            type="button"
            role="tab"
            id={`hr-tab-${esc.id}`}
            aria-selected={active}
            aria-controls="hr-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(esc.id)}
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 font-body text-[11px] uppercase tracking-[0.16em] transition-[background-color,color,border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A783C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EE] sm:px-5 ${
              active
                ? "bg-[#161513] text-[#F7F4EE] shadow-[0_14px_30px_-16px_rgba(22,21,19,0.45)]"
                : "border border-[#161513]/15 bg-[#FCFBF8] text-[#4E4A43] hover:border-[#9A783C]/60 hover:text-[#161513]"
            }`}
          >
            <span className={active ? "text-[#DFC27D]" : "text-[#7D5E29]"}>
              {iconFor(esc.id)}
            </span>
            <span className="whitespace-nowrap">{esc.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────────── Paneles ───────────────────────────── */

function PanelEtapa({
  etapa,
  index,
  imagen,
  fill,
}: {
  etapa: Etapa;
  index: number;
  imagen: string;
  fill?: MotionValue<number>;
}) {
  const Icono = ICONOS_ETAPA[index] ?? Compass;
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_24px_60px_-42px_rgba(22,21,19,0.35)]">
      {/* Fotografía (sólo si la altura disponible lo permite) */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <Image
          src={imagen}
          alt=""
          fill
          sizes="(min-width: 1024px) 42vw, 82vw"
          placeholder="blur"
          blurDataURL={LUXURY_BLUR_DATA_URL}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#FCFBF8] via-[#FCFBF8]/10 to-transparent" />
      </div>

      <div className="relative flex shrink-0 flex-col gap-4 p-5 sm:p-8 lg:p-10">
        {/* Número monumental de fondo */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-2 select-none font-display text-[9.5rem] font-light leading-none text-[#9A783C]/[0.09] sm:text-[12rem] lg:-bottom-12 lg:text-[15rem]"
        >
          {etapa.paso}
        </span>

        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9A783C]/35 text-[#7D5E29]">
            <Icono className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <span className="lux-eyebrow text-[11px] text-[#7D5E29]">
            Etapa {etapa.paso}
          </span>
        </div>

        <h3 className="relative font-display text-[1.6rem] font-light leading-[1.12] text-[#161513] sm:text-[2rem] lg:text-[2.35rem]">
          {etapa.titulo}
        </h3>
        <p className="relative max-w-[34rem] font-body text-[15px] font-light leading-[1.6] text-[#4E4A43] lg:text-base">
          {etapa.detalle}
        </p>

        {/* Línea de progreso de la etapa */}
        <div className="relative mt-1 h-px w-full bg-[#161513]/10">
          {fill ? (
            <m.div
              style={{ scaleX: fill }}
              className="absolute inset-0 origin-left bg-[#9A783C] will-change-transform"
            />
          ) : (
            <div className="absolute inset-0 bg-[#9A783C]/60" />
          )}
        </div>
      </div>
    </div>
  );
}

function PanelCierre({ escenario }: { escenario: Escenario }) {
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    escenario.waTexto,
  )}`;
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-[#9A783C]/35 bg-[#EFEAE0] p-5 sm:p-8 lg:p-10">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-10 select-none font-display text-[9.5rem] font-light italic leading-none text-[#9A783C]/[0.08] sm:text-[12rem] lg:text-[15rem]"
      >
        05
      </span>

      <div className="relative">
        <span className="lux-eyebrow mb-2 block text-[11px] text-[#7D5E29] sm:mb-0">
          {escenario.eyebrow}
        </span>
        <h3 className="mt-2 hidden font-display text-[1.6rem] font-light leading-[1.12] text-[#161513] sm:block lg:text-[2.1rem]">
          {escenario.titulo}
        </h3>
        <p className="inline-flex items-center gap-2 font-body text-[15px] text-[#161513] sm:mt-3">
          <Calendar className="h-4 w-4 shrink-0 text-[#9A783C]" />
          <span>{escenario.plazo}</span>
        </p>
      </div>

      <div className="relative mt-3 border-t border-[#161513]/10 pt-3 lg:mt-6 lg:pt-6">
        <p className="mb-3 inline-flex items-center gap-2 font-body text-[11px] font-medium uppercase tracking-[0.2em] text-[#161513]">
          <FileCheck2 className="h-3.5 w-3.5 text-[#9A783C]" />
          Checklist clave
        </p>
        <ul className="space-y-2">
          {escenario.documentacion.map((doc) => (
            <li
              key={doc}
              className="flex items-start gap-2.5 font-body text-[15px] leading-snug text-[#4E4A43]"
            >
              <span aria-hidden="true" className="mt-px text-[#7D5E29]">
                ✦
              </span>
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-auto flex flex-col gap-2 pt-4 lg:flex-row lg:gap-2.5">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            track("whatsapp_click", {
              origen: "hoja_ruta",
              escenario: escenario.id,
            })
          }
          className="btn-shimmer-ink inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FCFBF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A783C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFEAE0]"
        >
          <span>Iniciar este protocolo</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <Link
          href="/contacto#agendar"
          onClick={() =>
            track("cta_click", {
              origen: "hoja_ruta",
              accion: "agendar",
              escenario: escenario.id,
            })
          }
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#161513]/20 bg-[#FCFBF8] px-5 py-3 font-body text-[11px] uppercase tracking-[0.18em] text-[#161513] transition-colors hover:border-[#9A783C] hover:text-[#7D5E29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A783C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFEAE0]"
        >
          <Calendar className="h-3.5 w-3.5 text-[#9A783C]" />
          <span>Agendar reunión privada</span>
        </Link>
      </div>
    </div>
  );
}

/** Contenido de los 5 paneles; recibe el progreso de cada etapa para su línea. */
function Paneles({
  escenario,
  escIndex,
  fills,
  panelClass,
  animate,
}: {
  escenario: Escenario;
  escIndex: number;
  fills?: MotionValue<number>[];
  panelClass: string;
  animate: boolean;
}) {
  const wrap = (key: string, i: number, child: ReactNode, label: string) => (
    <m.div
      key={key}
      data-panel={i}
      role="group"
      aria-roledescription="etapa"
      aria-label={label}
      initial={
        animate
          ? { opacity: 0, y: 28, clipPath: "inset(8% 0% 0% 0% round 28px)" }
          : false
      }
      animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
      transition={{
        duration: 0.8,
        ease: LUX_EASE,
        delay: animate ? i * 0.07 : 0,
      }}
      className={panelClass}
    >
      {child}
    </m.div>
  );

  return (
    <>
      {escenario.etapas.map((etapa, i) =>
        wrap(
          `${escenario.id}-${etapa.paso}`,
          i,
          <PanelEtapa
            etapa={etapa}
            index={i}
            imagen={IMAGENES[(i + escIndex) % IMAGENES.length]}
            fill={fills?.[i]}
          />,
          `Etapa ${i + 1} de ${TOTAL_PANELES}: ${etapa.titulo}`,
        ),
      )}
      {wrap(
        `${escenario.id}-cierre`,
        4,
        <PanelCierre escenario={escenario} />,
        `Etapa ${TOTAL_PANELES} de ${TOTAL_PANELES}: checklist y próximos pasos`,
      )}
    </>
  );
}

function useEtapaFill(progress: MotionValue<number>, i: number) {
  const step = 1 / (TOTAL_PANELES - 1);
  return useTransform(progress, [Math.max(0, (i - 0.5) * step), (i + 0.5) * step], [0, 1]);
}

/* ───────────────────────────── Sección ───────────────────────────── */

export default function HojaDeRutaInteractiva() {
  const reduced = useSafeReducedMotion();
  const lenis = useSmoothScroll();
  const [activeId, setActiveId] = useState<string>(ESCENARIOS[0].id);
  const [activePanel, setActivePanel] = useState(0);
  const escIndex = Math.max(
    0,
    ESCENARIOS.findIndex((e) => e.id === activeId),
  );
  const current = ESCENARIOS[escIndex];

  const wrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [switched, setSwitched] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });
  const progress = useTransform(scrollYProgress, [DWELL, 1 - DWELL], [0, 1]);
  const travel = useMotionValue(0);
  const x = useTransform(
    [progress, travel] as MotionValue<number>[],
    ([p, t]: number[]) => -p * t,
  );

  const fill0 = useEtapaFill(progress, 0);
  const fill1 = useEtapaFill(progress, 1);
  const fill2 = useEtapaFill(progress, 2);
  const fill3 = useEtapaFill(progress, 3);
  const fills = [fill0, fill1, fill2, fill3];

  useMotionValueEvent(progress, "change", (v) => {
    if (reduced) return;
    const idx = Math.min(
      TOTAL_PANELES - 1,
      Math.max(0, Math.round(v * (TOTAL_PANELES - 1))),
    );
    setActivePanel((prev) => (prev === idx ? prev : idx));
  });

  // Mide el recorrido horizontal real: el último panel termina alineado al gutter derecho.
  useEffect(() => {
    if (reduced) return;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;
    const measure = () => {
      travel.set(Math.max(0, track.offsetWidth - viewport.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [reduced, travel]);

  /** Lleva el scroll vertical al punto donde el panel `idx` queda en foco. */
  const scrollToPanel = useCallback(
    (idx: number, immediate = false) => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const top = wrapper.getBoundingClientRect().top + window.scrollY;
      const distance = wrapper.offsetHeight - window.innerHeight;
      const t = DWELL + (1 - 2 * DWELL) * (idx / (TOTAL_PANELES - 1));
      const target = Math.round(top + t * distance);
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.1, immediate });
      } else {
        window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
      }
    },
    [lenis],
  );

  const onSelect = (id: string) => {
    if (id === activeId) return;
    setSwitched(true);
    setActiveId(id);
    track("cta_click", { origen: "hoja_ruta", accion: "escenario", escenario: id });
    if (reduced) {
      carouselRef.current?.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    // Al cambiar de escenario, el recorrido "rebobina" a la etapa 01.
    const wrapper = wrapperRef.current;
    if (wrapper && wrapper.getBoundingClientRect().top < -8) scrollToPanel(0);
  };

  // Foco por teclado sobre un panel fuera de cuadro: llevar el scroll hasta él.
  const onFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const panel = (e.target as HTMLElement).closest<HTMLElement>("[data-panel]");
    if (!panel) return;
    const idx = Number(panel.dataset.panel);
    if (!Number.isNaN(idx) && idx !== activePanel) scrollToPanel(idx);
  };

  const [carouselIdx, setCarouselIdx] = useState(0);
  const onCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    setCarouselIdx(Math.round(p * (TOTAL_PANELES - 1)));
  };

  const shownIdx = reduced ? carouselIdx : activePanel;
  const animatePanels = !reduced && switched;

  const encabezado = (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-8">
        <div className="max-w-2xl">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
              Protocolo operativo
            </span>
          </div>
          <h2
            className="lux-display text-[#161513]"
            style={{ fontSize: "clamp(2.2rem, 4.4vw, 3.6rem)" }}
          >
            Su hoja de ruta{" "}
            <em className="rd-serif text-[#9A783C]">paso a paso.</em>
          </h2>
        </div>
        <p className="max-w-md font-body text-[15px] font-light leading-relaxed text-[#4E4A43]">
          Elija su situación y recorra cada etapa: qué hacemos, qué
          documentación hace falta y en cuánto tiempo, siempre bajo matrícula
          colegiada en Río Negro.
        </p>
      </div>
    </div>
  );

  const contador = (
    <div className="flex items-center gap-4">
      <span
        className="font-display text-[1.6rem] font-light leading-none tabular-nums text-[#161513] lg:text-[2rem]"
      >
        <span className="sr-only">Etapa </span>
        {pad2(shownIdx + 1)}
        <span className="mx-1.5 text-[#9A783C]/70">/</span>
        <span className="text-[#5E584F]">{pad2(TOTAL_PANELES)}</span>
      </span>
    </div>
  );

  const contadorVisual = (
    <span className="font-display text-[1.6rem] font-light leading-none tabular-nums text-[#161513]">
      {pad2(shownIdx + 1)}
      <span className="mx-1.5 text-[#9A783C]/70">/</span>
      <span className="text-[#5E584F]">{pad2(TOTAL_PANELES)}</span>
    </span>
  );

  /* ── Reduced motion: carrusel nativo con snap, sin pin ── */
  if (reduced) {
    return (
      <section
        id="sec-hoja-ruta"
        className="relative border-y border-[#161513]/[0.08] bg-[#F7F4EE] py-16 text-[#161513] lg:py-28"
      >
        <div ref={wrapperRef}>
          {encabezado}
          <div className="mx-auto mt-8 max-w-7xl px-5 sm:px-8 lg:px-12">
            <SelectorEscenarios activeId={activeId} onSelect={onSelect} />
          </div>
          <div
            ref={carouselRef}
            id="hr-panel"
            role="tabpanel"
            aria-labelledby={`hr-tab-${activeId}`}
            onScroll={onCarouselScroll}
            className="mt-6 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 lg:gap-6 lg:scroll-px-[max(48px,calc((100vw-80rem)/2+48px))] lg:px-[max(48px,calc((100vw-80rem)/2+48px))] [&::-webkit-scrollbar]:hidden"
          >
            <Paneles
              escenario={current}
              escIndex={escIndex}
              panelClass="min-h-[440px] w-[82vw] shrink-0 snap-start sm:w-[60vw] lg:w-[42vw] lg:min-h-[560px]"
              animate={false}
            />
          </div>
          <div className="mx-auto mt-4 flex max-w-7xl items-center gap-5 px-5 sm:px-8 lg:px-12">
            {contador}
            <div className="relative h-px flex-1 bg-[#161513]/12">
              <div
                className="absolute inset-y-0 left-0 bg-[#9A783C]"
                style={{ width: `${((shownIdx + 1) / TOTAL_PANELES) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ── Recorrido horizontal anclado al scroll ── */
  return (
    <section
      id="sec-hoja-ruta"
      className="relative border-y border-[#161513]/[0.08] bg-[#F7F4EE] pt-16 text-[#161513] lg:pt-28"
    >
      {encabezado}

      <div
        ref={wrapperRef}
        className="relative mt-6 h-[340svh] lg:mt-10 lg:h-[350svh]"
      >
        <div
          ref={viewportRef}
          className="sticky top-0 flex h-[100svh] flex-col overflow-x-clip pb-[calc(env(safe-area-inset-bottom)+78px)] pt-[90px] lg:pb-[92px] lg:pt-[110px]"
        >
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Etapa ${activePanel + 1} de ${TOTAL_PANELES}`}
          </p>

          {/* Selector + contador */}
          <div className="mx-auto flex w-full max-w-7xl shrink-0 items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
            <SelectorEscenarios activeId={activeId} onSelect={onSelect} />
            <div className="hidden shrink-0 items-center gap-5 lg:flex">
              {contador}
              <div className="relative h-px w-40 overflow-hidden bg-[#161513]/12 xl:w-56">
                <m.div
                  style={{ scaleX: progress }}
                  className="absolute inset-0 origin-left bg-[#9A783C] will-change-transform"
                />
              </div>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 text-[#9A783C]"
              />
            </div>
          </div>

          {/* Track horizontal */}
          <div className="relative mt-4 min-h-0 flex-1 lg:mt-7">
            <m.div
              ref={trackRef}
              id="hr-panel"
              role="tabpanel"
              aria-labelledby={`hr-tab-${activeId}`}
              onFocusCapture={onFocusCapture}
              style={{ x }}
              className="flex h-full w-max gap-3 px-5 will-change-transform sm:gap-5 sm:px-8 lg:gap-6 lg:px-[max(48px,calc((100vw-80rem)/2+48px))]"
            >
              <Paneles
                escenario={current}
                escIndex={escIndex}
                fills={fills}
                panelClass="h-full max-h-[660px] w-[82vw] shrink-0 sm:w-[60vw] lg:w-[42vw]"
                animate={animatePanels}
              />
            </m.div>
          </div>

          {/* Progreso horizontal + contador */}
          <div
            aria-hidden="true"
            className="mx-auto mt-4 flex w-full max-w-7xl shrink-0 items-center gap-5 px-5 sm:px-8 lg:hidden"
          >
            {contadorVisual}
            <div className="relative h-px flex-1 overflow-hidden bg-[#161513]/12">
              <m.div
                style={{ scaleX: progress }}
                className="absolute inset-0 origin-left bg-[#9A783C] will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
