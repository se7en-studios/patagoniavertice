"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { coverImage } from "@/lib/property-images";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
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
  { id: "todas", label: "Toda la Cartera" },
  { id: "residencial", label: "Residencias & Casas" },
  { id: "lotes", label: "Lotes & Desarrollos" },
  { id: "chacras", label: "Chacras & Campos" },
];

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

  const reduced = useReducedMotion();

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
    if (!quickViewProp || !nombreVisita.trim() || !telefonoVisita.trim()) return;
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
        fechaVisita ? ` Fecha solicitada: ${fechaVisita} (${horaVisita} hs).` : ""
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
      className="py-16 lg:py-24 relative overflow-hidden bg-[#F7F4EE] text-[#161513] border-y border-[#161513]/[0.08]"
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
        {/* Cabecera Editorial de Lujo */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 pb-8 border-b border-[#161513]/[0.1]">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: LUX_EASE }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                Cartera Seleccionada · Provincia de Río Negro
              </span>
            </motion.div>

            <h2
              className="lux-display text-[#161513]"
              style={{
                fontSize: "clamp(2.35rem, 4.4vw, 3.85rem)",
              }}
            >
              <SplitLineReveal>
                Propiedades de{" "}
                <em className="rd-serif text-[#9A783C]">colección privada</em>
              </SplitLineReveal>
            </h2>

            <p className="font-body text-[#4E4A43] text-sm lg:text-base max-w-xl mt-4 font-normal leading-relaxed">
              Activos verificados en la Provincia de Río Negro. Valores y
              carpetas técnicas disponibles únicamente bajo consulta directa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {compararIds.length > 0 && (
              <button
                type="button"
                onClick={() => setModalComparador(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#9A783C]/45 bg-[#9A783C]/10 text-[#9A783C] px-5 py-2.5 font-body text-[10px] font-medium uppercase tracking-[0.2em] hover:bg-[#161513] hover:border-[#161513] hover:text-[#F7F4EE] transition-colors duration-400"
              >
                <span>Comparar ({compararIds.length})</span>
              </button>
            )}
            <Link
              href="/proyectos"
              className="lux-btn lux-btn-outline-light !h-11 !pl-6 !pr-2"
            >
              <span className="rd-roll">
                <span>Catálogo Completo</span>
                <span aria-hidden="true">Catálogo Completo</span>
              </span>
              <span className="rd-btn__icon !w-7 !h-7">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        {/* Contenido: Cartera Real del Admin o Estado Vacío Privado */}
        {listaBase.length > 0 ? (
          <>
            {/* Tabs con subrayado bronce animado */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-10 border-b border-[#161513]/[0.09] pb-4">
              <div className="flex flex-wrap items-center gap-6">
                {CATEGORIAS_TAB.map((tab) => {
                  const isTabActive = tabActiva === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTabActiva(tab.id)}
                      className={`relative pb-3 font-body text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-400 ${
                        isTabActive
                          ? "text-[#9A783C]"
                          : "text-[#5E584F] hover:text-[#161513]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      {isTabActive && (
                        <motion.span
                          layoutId="prop-tab-hairline"
                          className="absolute left-0 right-0 -bottom-[17px] h-[1.5px] bg-[#9A783C]"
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

              <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#5E584F] hidden md:inline-block">
                {listaFiltrada.length}{" "}
                {listaFiltrada.length === 1
                  ? "propiedad publicada"
                  : "propiedades publicadas"}
              </span>
            </div>

            {listaFiltrada.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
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

                    return (
                      <motion.article
                        layout
                        key={p.id}
                        initial={
                          reduced ? false : { opacity: 0, y: 28, scale: 0.99 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{
                          duration: 0.75,
                          delay: reduced ? 0 : (idx % 3) * 0.09,
                          ease: LUX_EASE,
                        }}
                        onMouseMove={handleCardMouseMove}
                        className="group relative flex flex-col rounded-3xl lux-light-surface lux-light-surface-hover overflow-hidden"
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
                          className="relative aspect-[16/11] overflow-hidden bg-[#EAE3D6]"
                        >
                          <Image
                            src={currentCardSrc}
                            alt={p.titulo}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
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
                                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#FCFBF8]/90 backdrop-blur-md hover:bg-[#161513] hover:text-[#F7F4EE] text-[#161513] flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-all duration-400 border border-[#161513]/10"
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
                                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#FCFBF8]/90 backdrop-blur-md hover:bg-[#161513] hover:text-[#F7F4EE] text-[#161513] flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-all duration-400 border border-[#161513]/10"
                              >
                                ›
                              </button>
                              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FCFBF8]/85 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-400">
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
                            className={`absolute top-4 right-4 font-body text-[9.5px] uppercase tracking-[0.18em] rounded-full px-3 py-1.5 backdrop-blur-md transition-all duration-400 ${
                              isComparando
                                ? "bg-[#161513] text-[#F7F4EE] font-medium"
                                : "bg-[#FCFBF8]/90 text-[#161513]/85 border border-[#161513]/[0.08] hover:border-[#9A783C] hover:text-[#9A783C]"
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
                        <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-[#FCFBF8]">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5 text-[11px] font-body text-[#5E584F]">
                              <span className="truncate uppercase tracking-[0.16em]">
                                {p.barrio ? p.barrio : "Provincia de Río Negro"}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#9A783C] font-medium shrink-0">
                                <Maximize2 className="w-3 h-3" />
                                {formatSuperficie(p.superficie_m2)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => abrirQuickView(p)}
                              className="text-left w-full"
                            >
                              <h3 className="font-display text-[#161513] text-2xl leading-snug group-hover:text-[#9A783C] transition-colors duration-500 mb-6 line-clamp-2">
                                {p.titulo}
                              </h3>
                            </button>
                          </div>

                          <div className="flex items-center gap-2.5 pt-4 border-t border-[#161513]/[0.09]">
                            <button
                              type="button"
                              onClick={() => abrirQuickView(p)}
                              className="lux-btn lux-btn-ink flex-1 justify-between !h-10 !pl-5 !pr-1.5 !text-[10px]"
                            >
                              <span className="rd-roll">
                                <span>Vista Privada</span>
                                <span aria-hidden="true">Vista Privada</span>
                              </span>
                              <span className="rd-btn__icon !w-7 !h-7">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </span>
                            </button>

                            <Link
                              href={detailHref}
                              className="inline-flex items-center justify-center px-4 h-10 rounded-full border border-[#161513]/[0.15] text-[#4E4A43] hover:text-[#9A783C] hover:border-[#9A783C] font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-400"
                            >
                              Dossier
                            </Link>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="lux-light-surface rounded-3xl p-12 text-center space-y-4">
                <p className="font-display text-2xl text-[#161513]">
                  No hay propiedades publicadas en esta categoría actualmente.
                </p>
                <button
                  type="button"
                  onClick={() => setTabActiva("todas")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#161513]/20 px-6 py-2.5 font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors duration-400"
                >
                  Ver toda la cartera
                </button>
              </div>
            )}
          </>
        ) : (
          /* Estado Editorial Cartera Privada / Off-Market (cuando aún no se publicaron propiedades en el Admin) */
          <div className="lux-light-surface rounded-3xl p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center overflow-hidden">
            <ScrollLateralGlide
              direction="left"
              distance={46}
              className="lg:col-span-6 space-y-6"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#9A783C]" />
                  <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                    Cartera Off-Market · Provincia de Río Negro
                  </span>
                </div>

                {/* Selector interactivo de perfil privado */}
                <div className="inline-flex p-1 rounded-full bg-[#EFEAE0] border border-[#161513]/[0.09]">
                  {(
                    [
                      { id: "adquirir", label: "Busco adquirir" },
                      { id: "vender", label: "Deseo vender" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModoPrivado(m.id)}
                      className={`relative px-5 py-2 rounded-full font-body text-[10px] uppercase tracking-[0.2em] transition-colors duration-400 ${
                        modoPrivado === m.id
                          ? "text-[#F7F4EE] font-medium"
                          : "text-[#4E4A43] hover:text-[#161513]"
                      }`}
                    >
                      {modoPrivado === m.id && (
                        <motion.span
                          layoutId="cartera-modo-pill"
                          className="absolute inset-0 rounded-full bg-[#161513]"
                          transition={{ duration: 0.5, ease: LUX_EASE }}
                        />
                      )}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={modoPrivado}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: LUX_EASE }}
                    className="space-y-4"
                  >
                    <h3 className="lux-display text-3xl sm:text-4xl text-[#161513]">
                      {modoPrivado === "adquirir" ? (
                        <>
                          Propiedades en{" "}
                          <em className="rd-serif text-[#9A783C]">
                            curaduría reservada.
                          </em>
                        </>
                      ) : (
                        <>
                          Comercialización con{" "}
                          <em className="rd-serif text-[#9A783C]">
                            discreción absoluta.
                          </em>
                        </>
                      )}
                    </h3>

                    <p className="font-body text-sm sm:text-base text-[#4E4A43] leading-relaxed max-w-xl font-normal">
                      {modoPrivado === "adquirir"
                        ? "Nuestra cartera pública refleja únicamente activos publicados desde dirección. Gran parte de las residencias, chacras y lotes de categoría en Río Negro se presentan de forma privada a compradores calificados."
                        : "Representamos propietarios en Río Negro que prefieren no exponer su inmueble en portales masivos. Realizamos auditoría previa, valuación confidencial y presentación directa a nuestra base privada."}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <HairlineReveal variant="light" />

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <MagneticPull strength={0.18}>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        modoPrivado === "adquirir"
                          ? "Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en cartera privada en la Provincia de Río Negro."
                          : "Hola Estela (ALTUM SCI), deseo conversar de manera confidencial sobre la representación de venta de mi propiedad en Río Negro.",
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lux-btn lux-btn-ink !h-12 !pl-6 !pr-2"
                    >
                      <span className="rd-roll">
                        <span>
                          {modoPrivado === "adquirir"
                            ? "Solicitar Cartera Privada"
                            : "Representar mi Propiedad"}
                        </span>
                        <span aria-hidden="true">
                          {modoPrivado === "adquirir"
                            ? "Solicitar Cartera Privada"
                            : "Representar mi Propiedad"}
                        </span>
                      </span>
                      <span className="rd-btn__icon !w-8 !h-8">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </a>
                  </MagneticPull>
                  <Link
                    href="/contacto"
                    className="inline-flex items-center justify-center rounded-full border border-[#161513]/[0.16] hover:border-[#9A783C] px-6 h-12 font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:text-[#9A783C] bg-[#FCFBF8] transition-colors duration-400"
                  >
                    Enviar Requerimiento
                  </Link>
                </div>
              </div>
            </ScrollLateralGlide>

            <div className="lg:col-span-6">
              <div className="relative">
                {/* Marco arquitectónico desplazado */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-2.5 rounded-3xl border border-[#9A783C]/25 pointer-events-none"
                />
                <GsapApertureReveal direction="right">
                  <KineticCard3D maxTilt={3.5} className="rounded-2xl">
                    <ParallaxImageFrame
                      className="aspect-[16/11] rounded-2xl border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.22)]"
                      intensity={16}
                      horizontalShift={16}
                    >
                      <Image
                        src="/luxury/cipolletti-villa.jpg"
                        alt="Residencia contemporánea de alta gama en Río Negro"
                        fill
                        sizes="(max-width: 1024px) 100vw, 620px"
                        className="object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#161513]/80 via-[#161513]/25 to-transparent" />
                      <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs font-body text-[#FCFBF8]">
                        <span className="inline-flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#DFC27D]" />
                          Auditoría Colegiada · Mat. 35 RP 2026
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

      {/* Barra Flotante de Comparación */}
      <AnimatePresence>
        {compararIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.45, ease: LUX_EASE }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-2xl rounded-2xl bg-[#FCFBF8]/95 border border-[#161513]/[0.14] px-4 py-3 text-[#161513] shadow-[0_24px_60px_-18px_rgba(22,21,19,0.28)] backdrop-blur-2xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 overflow-x-auto">
              <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A783C] shrink-0">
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Vista Privada (Quick-View + Agendar Visita + Dossier PDF sin precios) */}
      <AnimatePresence>
        {quickViewProp && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/55 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setQuickViewProp(null)}
          >
            <motion.div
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
                        <span className="block font-display italic text-xl text-[#9A783C] mt-1">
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
                          <span className="block font-body text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#9A783C]">
                            Atributos Destacados
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {quickViewProp.servicios.map((srv) => (
                              <div
                                key={srv}
                                className="flex items-center gap-2 text-xs font-body text-[#4E4A43]"
                              >
                                <span className="text-[#9A783C]">✦</span>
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
                      className="flex-1 py-2.5 px-4 rounded-full border border-[#161513]/[0.16] hover:border-[#9A783C] text-[#161513] hover:text-[#9A783C] bg-[#FCFBF8] font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors"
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
                        <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A783C] block mb-1.5">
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
                        <p className="font-display text-xl text-[#9A783C]">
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
                        <span className="block font-body text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A783C]">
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Comparador (sin columnas de precio) */}
      <AnimatePresence>
        {modalComparador && propiedadesComparadas.length > 0 && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/55 backdrop-blur-md p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalComparador(false)}
          >
            <motion.div
              className="w-full max-w-4xl rounded-3xl bg-[#FCFBF8] border border-[#161513]/[0.12] p-6 sm:p-8 shadow-2xl text-[#161513] max-h-[88vh] overflow-auto"
              initial={{ scale: 0.96, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 16 }}
              transition={{ duration: 0.4, ease: LUX_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#161513]/[0.1]">
                <div>
                  <span className="lux-eyebrow text-[10px] text-[#9A783C]">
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
                            className="hover:text-[#9A783C] transition-colors"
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
                          className="py-3.5 px-4 font-display italic text-[#9A783C]"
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
