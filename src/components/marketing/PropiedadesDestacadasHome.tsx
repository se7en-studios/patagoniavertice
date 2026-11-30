"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { coverImage } from "@/lib/property-images";
import {
  m,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { ArrowUpRight, MapPin, Maximize2, ShieldCheck, X } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { guardarLeadAltum } from "@/app/actions/leads-altum";
import { LUX_EASE } from "@/lib/animation-config";
import {
  SplitLineReveal,
  HairlineReveal,
  ParallaxImageFrame,
  ScrollLateralGlide,
} from "@/components/ui/LuxuryMotion";
import { GsapApertureReveal } from "@/components/ui/GsapApertureReveal";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";

const tipoLabel: Record<string, string> = {
  venta: "Residencia",
  alquiler: "Locación",
  desarrollo: "Desarrollo",
  lote: "Lote Exclusivo",
  chacra: "Chacra & Campo",
};

export interface PropiedadDestacada {
  id: string;
  titulo: string;
  ciudad: string;
  barrio?: string | null;
  precio?: number | null;
  moneda?: string;
  tipo: string;
  superficie_m2?: number | null;
  imagenes: string[];
  destacado_badge?: string;
  descripcion?: string;
  descripcion_corta?: string;
  servicios?: string[];
}

function formatSuperficie(m2?: number | null): string {
  return m2 ? `${m2.toLocaleString("es-AR")} m²` : "Consultar superficie";
}

const CATEGORIAS_TAB = [
  { id: "todas", label: "Todas" },
  { id: "residencial", label: "Residencias" },
  { id: "lotes", label: "Lotes y desarrollos" },
  { id: "chacras", label: "Chacras" },
];

/** true sólo en desktop (lg+), tras montar: evita mismatch de hidratación. */
function useEsDesktop() {
  const [esDesktop, setEsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setEsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return esDesktop;
}

export default function PropiedadesDestacadasHome({
  propiedades,
}: {
  propiedades: PropiedadDestacada[];
}) {
  const [tabActiva, setTabActiva] = useState("todas");
  const [modoPrivado, setModoPrivado] = useState<"adquirir" | "vender">(
    "adquirir",
  );
  const [quickViewProp, setQuickViewProp] = useState<PropiedadDestacada | null>(
    null,
  );
  const [fotoActivaIdx, setFotoActivaIdx] = useState(0);
  const [cardFotoIdx, setCardFotoIdx] = useState<Record<string, number>>({});

  // Formulario de entrevista / visita privada dentro de Vista Rápida
  const [nombreVisita, setNombreVisita] = useState("");
  const [telefonoVisita, setTelefonoVisita] = useState("");
  const [fechaVisita, setFechaVisita] = useState("");
  const [horaVisita, setHoraVisita] = useState("11:00");
  const [enviandoVisita, setEnviandoVisita] = useState(false);
  const [visitaAgendadaOk, setVisitaAgendadaOk] = useState(false);

  // Comparador de Propiedades (máx 3, estrictamente sin precios)
  const [compararIds, setCompararIds] = useState<string[]>([]);
  const [modalComparador, setModalComparador] = useState(false);

  const reduced = useSafeReducedMotion();
  const esDesktop = useEsDesktop();
  const lateralActivo = esDesktop && !reduced;

  // Carrusel móvil (snap) + indicador de posición
  const gridRef = useRef<HTMLDivElement>(null);
  const carruselRef = useRef<HTMLDivElement>(null);
  const [slideActivo, setSlideActivo] = useState(0);

  const onCarruselScroll = () => {
    const el = carruselRef.current;
    if (!el || esDesktop) return;
    const first = el.firstElementChild as HTMLElement | null;
    if (!first) return;
    const paso = first.offsetWidth + 16;
    const idx = Math.round(el.scrollLeft / paso);
    setSlideActivo((prev) => (prev === idx ? prev : idx));
  };

  // Desktop: deslizamiento lateral ligado al scroll, en damero (izquierda / derecha)
  const { scrollYProgress: gridProgress } = useScroll({
    target: gridRef,
    offset: ["start end", "end 75%"],
  });
  const gridSmooth = useSpring(gridProgress, {
    stiffness: 80,
    damping: 24,
    mass: 0.5,
  });
  const xIzq0 = useTransform(gridSmooth, [0, 0.42], [-96, 0]);
  const xDer0 = useTransform(gridSmooth, [0, 0.42], [96, 0]);
  const xIzq1 = useTransform(gridSmooth, [0.4, 0.9], [-96, 0]);
  const xDer1 = useTransform(gridSmooth, [0.4, 0.9], [96, 0]);

  const cambiarTab = (id: string) => {
    setTabActiva(id);
    setSlideActivo(0);
    carruselRef.current?.scrollTo({ left: 0 });
  };

  // Estrictamente las propiedades publicadas desde el panel admin (sin fallback demo)
  const listaBase = useMemo(() => {
    return Array.isArray(propiedades) ? propiedades : [];
  }, [propiedades]);

  const listaFiltrada = useMemo(() => {
    let result = listaBase;
    if (tabActiva === "residencial") {
      result = listaBase.filter(
        (p) => p.tipo === "venta" || p.tipo === "alquiler",
      );
    } else if (tabActiva === "lotes") {
      result = listaBase.filter(
        (p) => p.tipo === "lote" || p.tipo === "desarrollo",
      );
    } else if (tabActiva === "chacras") {
      result = listaBase.filter((p) => p.tipo === "chacra");
    }
    return result.slice(0, 6);
  }, [listaBase, tabActiva]);

  const propiedadesComparadas = useMemo(
    () => listaBase.filter((p) => compararIds.includes(p.id)),
    [listaBase, compararIds],
  );

  const toggleComparar = (id: string) => {
    setCompararIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const abrirQuickView = (prop: PropiedadDestacada) => {
    setQuickViewProp(prop);
    setFotoActivaIdx(0);
    setVisitaAgendadaOk(false);
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mx", `${x}px`);
    e.currentTarget.style.setProperty("--my", `${y}px`);
  };

  const handleAgendarDesdeQuickView = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickViewProp || !nombreVisita.trim() || !telefonoVisita.trim())
      return;
    setEnviandoVisita(true);

    await guardarLeadAltum({
      nombre: nombreVisita.trim(),
      telefono: telefonoVisita.trim(),
      tipo_consulta:
        quickViewProp.tipo === "lote" || quickViewProp.tipo === "desarrollo"
          ? "inversion"
          : "venta",
      origen: "quick-view-propiedad",
      mensaje: `Consulta privada para "${quickViewProp.titulo}" (${quickViewProp.ciudad}).${
        fechaVisita
          ? ` Fecha solicitada: ${fechaVisita} (${horaVisita} hs).`
          : ""
      }`,
      detalle: {
        propiedad: quickViewProp.titulo,
        localidad: quickViewProp.ciudad,
        ...(fechaVisita
          ? { fecha_visita: fechaVisita, hora_visita: horaVisita }
          : {}),
      },
    });
    setEnviandoVisita(false);
    setVisitaAgendadaOk(true);

    const waText = `Hola Estela (ALTUM SCI), solicito información y valor privado de la propiedad *${quickViewProp.titulo}* (${quickViewProp.ciudad}).${
      fechaVisita
        ? `\nMe gustaría coordinar una visita privada el día ${fechaVisita} a las ${horaVisita} hs.`
        : ""
    }\nMi nombre es ${nombreVisita.trim()}.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const imprimirFichaPropiedad = (p: PropiedadDestacada) => {
    const win = window.open("", "_blank", "width=860,height=920");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <title>Dossier Privado · ${p.titulo} | ALTUM SCI</title>
        <style>
          body { font-family: Georgia, serif; color: #0B111E; margin: 0; padding: 42px; background: #fff; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #C9A85C; padding-bottom: 18px; margin-bottom: 28px; }
          .brand { font-size: 22px; letter-spacing: 0.16em; color: #0B111E; }
          .sub { font-family: system-ui, sans-serif; font-size: 10px; color: #8E743D; text-transform: uppercase; letter-spacing: 0.2em; margin-top: 4px; }
          .badge { display: inline-block; font-family: system-ui, sans-serif; border: 1px solid #C9A85C; color: #8E743D; padding: 5px 12px; border-radius: 99px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.16em; }
          h1 { font-size: 30px; font-weight: 400; margin: 16px 0 8px; color: #0B111E; }
          .loc { font-family: system-ui, sans-serif; font-size: 13px; color: #54504A; margin-bottom: 24px; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 24px 0; }
          .box { border: 1px solid #E5DFD5; border-radius: 12px; padding: 16px; background: #FAF8F4; }
          .box-label { font-family: system-ui, sans-serif; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.16em; color: #78736A; }
          .box-val { font-size: 18px; color: #0B111E; margin-top: 6px; }
          .desc { font-family: system-ui, sans-serif; font-size: 14px; line-height: 1.75; color: #333; margin: 24px 0; }
          .footer { font-family: system-ui, sans-serif; margin-top: 42px; padding-top: 18px; border-top: 1px solid #E5DFD5; font-size: 11px; color: #666; display: flex; justify-content: space-between; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">ALTUM SCI</div>
            <div class="sub">Servicios & Consultoría Inmobiliaria · Provincia de Río Negro</div>
          </div>
          <div style="text-align:right; font-family: system-ui, sans-serif;">
            <div style="font-weight:600;font-size:13px;">Estela Mari Rojas</div>
            <div style="font-size:11px;color:#8E743D;">Martillera & Corredora Pública · Mat. 35 RP 2026</div>
            <div style="font-size:11px;color:#555;">WhatsApp: +54 9 299 609-5742</div>
          </div>
        </div>
        <span class="badge">${tipoLabel[p.tipo] ?? p.tipo}</span>
        <h1>${p.titulo}</h1>
        <div class="loc">${p.barrio ? `${p.barrio} · ` : ""}${p.ciudad}, Provincia de Río Negro</div>
        <div class="grid">
          <div class="box">
            <div class="box-label">Condición Comercial</div>
            <div class="box-val">Valor Privado</div>
          </div>
          <div class="box">
            <div class="box-label">Superficie</div>
            <div class="box-val">${formatSuperficie(p.superficie_m2)}</div>
          </div>
          <div class="box">
            <div class="box-label">Jurisdicción</div>
            <div class="box-val">Río Negro</div>
          </div>
        </div>
        <p class="desc">${
          p.descripcion_corta ||
          p.descripcion ||
          "Propiedad seleccionada con títulos auditados, documentación verificada y acompañamiento integral hasta la escrituración."
        }</p>
        <div class="footer">
          <span>ALTUM SCI · Provincia de Río Negro, Patagonia Argentina</span>
          <span>Dossier confidencial · Emitido el ${new Date().toLocaleDateString("es-AR")}</span>
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <section
      className="py-14 lg:py-24 relative overflow-hidden bg-[#F7F4EE] text-[#161513] border-y border-[#161513]/[0.08]"
      id="propiedades-destacadas"
    >
      {/* Luz ambiental cálida sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(820px circle at 85% 10%, rgba(154,120,60,0.08), transparent 60%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Cabecera editorial */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8 mb-7 lg:mb-12 pb-6 lg:pb-8 border-b border-[#161513]/[0.1]">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2 lg:mb-4">
              <m.div
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: LUX_EASE }}
                className="flex items-center gap-3"
              >
                <span className="h-px w-8 bg-[#9A783C]" />
                <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
                  Cartera seleccionada
                </span>
              </m.div>
              {listaBase.length > 0 && (
                <Link
                  href="/proyectos"
                  className="lg:hidden inline-flex items-center gap-1.5 min-h-[44px] font-body text-[11px] font-medium uppercase tracking-[0.18em] text-[#161513] hover:text-[#7D5E29]"
                >
                  Ver todo
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9A783C]" />
                </Link>
              )}
            </div>

            <h2
              className="lux-display text-[#161513]"
              style={{
                fontSize: "clamp(2.15rem, 4.4vw, 3.85rem)",
              }}
            >
              <SplitLineReveal>
                Propiedades de{" "}
                <em className="rd-serif text-[#9A783C]">colección privada</em>
              </SplitLineReveal>
            </h2>

            <p className="font-body text-[#4E4A43] text-[15px] lg:text-base max-w-xl mt-3 lg:mt-4 font-normal leading-relaxed">
              Activos verificados en Río Negro. Valores y carpetas técnicas,
              sólo bajo consulta directa.
            </p>
          </div>

          <div className="hidden lg:flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {compararIds.length > 0 && (
              <button
                type="button"
                onClick={() => setModalComparador(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#9A783C]/45 bg-[#9A783C]/10 text-[#7D5E29] px-5 py-2.5 font-body text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#161513] hover:border-[#161513] hover:text-[#F7F4EE] transition-colors duration-400"
              >
                <span>Comparar ({compararIds.length})</span>
              </button>
            )}
            <Link
              href="/proyectos"
              className="lux-btn lux-btn-outline-light !h-11 !pl-6 !pr-2"
            >
              <span className="rd-roll">
                <span>Catálogo completo</span>
                <span aria-hidden="true">Catálogo completo</span>
              </span>
              <span className="rd-btn__icon !w-7 !h-7">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        {/* Contenido: Cartera Real del Admin o Estado Vacío Privado */}
        <div ref={gridRef}>
          {listaBase.length > 0 ? (
            <>
              {/* Tabs con subrayado bronce animado (fila deslizable en móvil) */}
              <div className="flex items-center justify-between gap-4 mb-6 lg:mb-10 border-b border-[#161513]/[0.09]">
                <div
                  role="tablist"
                  aria-label="Filtrar cartera"
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                    e.preventDefault();
                    const ids = CATEGORIAS_TAB.map((t) => t.id);
                    const cur = ids.indexOf(tabActiva);
                    const next =
                      ids[
                        (cur + (e.key === "ArrowRight" ? 1 : -1) + ids.length) %
                          ids.length
                      ];
                    cambiarTab(next);
                    document.getElementById(`prop-tab-${next}`)?.focus();
                  }}
                  className="flex flex-nowrap items-center gap-6 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {CATEGORIAS_TAB.map((tab) => {
                    const isTabActive = tabActiva === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`prop-tab-${tab.id}`}
                        aria-selected={isTabActive}
                        aria-controls="prop-tabpanel"
                        tabIndex={isTabActive ? 0 : -1}
                        onClick={() => cambiarTab(tab.id)}
                        className={`relative shrink-0 whitespace-nowrap min-h-[44px] py-3 font-body text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-400 ${
                          isTabActive
                            ? "text-[#7D5E29]"
                            : "text-[#5E584F] hover:text-[#161513]"
                        }`}
                      >
                        <span>{tab.label}</span>
                        {isTabActive && (
                          <m.span
                            layoutId="prop-tab-hairline"
                            className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#9A783C]"
                            transition={{
                              duration: 0.55,
                              ease: LUX_EASE,
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#5E584F] hidden md:inline-block shrink-0">
                  {listaFiltrada.length}{" "}
                  {listaFiltrada.length === 1
                    ? "propiedad publicada"
                    : "propiedades publicadas"}
                </span>
              </div>

              <div
                role="tabpanel"
                id="prop-tabpanel"
                aria-labelledby={`prop-tab-${tabActiva}`}
              >
              {listaFiltrada.length > 0 ? (
                <div>
                  <m.div
                    ref={carruselRef}
                    layoutScroll
                    onScroll={onCarruselScroll}
                    className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-6 px-6 scroll-px-6 sm:-mx-8 sm:px-8 sm:scroll-px-8 md:mx-0 md:px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    <AnimatePresence mode="popLayout">
                      {listaFiltrada.map((p, idx) => {
                        const isComparando = compararIds.includes(p.id);
                        const detailHref = `/proyectos/${p.id}`;
                        const fotosCard =
                          p.imagenes && p.imagenes.length > 0
                            ? p.imagenes
                            : [coverImage(p.imagenes)];
                        const currentCardIdx = cardFotoIdx[p.id] ?? 0;
                        const currentCardSrc =
                          fotosCard[currentCardIdx % fotosCard.length] ||
                          coverImage(p.imagenes);
                        // Damero lateral en desktop: las tarjetas entran alternando desde izquierda y derecha
                        const fila = Math.floor(idx / 3) > 0 ? 1 : 0;
                        const desdeIzquierda = (idx + fila) % 2 === 0;
                        const xLateral = lateralActivo
                          ? fila === 0
                            ? desdeIzquierda
                              ? xIzq0
                              : xDer0
                            : desdeIzquierda
                              ? xIzq1
                              : xDer1
                          : undefined;

                        return (
                          <m.article
                            layout
                            key={p.id}
                            initial={
                              reduced
                                ? false
                                : { opacity: 0, y: 24, scale: 0.99 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{
                              duration: 0.75,
                              delay: reduced ? 0 : (idx % 3) * 0.09,
                              ease: LUX_EASE,
                            }}
                            style={xLateral ? { x: xLateral } : undefined}
                            onMouseMove={handleCardMouseMove}
                            className={`group relative flex flex-col shrink-0 w-[84vw] max-w-[380px] md:max-w-none md:w-auto snap-center rounded-3xl lux-light-surface lux-light-surface-hover overflow-hidden ${
                              xLateral ? "will-change-transform" : ""
                            }`}
                          >
                            {/* Brillo especular cálido sutil */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                              style={{
                                background:
                                  "radial-gradient(420px circle at var(--mx,50%) var(--my,30%), rgba(154,120,60,0.08), transparent 65%)",
                              }}
                            />

                            {/* Fotografía Editorial */}
                            <div
                              data-cursor="VER DOSSIER"
                              className="relative aspect-[4/3] md:aspect-[16/11] overflow-hidden bg-[#EAE3D6]"
                            >
                              <Image
                                src={currentCardSrc}
                                alt={p.titulo}
                                fill
                                sizes="(max-width: 768px) 84vw, (max-width: 1200px) 50vw, 33vw"
                                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.06] cursor-pointer"
                                onClick={() => abrirQuickView(p)}
                              />

                              {/* Controles de Carrusel Inline */}
                              {fotosCard.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    aria-label="Foto anterior"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCardFotoIdx((prev) => ({
                                        ...prev,
                                        [p.id]:
                                          ((prev[p.id] ?? 0) -
                                            1 +
                                            fotosCard.length) %
                                          fotosCard.length,
                                      }));
                                    }}
                                    className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#FCFBF8]/90 backdrop-blur-md hover:bg-[#161513] hover:text-[#F7F4EE] text-[#161513] items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-all duration-400 border border-[#161513]/10"
                                  >
                                    ‹
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Siguiente foto"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCardFotoIdx((prev) => ({
                                        ...prev,
                                        [p.id]:
                                          ((prev[p.id] ?? 0) + 1) %
                                          fotosCard.length,
                                      }));
                                    }}
                                    className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#FCFBF8]/90 backdrop-blur-md hover:bg-[#161513] hover:text-[#F7F4EE] text-[#161513] items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-all duration-400 border border-[#161513]/10"
                                  >
                                    ›
                                  </button>
                                  <div className="hidden md:flex absolute top-4 left-1/2 -translate-x-1/2 z-20 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FCFBF8]/85 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                                    {fotosCard.map((_, dotIdx) => (
                                      <span
                                        key={dotIdx}
                                        className={`block h-1 rounded-full transition-all duration-300 ${
                                          dotIdx ===
                                          currentCardIdx % fotosCard.length
                                            ? "w-4 bg-[#9A783C]"
                                            : "w-1 bg-[#161513]/30"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}

                              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#161513]/75 via-[#161513]/20 to-transparent pointer-events-none" />

                              {/* Tipología */}
                              <div className="absolute top-4 left-4">
                                <span className="font-body text-[9.5px] font-medium uppercase tracking-[0.22em] rounded-full bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] text-[#161513] px-3.5 py-1.5 shadow-sm">
                                  {tipoLabel[p.tipo] ?? p.tipo}
                                </span>
                              </div>

                              {/* Comparar */}
                              <button
                                type="button"
                                onClick={() => toggleComparar(p.id)}
                                className={`hidden md:block absolute top-4 right-4 font-body text-[9.5px] uppercase tracking-[0.18em] rounded-full px-3 py-1.5 backdrop-blur-md transition-all duration-400 ${
                                  isComparando
                                    ? "bg-[#161513] text-[#F7F4EE] font-medium"
                                    : "bg-[#FCFBF8]/90 text-[#161513]/85 border border-[#161513]/[0.08] hover:border-[#9A783C] hover:text-[#7D5E29]"
                                }`}
                              >
                                {isComparando ? "✓ En lista" : "+ Comparar"}
                              </button>

                              {/* Ubicación & Condición Privada (sin precio) */}
                              <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between gap-2 pointer-events-none">
                                <span className="inline-flex items-center gap-1.5 font-body text-xs text-[#FCFBF8]">
                                  <MapPin className="w-3.5 h-3.5 text-[#DFC27D]" />
                                  {p.ciudad.split(",")[0]}
                                </span>
                                <span className="font-display italic text-sm text-[#DFC27D]">
                                  Valor privado
                                </span>
                              </div>
                            </div>

                            {/* Cuerpo Editorial */}
                            <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between bg-[#FCFBF8]">
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-body text-[#5E584F]">
                                  <span className="truncate uppercase tracking-[0.16em]">
                                    {p.barrio ? p.barrio : "Río Negro"}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#7D5E29] font-medium shrink-0">
                                    <Maximize2 className="w-3 h-3" />
                                    {formatSuperficie(p.superficie_m2)}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => abrirQuickView(p)}
                                  className="text-left w-full"
                                >
                                  <h3 className="font-display text-[#161513] text-[1.4rem] sm:text-2xl leading-snug group-hover:text-[#9A783C] transition-colors duration-500 mb-4 sm:mb-6 line-clamp-2">
                                    {p.titulo}
                                  </h3>
                                </button>
                              </div>

                              <div className="flex items-center gap-2.5 pt-4 border-t border-[#161513]/[0.09]">
                                <button
                                  type="button"
                                  onClick={() => abrirQuickView(p)}
                                  className="lux-btn lux-btn-ink flex-1 justify-between !h-11 md:!h-10 !pl-5 !pr-1.5 !text-[10px]"
                                >
                                  <span className="rd-roll">
                                    <span>Vista privada</span>
                                    <span aria-hidden="true">
                                      Vista privada
                                    </span>
                                  </span>
                                  <span className="rd-btn__icon !w-7 !h-7">
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </span>
                                </button>

                                <Link
                                  href={detailHref}
                                  className="inline-flex items-center justify-center px-4 h-11 md:h-10 rounded-full border border-[#161513]/[0.15] text-[#4E4A43] hover:text-[#7D5E29] hover:border-[#9A783C] font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-400"
                                >
                                  Dossier
                                </Link>
                              </div>
                            </div>
                          </m.article>
                        );
                      })}
                    </AnimatePresence>
                  </m.div>

                  {/* Indicador de posición del carrusel (sólo móvil) */}
                  {listaFiltrada.length > 1 && (
                    <div className="md:hidden mt-5 flex items-center justify-between gap-4">
                      <div
                        className="flex items-center gap-1.5"
                        aria-hidden="true"
                      >
                        {listaFiltrada.map((p, i) => (
                          <span
                            key={p.id}
                            className={`block h-[3px] rounded-full transition-all duration-500 ${
                              i === slideActivo
                                ? "w-7 bg-[#9A783C]"
                                : "w-2.5 bg-[#161513]/20"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-body text-[11px] tabular-nums tracking-[0.18em] text-[#5E584F]">
                        <span className="text-[#161513] font-medium">
                          {String(slideActivo + 1).padStart(2, "0")}
                        </span>{" "}
                        / {String(listaFiltrada.length).padStart(2, "0")}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="lux-light-surface rounded-3xl p-8 sm:p-12 text-center space-y-4">
                  <p className="font-display text-xl sm:text-2xl text-[#161513]">
                    No hay propiedades publicadas en esta categoría.
                  </p>
                  <button
                    type="button"
                    onClick={() => cambiarTab("todas")}
                    className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-[#161513]/20 px-6 py-2.5 font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors duration-400"
                  >
                    Ver toda la cartera
                  </button>
                </div>
              )}
              </div>
            </>
          ) : (
            /* Estado Cartera Privada / Off-Market (cuando aún no se publicaron propiedades en el Admin) */
            <div className="lux-light-surface rounded-3xl p-4 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-10 lg:gap-12 items-center overflow-hidden">
              <ScrollLateralGlide
                direction="left"
                distance={46}
                className="order-2 lg:order-1 lg:col-span-6 px-1 pb-1 sm:p-0"
              >
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
                      Cartera off-market
                    </span>

                    {/* Selector interactivo de perfil privado */}
                    <div className="inline-flex p-1 rounded-full bg-[#EFEAE0] border border-[#161513]/[0.09]">
                      {(
                        [
                          { id: "adquirir", label: "Compro" },
                          { id: "vender", label: "Vendo" },
                        ] as const
                      ).map((modo) => (
                        <button
                          key={modo.id}
                          type="button"
                          aria-pressed={modoPrivado === modo.id}
                          onClick={() => setModoPrivado(modo.id)}
                          className={`relative min-h-[40px] px-5 rounded-full font-body text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-400 ${
                            modoPrivado === modo.id
                              ? "text-[#F7F4EE] font-medium"
                              : "text-[#4E4A43] hover:text-[#161513]"
                          }`}
                        >
                          {modoPrivado === modo.id && (
                            <m.span
                              layoutId="cartera-modo-pill"
                              className="absolute inset-0 rounded-full bg-[#161513]"
                              transition={{ duration: 0.5, ease: LUX_EASE }}
                            />
                          )}
                          <span className="relative z-10">{modo.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={modoPrivado}
                      initial={{
                        opacity: 0,
                        x: modoPrivado === "vender" ? 14 : -14,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{
                        opacity: 0,
                        x: modoPrivado === "vender" ? -10 : 10,
                      }}
                      transition={{ duration: 0.45, ease: LUX_EASE }}
                      className="space-y-3 sm:space-y-4"
                    >
                      <h3 className="lux-display text-[1.85rem] leading-[1.08] sm:text-4xl text-[#161513]">
                        {modoPrivado === "adquirir" ? (
                          <>
                            Lo mejor no siempre{" "}
                            <em className="rd-serif text-[#9A783C]">
                              está publicado.
                            </em>
                          </>
                        ) : (
                          <>
                            Venda con{" "}
                            <em className="rd-serif text-[#9A783C]">
                              discreción absoluta.
                            </em>
                          </>
                        )}
                      </h3>

                      <p className="font-body text-[15px] sm:text-base text-[#4E4A43] leading-relaxed max-w-xl font-normal">
                        {modoPrivado === "adquirir"
                          ? "Residencias, chacras y lotes de categoría en Río Negro que se presentan en forma privada, sólo a compradores calificados."
                          : "Presentamos su propiedad sin exponerla en portales: auditoría previa, valuación confidencial y compradores calificados."}
                      </p>
                    </m.div>
                  </AnimatePresence>

                  <HairlineReveal variant="light" className="hidden sm:block" />

                  <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4">
                    <MagneticPull strength={0.18} className="w-full sm:w-auto">
                      <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                          modoPrivado === "adquirir"
                            ? "Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en cartera privada en la Provincia de Río Negro."
                            : "Hola Estela (ALTUM SCI), deseo conversar de manera confidencial sobre la representación de venta de mi propiedad en Río Negro.",
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lux-btn lux-btn-ink w-full sm:w-auto justify-between !h-12 !pl-6 !pr-2"
                      >
                        <span className="rd-roll">
                          <span>
                            {modoPrivado === "adquirir"
                              ? "Solicitar cartera privada"
                              : "Representar mi propiedad"}
                          </span>
                          <span aria-hidden="true">
                            {modoPrivado === "adquirir"
                              ? "Solicitar cartera privada"
                              : "Representar mi propiedad"}
                          </span>
                        </span>
                        <span className="rd-btn__icon !w-8 !h-8">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </a>
                    </MagneticPull>
                    <Link
                      href="/contacto"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:h-12 sm:rounded-full sm:border sm:border-[#161513]/[0.16] sm:hover:border-[#9A783C] sm:px-6 font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:text-[#7D5E29] sm:bg-[#FCFBF8] transition-colors duration-400"
                    >
                      Enviar requerimiento
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#9A783C] sm:hidden" />
                    </Link>
                  </div>
                </div>
              </ScrollLateralGlide>

              <div className="order-1 lg:order-2 lg:col-span-6">
                <div className="relative">
                  {/* Marco arquitectónico desplazado */}
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute -inset-2.5 rounded-3xl border border-[#9A783C]/25 pointer-events-none"
                  />
                  <GsapApertureReveal direction="right">
                    <KineticCard3D maxTilt={3.5} className="rounded-2xl">
                      <ParallaxImageFrame
                        className="aspect-[16/9] sm:aspect-[16/11] rounded-2xl border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.22)]"
                        intensity={16}
                        horizontalShift={16}
                      >
                        <Image
                          src="/luxury/cipolletti-villa.jpg"
                          alt="Residencia contemporánea de alta gama en Río Negro"
                          fill
                          sizes="(max-width: 1024px) 92vw, 620px"
                          className="object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 sm:h-28 bg-gradient-to-t from-[#161513]/80 via-[#161513]/25 to-transparent" />
                        <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex items-center justify-between gap-3 text-xs font-body text-[#FCFBF8]">
                          <span className="inline-flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#DFC27D] shrink-0" />
                            <span className="hidden sm:inline">
                              Auditoría colegiada · Mat. 35 RP 2026
                            </span>
                            <span className="sm:hidden">Títulos auditados</span>
                          </span>
                          <span className="font-editorial italic text-[#DFC27D] text-base">
                            Valor privado
                          </span>
                        </div>
                      </ParallaxImageFrame>
                    </KineticCard3D>
                  </GsapApertureReveal>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Barra Flotante de Comparación */}
      <AnimatePresence>
        {compararIds.length > 0 && (
          <m.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.45, ease: LUX_EASE }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-2xl rounded-2xl bg-[#FCFBF8]/95 border border-[#161513]/[0.14] px-4 py-3 text-[#161513] shadow-[0_24px_60px_-18px_rgba(22,21,19,0.28)] backdrop-blur-2xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 overflow-x-auto">
              <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#7D5E29] shrink-0">
                Selección ({compararIds.length}/3)
              </span>
              <div className="flex items-center gap-1.5">
                {propiedadesComparadas.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFEAE0] border border-[#161513]/[0.08] text-[11px] font-body truncate max-w-[150px]"
                  >
                    <span className="truncate">{item.titulo}</span>
                    <button
                      type="button"
                      onClick={() => toggleComparar(item.id)}
                      className="text-[#5E584F] hover:text-[#161513]"
                      aria-label="Quitar"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCompararIds([])}
                className="text-[10px] font-body uppercase tracking-[0.18em] text-[#5E584F] hover:text-[#161513] px-2 py-1"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setModalComparador(true)}
                className="px-4 py-2 rounded-full bg-[#161513] text-[#F7F4EE] font-body text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#9A783C] transition-colors"
              >
                Comparar →
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Modal de Vista Privada (Quick-View + Agendar Visita + Dossier PDF sin precios) */}
      <AnimatePresence>
        {quickViewProp && (
          <m.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/55 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setQuickViewProp(null)}
          >
            <m.div
              className="w-full max-w-4xl rounded-3xl bg-[#FCFBF8] border border-[#161513]/[0.12] overflow-hidden shadow-[0_40px_100px_-20px_rgba(22,21,19,0.35)] text-[#161513] my-auto max-h-[92vh] overflow-y-auto"
              initial={{ scale: 0.96, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 14 }}
              transition={{ duration: 0.45, ease: LUX_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Columna Izquierda: Galería */}
                <div className="lg:col-span-6 bg-[#F4F0E8] p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#161513]/[0.09]">
                  <div>
                    <div className="relative aspect-[16/11] rounded-2xl overflow-hidden bg-[#EAE3D6] mb-3.5 border border-[#161513]/[0.08]">
                      <Image
                        src={
                          quickViewProp.imagenes?.[fotoActivaIdx] ||
                          coverImage(quickViewProp.imagenes)
                        }
                        alt={quickViewProp.titulo}
                        fill
                        sizes="(max-width: 1024px) 100vw, 450px"
                        className="object-cover"
                      />
                      <div className="absolute top-3.5 left-3.5">
                        <span className="font-body text-[9.5px] font-medium uppercase tracking-[0.2em] rounded-full bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] text-[#161513] px-3 py-1 shadow-sm">
                          {tipoLabel[quickViewProp.tipo] ?? quickViewProp.tipo}
                        </span>
                      </div>
                    </div>

                    {quickViewProp.imagenes &&
                      quickViewProp.imagenes.length > 1 && (
                        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
                          {quickViewProp.imagenes.map((imgUrl, i) => (
                            <button
                              key={imgUrl + i}
                              type="button"
                              onClick={() => setFotoActivaIdx(i)}
                              className={`relative h-14 w-20 shrink-0 rounded-xl overflow-hidden border transition-all duration-300 ${
                                fotoActivaIdx === i
                                  ? "border-[#9A783C] opacity-100"
                                  : "border-[#161513]/15 opacity-55 hover:opacity-90"
                              }`}
                            >
                              <Image
                                src={imgUrl}
                                alt=""
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="rounded-2xl bg-[#FCFBF8] border border-[#161513]/[0.08] p-4">
                        <span className="block font-body text-[9.5px] uppercase tracking-[0.2em] text-[#5E584F]">
                          Condición
                        </span>
                        <span className="block font-display italic text-xl text-[#7D5E29] mt-1">
                          Valor privado
                        </span>
                      </div>
                      <div className="rounded-2xl bg-[#FCFBF8] border border-[#161513]/[0.08] p-4">
                        <span className="block font-body text-[9.5px] uppercase tracking-[0.2em] text-[#5E584F]">
                          Superficie
                        </span>
                        <span className="block font-display text-xl text-[#161513] mt-1">
                          {formatSuperficie(quickViewProp.superficie_m2)}
                        </span>
                      </div>
                    </div>

                    {quickViewProp.servicios &&
                      quickViewProp.servicios.length > 0 && (
                        <div className="space-y-2 mb-5">
                          <span className="block font-body text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#7D5E29]">
                            Atributos Destacados
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {quickViewProp.servicios.map((srv) => (
                              <div
                                key={srv}
                                className="flex items-center gap-2 text-xs font-body text-[#4E4A43]"
                              >
                                <span className="text-[#7D5E29]">✦</span>
                                <span>{srv}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>

                  <div className="flex items-center gap-2.5 pt-4 border-t border-[#161513]/[0.09]">
                    <button
                      type="button"
                      onClick={() => imprimirFichaPropiedad(quickViewProp)}
                      className="flex-1 py-2.5 px-4 rounded-full border border-[#161513]/[0.16] hover:border-[#9A783C] text-[#161513] hover:text-[#7D5E29] bg-[#FCFBF8] font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors"
                    >
                      Dossier PDF
                    </button>
                    <Link
                      href={`/proyectos/${quickViewProp.id}`}
                      className="flex-1 py-2.5 px-4 rounded-full bg-[#161513] hover:bg-[#9A783C] text-[#F7F4EE] text-center font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors"
                    >
                      Abrir Ficha →
                    </Link>
                  </div>
                </div>

                {/* Columna Derecha: Descripción + Consulta Privada */}
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-[#FCFBF8]">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#7D5E29] block mb-1.5">
                          {quickViewProp.barrio
                            ? `${quickViewProp.barrio} · `
                            : ""}
                          {quickViewProp.ciudad}, Río Negro
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl text-[#161513] leading-snug">
                          {quickViewProp.titulo}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuickViewProp(null)}
                        aria-label="Cerrar vista rápida"
                        className="w-8 h-8 rounded-full bg-[#EFEAE0] hover:bg-[#E5DDD0] flex items-center justify-center text-[#161513] shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="font-body text-sm text-[#4E4A43] leading-relaxed mb-6 font-normal">
                      {quickViewProp.descripcion_corta ||
                        quickViewProp.descripcion ||
                        "Propiedad seleccionada con auditoría dominial completa y supervisión directa de la Martillera Colegiada Estela Mari Rojas (Mat. 35 RP 2026)."}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#161513]/[0.09]">
                    {visitaAgendadaOk ? (
                      <div className="p-5 rounded-2xl bg-[#EFEAE0] border border-[#9A783C]/30 text-center space-y-2">
                        <p className="font-display text-xl text-[#7D5E29]">
                          Consulta registrada
                        </p>
                        <p className="font-body text-xs text-[#4E4A43] leading-relaxed">
                          Abrimos una conversación directa con Estela Mari Rojas
                          para compartirle el valor privado y coordinar su
                          visita.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleAgendarDesdeQuickView}
                        className="space-y-3"
                      >
                        <span className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#7D5E29]">
                          Consultar Valor Privado o Coordinar Visita
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            required
                            value={nombreVisita}
                            onChange={(e) => setNombreVisita(e.target.value)}
                            placeholder="Nombre y Apellido *"
                            className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.12] px-3.5 py-2.5 text-xs font-body text-[#161513] placeholder:text-[#5E584F] focus:border-[#9A783C] focus:outline-none"
                          />
                          <input
                            type="tel"
                            required
                            value={telefonoVisita}
                            onChange={(e) => setTelefonoVisita(e.target.value)}
                            placeholder="WhatsApp *"
                            className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.12] px-3.5 py-2.5 text-xs font-body text-[#161513] placeholder:text-[#5E584F] focus:border-[#9A783C] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="date"
                            value={fechaVisita}
                            onChange={(e) => setFechaVisita(e.target.value)}
                            className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.12] px-3.5 py-2.5 text-xs font-body text-[#161513] focus:border-[#9A783C] focus:outline-none"
                          />
                          <select
                            value={horaVisita}
                            onChange={(e) => setHoraVisita(e.target.value)}
                            className="w-full rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.12] px-3.5 py-2.5 text-xs font-body text-[#161513] focus:border-[#9A783C] focus:outline-none"
                          >
                            <option value="10:00">10:00 hs</option>
                            <option value="11:30">11:30 hs</option>
                            <option value="15:00">15:00 hs</option>
                            <option value="17:00">17:00 hs</option>
                          </select>
                        </div>

                        <button
                          type="submit"
                          disabled={enviandoVisita}
                          className="btn-shimmer-ink w-full py-3.5 px-6 rounded-full text-[#F7F4EE] font-body text-[11px] font-medium uppercase tracking-[0.22em] disabled:opacity-60"
                        >
                          {enviandoVisita
                            ? "Enviando solicitud..."
                            : "Solicitar Valor y Visita Privada"}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Modal Comparador (sin columnas de precio) */}
      <AnimatePresence>
        {modalComparador && propiedadesComparadas.length > 0 && (
          <m.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/55 backdrop-blur-md p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalComparador(false)}
          >
            <m.div
              className="w-full max-w-4xl rounded-3xl bg-[#FCFBF8] border border-[#161513]/[0.12] p-6 sm:p-8 shadow-2xl text-[#161513] max-h-[88vh] overflow-auto"
              initial={{ scale: 0.96, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 16 }}
              transition={{ duration: 0.4, ease: LUX_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#161513]/[0.1]">
                <div>
                  <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
                    Comparativa Privada
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#161513] mt-1">
                    Propiedades seleccionadas
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalComparador(false)}
                  aria-label="Cerrar comparador"
                  className="w-9 h-9 rounded-full bg-[#EFEAE0] hover:bg-[#E5DDD0] flex items-center justify-center text-[#161513]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left font-body text-sm">
                  <thead>
                    <tr className="border-b border-[#161513]/[0.1]">
                      <th className="py-3 pr-4 text-[10px] uppercase tracking-[0.2em] text-[#5E584F] font-medium">
                        Atributo
                      </th>
                      {propiedadesComparadas.map((p) => (
                        <th
                          key={p.id}
                          className="py-3 px-4 font-display text-lg font-normal text-[#161513]"
                        >
                          <Link
                            href={`/proyectos/${p.id}`}
                            className="hover:text-[#7D5E29] transition-colors"
                          >
                            {p.titulo}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#161513]/[0.08]">
                    <tr>
                      <td className="py-3.5 pr-4 text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
                        Condición
                      </td>
                      {propiedadesComparadas.map((p) => (
                        <td
                          key={p.id}
                          className="py-3.5 px-4 font-display italic text-[#7D5E29]"
                        >
                          Valor privado
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
                        Localidad
                      </td>
                      {propiedadesComparadas.map((p) => (
                        <td key={p.id} className="py-3.5 px-4 text-[#4E4A43]">
                          {p.ciudad}
                          {p.barrio ? ` · ${p.barrio}` : ""}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
                        Tipología
                      </td>
                      {propiedadesComparadas.map((p) => (
                        <td key={p.id} className="py-3.5 px-4 text-[#4E4A43]">
                          {tipoLabel[p.tipo] ?? p.tipo}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
                        Superficie
                      </td>
                      {propiedadesComparadas.map((p) => (
                        <td key={p.id} className="py-3.5 px-4 text-[#4E4A43]">
                          {formatSuperficie(p.superficie_m2)}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
