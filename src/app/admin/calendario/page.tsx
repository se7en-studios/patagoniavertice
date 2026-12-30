"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  CalendarDays,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  Home,
  MessageCircle,
  Edit2,
  Trash2,
  X,
  Download,
} from "lucide-react";
import { AdminErrorBanner } from "@/components/admin/AdminUI";
import { FORMATOS, NotasPublicacion } from "@/components/admin/ContenidoCalendario";
import { useCRM } from "@/lib/use-crm";
import { downloadAgendaIcs } from "@/lib/ics";
import {
  EstadoEvento,
  EventoCalendario,
  FormatoContenido,
  TipoEvento,
} from "@/lib/crm-types";

const TIPOS_EVENTO: {
  id: TipoEvento;
  label: string;
  badge: string;
  dot: string;
}[] = [
  {
    id: "visita",
    label: "Visita a Propiedad / Lote",
    badge: "bg-emerald-500/15 text-emerald-800 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  {
    id: "tasacion",
    label: "Tasación Pericial",
    badge: "bg-[#9A783C]/[0.12] text-[#9A783C] border-[#9A783C]/40",
    dot: "bg-dorado",
  },
  {
    id: "firma_escribania",
    label: "Escribanía / Boleto / Reserva",
    badge: "bg-violet-500/15 text-violet-800 border-violet-500/30",
    dot: "bg-violet-400",
  },
  {
    id: "reunion",
    label: "Reunión Comercial",
    badge: "bg-sky-500/15 text-sky-800 border-sky-500/30",
    dot: "bg-sky-400",
  },
  {
    id: "llamada",
    label: "Llamada / Videollamada",
    badge: "bg-amber-500/15 text-amber-800 border-amber-500/30",
    dot: "bg-amber-400",
  },
  {
    id: "recordatorio",
    label: "Recordatorio Interno",
    badge: "bg-[#EFEAE0] text-[#4E4A43] border-[#161513]/15",
    dot: "bg-[#5E584F]",
  },
  {
    id: "contenido",
    label: "Publicaciones",
    badge: "bg-[#8A3B2A]/[0.1] text-[#7A3022] border-[#8A3B2A]/30",
    dot: "bg-[#8A3B2A]",
  },
];

const ESTADOS_EVENTO: { id: EstadoEvento; label: string; cls: string }[] = [
  { id: "programado", label: "Programado", cls: "text-amber-800 bg-amber-500/15" },
  { id: "confirmado", label: "Confirmado", cls: "text-emerald-800 bg-emerald-500/15" },
  { id: "realizado", label: "Realizado", cls: "text-sky-800 bg-sky-500/15" },
  { id: "reprogramado", label: "Reprogramado", cls: "text-violet-800 bg-violet-500/15" },
  { id: "cancelado", label: "Cancelado", cls: "text-red-700 bg-red-500/15" },
];

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function toISODate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const SIN_GUARDAR =
  "No se pudo guardar en el servidor: el cambio quedó sólo en este dispositivo. Revisá la conexión y volvé a guardar.";

function etiquetaEstado(tipo: TipoEvento, estado: EstadoEvento) {
  if (tipo === "contenido" && estado === "realizado") return "Publicado";
  return ESTADOS_EVENTO.find((e) => e.id === estado)?.label ?? estado;
}

function fechaLarga(iso: string, opts: Intl.DateTimeFormatOptions) {
  const txt = new Date(`${iso}T12:00:00`).toLocaleDateString("es-AR", opts);
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

function CalendarioCRMContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    eventos,
    clientes,
    guardarEvento,
    cambiarEstadoEvento,
    eliminarEvento,
    cargarPlanEnero,
    loading,
    saving,
  } = useCRM();
  const [error, setError] = useState<string | null>(null);
  const detalleRef = useRef<HTMLDivElement>(null);

  const hoy = new Date();
  const hoyISO = hoy.toISOString().split("T")[0];

  const [mesActual, setMesActual] = useState(hoy.getMonth());
  const [anioActual, setAnioActual] = useState(hoy.getFullYear());
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string>(hoyISO);
  const [filtroTipo, setFiltroTipo] = useState<TipoEvento | "todos">("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    titulo: "",
    tipo: "visita" as TipoEvento,
    formato: "carrusel" as FormatoContenido,
    estado: "confirmado" as EstadoEvento,
    fecha: hoyISO,
    hora_inicio: "11:00",
    hora_fin: "12:00",
    ubicacion: "Oficina Cipolletti, Río Negro",
    cliente_nombre: "",
    cliente_telefono: "",
    propiedad_titulo: "",
    notas: "",
  });

  const abrirNuevo = useCallback((fecha = fechaSeleccionada) => {
    setEditingId(null);
    setForm({
      titulo: "",
      tipo: filtroTipo === "contenido" ? "contenido" : "visita",
      formato: "carrusel",
      estado: filtroTipo === "contenido" ? "programado" : "confirmado",
      fecha,
      hora_inicio: "11:00",
      hora_fin: "12:00",
      ubicacion: "Oficina Cipolletti, Río Negro",
      cliente_nombre: "",
      cliente_telefono: "",
      propiedad_titulo: "",
      notas: "",
    });
    setModalOpen(true);
  }, [fechaSeleccionada, filtroTipo]);

  useEffect(() => {
    if (searchParams.get("action") === "new") {
      abrirNuevo(fechaSeleccionada);
    }
  }, [searchParams, fechaSeleccionada, abrirNuevo]);

  const abrirEdicion = (ev: EventoCalendario) => {
    setEditingId(ev.id);
    setForm({
      titulo: ev.titulo,
      tipo: ev.tipo,
      formato: ev.formato ?? "carrusel",
      estado: ev.estado,
      fecha: ev.fecha,
      hora_inicio: ev.hora_inicio,
      hora_fin: ev.hora_fin || "",
      ubicacion: ev.ubicacion || "",
      cliente_nombre: ev.cliente_nombre || "",
      cliente_telefono: ev.cliente_telefono || "",
      propiedad_titulo: ev.propiedad_titulo || "",
      notas: ev.notas || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Un título vacío haría que el servidor rechace todos los guardados siguientes
    if (!form.titulo.trim()) {
      setError("Escribí un título.");
      setModalOpen(false);
      return;
    }
    const esPublicacion = form.tipo === "contenido";
    const soloAgenda = (v: string) =>
      esPublicacion ? undefined : v.trim() || undefined;
    setFechaSeleccionada(form.fecha);
    setModalOpen(false);
    setError(null);
    const ok = guardarEvento({
      id: editingId || undefined,
      titulo: form.titulo.trim(),
      tipo: form.tipo,
      formato: esPublicacion ? form.formato : undefined,
      estado: form.estado,
      fecha: form.fecha,
      hora_inicio: form.hora_inicio,
      hora_fin: soloAgenda(form.hora_fin),
      ubicacion: soloAgenda(form.ubicacion),
      cliente_nombre: soloAgenda(form.cliente_nombre),
      cliente_telefono: soloAgenda(form.cliente_telefono),
      propiedad_titulo: soloAgenda(form.propiedad_titulo),
      notas: form.notas.trim() || undefined,
    });
    router.replace("/admin/calendario");
    if (!(await ok)) setError(SIN_GUARDAR);
  };

  const verMes = (anio: number, mes: number) => {
    setAnioActual(anio);
    setMesActual(mes);
  };

  // En celular el detalle queda debajo de la grilla: se lleva la vista hasta ahí
  const verDia = (iso: string) => {
    setFechaSeleccionada(iso);
    verMes(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const suave = !window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      detalleRef.current?.scrollIntoView({
        behavior: suave ? "smooth" : "auto",
        block: "start",
      });
    }
  };

  const cargarPlan = async () => {
    setError(null);
    if (!(await cargarPlanEnero())) {
      setError("No se pudo cargar el plan de enero. Probá de nuevo en un momento.");
      return;
    }
    setFiltroTipo("todos");
    verMes(2027, 0);
    setFechaSeleccionada("2027-01-01");
  };

  const cambiarEstado = async (id: string, estado: EstadoEvento) => {
    setError(null);
    if (!(await cambiarEstadoEvento(id, estado))) setError(SIN_GUARDAR);
  };

  const borrar = async (id: string) => {
    setError(null);
    if (!(await eliminarEvento(id))) setError(SIN_GUARDAR);
  };

  const planCargado = eventos.some((e) => e.id.startsWith("cont-2027-01-"));
  const publicaciones = eventos.filter((e) => e.tipo === "contenido").length;

  // Construcción de la grilla mensual (Lunes = 0 ... Domingo = 6)
  const celdasMes = useMemo(() => {
    const primerDia = new Date(anioActual, mesActual, 1);
    const ultimoDia = new Date(anioActual, mesActual + 1, 0);
    const offsetInicio = (primerDia.getDay() + 6) % 7; // Ajuste lunes inicio
    const totalDias = ultimoDia.getDate();

    const celdas: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < offsetInicio; i++) {
      celdas.push({ day: null, iso: null });
    }
    for (let d = 1; d <= totalDias; d++) {
      celdas.push({ day: d, iso: toISODate(anioActual, mesActual, d) });
    }
    return celdas;
  }, [anioActual, mesActual]);

  const eventosPorDia = useMemo(() => {
    const map: Record<string, EventoCalendario[]> = {};
    for (const ev of eventos) {
      if (filtroTipo !== "todos" && ev.tipo !== filtroTipo) continue;
      if (!map[ev.fecha]) map[ev.fecha] = [];
      map[ev.fecha].push(ev);
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
    }
    return map;
  }, [eventos, filtroTipo]);

  const eventosDelDiaSeleccionado = eventosPorDia[fechaSeleccionada] || [];

  const proximosEventos = useMemo(() => {
    return [...eventos]
      .filter(
        (e) =>
          e.fecha >= hoyISO &&
          e.estado !== "cancelado" &&
          (filtroTipo === "todos"
            ? e.tipo !== "contenido"
            : e.tipo === filtroTipo),
      )
      .sort((a, b) =>
        `${a.fecha} ${a.hora_inicio}`.localeCompare(
          `${b.fecha} ${b.hora_inicio}`,
        ),
      )
      .slice(0, 8);
  }, [eventos, hoyISO, filtroTipo]);

  const irMesAnterior = () => {
    if (mesActual === 0) {
      setMesActual(11);
      setAnioActual((a) => a - 1);
    } else {
      setMesActual((m) => m - 1);
    }
  };

  const irMesSiguiente = () => {
    if (mesActual === 11) {
      setMesActual(0);
      setAnioActual((a) => a + 1);
    } else {
      setMesActual((m) => m + 1);
    }
  };

  const generarRecordatorioWA = (ev: EventoCalendario) => {
    const tel = (ev.cliente_telefono || "").replace(/\D/g, "");
    const texto = `Hola ${ev.cliente_nombre || ""}, te escribo de ALTUM SCI (Estela Mari Rojas) para confirmar nuestro compromiso agendado:
• Motivo: ${ev.titulo}
• Fecha: ${ev.fecha} a las ${ev.hora_inicio} hs
${ev.ubicacion ? `• Lugar: ${ev.ubicacion}` : ""}
¡Quedo a disposición!`;
    return `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
            Agenda Comercial &amp; Redes
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-medium text-[#161513] mt-1">
            Calendario de Visitas &amp; Publicaciones
          </h1>
          <p className="text-sm text-[#5E584F] mt-1">
            Organizá visitas, firmas y tasaciones, y qué publicar cada día en
            redes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {!loading && !planCargado && (
            <button
              type="button"
              onClick={cargarPlan}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-[#9A783C]/50 bg-[#FCFBF8] px-5 py-3 text-[12px] font-semibold text-[#7D6030] hover:bg-[#EFEAE0] transition-colors disabled:opacity-60"
            >
              <CalendarDays className="h-4 w-4" />
              {saving ? "Cargando…" : "Cargar plan de enero"}
            </button>
          )}
          <button
            onClick={() => abrirNuevo(fechaSeleccionada)}
            className="inline-flex items-center gap-2 rounded-xl bg-dorado px-5 py-3 text-[12px] font-semibold text-tierra shadow-[0_10px_24px_-10px_rgba(184,150,90,0.8)] hover:bg-[#9A783C] transition-all"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Agendar compromiso</span>
          </button>

        </div>
      </div>

      <AdminErrorBanner message={error} />

      {/* Filtro rápido por tipo de compromiso */}
      <div className="flex sm:flex-wrap items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-2.5 [&>button]:shrink-0">
        <button
          type="button"
          onClick={() => setFiltroTipo("todos")}
          className={`-order-2 rounded-xl px-3.5 py-1.5 text-xs transition-colors ${
            filtroTipo === "todos"
              ? "bg-[#161513] text-[#F7F4EE] font-semibold"
              : "text-[#4E4A43] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
          }`}
        >
          Todos ({eventos.length})
        </button>
        {TIPOS_EVENTO.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFiltroTipo(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs transition-colors ${t.id === "contenido" ? "-order-1" : ""} ${
              filtroTipo === t.id
                ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                : "text-[#4E4A43] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />
            {t.label}
            {t.id === "contenido" && ` (${publicaciones})`}
          </button>
        ))}
      </div>

      {/* Layout Principal: Calendario Mensual (7 cols) + Agenda Lateral (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Grilla Mensual */}
        <div className="lg:col-span-7 rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-3 sm:p-6 space-y-5">
          {/* Controles de Mes */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#161513]">
                {MESES[mesActual]}{" "}
                <span className="text-[#9A783C]">{anioActual}</span>
              </h2>
              <p className="text-xs text-[#5E584F]">
                Seleccioná un día para ver o agregar compromisos
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setMesActual(hoy.getMonth());
                  setAnioActual(hoy.getFullYear());
                  setFechaSeleccionada(hoyISO);
                }}
                className="rounded-xl border border-[#161513]/[0.12] px-3 py-1.5 text-xs text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
              >
                Hoy
              </button>
              <button
                onClick={irMesAnterior}
                className="rounded-xl border border-[#161513]/[0.12] p-2 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={irMesSiguiente}
                className="rounded-xl border border-[#161513]/[0.12] p-2 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Cabecera Días */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
            {DIAS_SEMANA.map((d) => (
              <div
                key={d}
                className="py-2 text-[10px] font-semibold uppercase tracking-widest text-[#5E584F]"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Celdas del Mes */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {celdasMes.map((celda, idx) => {
              if (!celda.day || !celda.iso) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-20 sm:h-24 rounded-xl sm:rounded-2xl bg-[#F7F4EE]/40"
                  />
                );
              }
              const evs = eventosPorDia[celda.iso] || [];
              const esHoy = celda.iso === hoyISO;
              const esSeleccionado = celda.iso === fechaSeleccionada;

              return (
                <button
                  key={celda.iso}
                  type="button"
                  onClick={() => verDia(celda.iso!)}
                  aria-pressed={esSeleccionado}
                  aria-label={`${fechaLarga(celda.iso, { weekday: "long", day: "numeric", month: "long" })}${evs
                    .map((ev) => `, ${ev.formato && ev.tipo === "contenido" ? `${FORMATOS[ev.formato].label}: ` : ""}${ev.titulo}`)
                    .join("")}`}
                  className={`h-20 sm:h-24 min-w-0 rounded-xl sm:rounded-2xl border p-1 sm:p-1.5 flex flex-col justify-between text-left transition-colors ${
                    esSeleccionado
                      ? "border-[#9A783C] bg-[#9A783C]/[0.12] shadow-[0_0_20px_rgba(201,168,76,0.2)]"
                      : esHoy
                        ? "border-[#9A783C]/45 bg-[#EFEAE0]/80"
                        : "border-[#161513]/[0.07] bg-[#EFEAE0]/70 hover:border-[#9A783C]/45"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        esHoy
                          ? "bg-[#161513] text-[#F7F4EE]"
                          : esSeleccionado
                            ? "text-[#9A783C]"
                            : "text-[#4E4A43]"
                      }`}
                    >
                      {celda.day}
                    </span>
                    {evs.length > 2 && (
                      <span className="text-[10px] tabular-nums font-semibold text-[#7D6030]">
                        +{evs.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Píldoras de eventos dentro de la celda */}
                  <div className="space-y-1 w-full overflow-hidden">
                    {[...evs]
                      .sort(
                        (a, b) =>
                          Number(b.tipo === "contenido") -
                          Number(a.tipo === "contenido"),
                      )
                      .slice(0, 2)
                      .map((ev) => {
                      const tObj =
                        TIPOS_EVENTO.find((t) => t.id === ev.tipo) ||
                        TIPOS_EVENTO[0];
                      const f =
                        ev.tipo === "contenido" && ev.formato
                          ? FORMATOS[ev.formato]
                          : null;
                      return (
                        <div
                          key={ev.id}
                          className={`flex items-center justify-center gap-1 rounded-md px-0.5 py-0.5 text-[10px] leading-4 ${
                            f ? f.cls : "bg-[#EFEAE0] text-[#161513]"
                          } ${ev.estado === "cancelado" ? "opacity-50 line-through" : ""}`}
                        >
                          {f ? (
                            <f.Icon className="h-3.5 w-3.5 shrink-0 sm:hidden" />
                          ) : (
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${tObj.dot}`}
                            />
                          )}
                          <span className="hidden sm:block truncate font-medium">
                            {f ? f.label : ev.hora_inicio}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Leyenda de colores */}
          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#161513]/[0.08] text-[11px] text-[#4E4A43]">
            {TIPOS_EVENTO.filter((t) => t.id !== "contenido").map((t) => (
              <span key={t.id} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${t.dot}`} />
                {t.label}
              </span>
            ))}
            {Object.values(FORMATOS).map((f) => (
              <span
                key={f.label}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium ${f.cls}`}
              >
                <f.Icon className="h-3.5 w-3.5" />
                {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* Columna Derecha: Agenda del Día Seleccionado + Próximos Compromisos */}
        <div className="lg:col-span-5 space-y-6">
          {/* Agenda del Día Seleccionado */}
          <div ref={detalleRef} className="scroll-mt-24 rounded-3xl border border-[#9A783C]/35 bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#161513]/[0.12] pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A783C] font-semibold">
                  Agenda del día
                </span>
                <h3 className="font-display text-xl font-medium text-[#161513] mt-0.5">
                  {fechaSeleccionada === hoyISO ? "Hoy, " : ""}
                  {fechaLarga(fechaSeleccionada, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </h3>
              </div>
              <button
                onClick={() => abrirNuevo(fechaSeleccionada)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#9A783C]/[0.12] border border-[#9A783C]/45 px-3 py-1.5 text-xs font-semibold text-[#9A783C] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Agendar acá</span>
              </button>
            </div>

            {eventosDelDiaSeleccionado.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[#161513]/[0.12] rounded-2xl">
                <CalendarDays className="mx-auto h-7 w-7 text-[#161513]/25" />
                <p className="mt-2 text-xs text-[#5E584F]">
                  No hay nada agendado para esta fecha.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {eventosDelDiaSeleccionado.map((ev) => {
                  const tipoObj =
                    TIPOS_EVENTO.find((t) => t.id === ev.tipo) ||
                    TIPOS_EVENTO[0];
                  const estObj =
                    ESTADOS_EVENTO.find((e) => e.id === ev.estado) ||
                    ESTADOS_EVENTO[0];

                  const f =
                    ev.tipo === "contenido" && ev.formato
                      ? FORMATOS[ev.formato]
                      : null;

                  return (
                    <article
                      key={ev.id}
                      className="rounded-2xl border border-[#161513]/[0.12] bg-[#F7F4EE] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {f ? (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${f.cls}`}
                            >
                              <f.Icon className="h-3.5 w-3.5" />
                              {f.label}
                            </span>
                          ) : (
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider ${tipoObj.badge}`}
                            >
                              {tipoObj.label}
                            </span>
                          )}
                          <span
                            className={`rounded-md px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider ${estObj.cls}`}
                          >
                            {etiquetaEstado(ev.tipo, ev.estado)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          {ev.tipo !== "contenido" && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadAgendaIcs({
                                  titulo: ev.titulo,
                                  descripcion:
                                    ev.notas ||
                                    `Evento ALTUM SCI · Cliente: ${ev.cliente_nombre || "A confirmar"}`,
                                  ubicacion:
                                    ev.ubicacion || "Oficina Cipolletti, Río Negro",
                                  fechaISO: ev.fecha,
                                  franja:
                                    parseInt((ev.hora_inicio || "11").split(":")[0], 10) >= 13
                                      ? "tarde"
                                      : "manana",
                                })
                              }
                              title="Exportar a Google / Apple Calendar (.ics)"
                              aria-label="Exportar al calendario"
                              className="p-2 text-[#5E584F] hover:text-[#9A783C]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => abrirEdicion(ev)}
                            aria-label={`Editar ${ev.titulo}`}
                            className="p-2 text-[#5E584F] hover:text-[#9A783C]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => borrar(ev.id)}
                            aria-label={`Borrar ${ev.titulo}`}
                            className="p-2 text-[#5E584F] hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-display text-base font-semibold text-[#161513]">
                          {ev.titulo}
                        </h4>
                        <div className="mt-1.5 space-y-1 text-xs text-[#4E4A43]">
                          <p className="flex items-center gap-1.5 text-[#9A783C] font-medium">
                            <Clock className="h-3.5 w-3.5" />
                            {ev.hora_inicio}
                            {ev.hora_fin ? ` a ${ev.hora_fin} hs` : " hs"}
                          </p>
                          {ev.ubicacion && (
                            <p className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-[#5E584F]" />
                              {ev.ubicacion}
                            </p>
                          )}
                          {ev.cliente_nombre && (
                            <p className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-[#5E584F]" />
                              {ev.cliente_nombre}
                            </p>
                          )}
                          {ev.propiedad_titulo && (
                            <p className="flex items-center gap-1.5">
                              <Home className="h-3.5 w-3.5 text-[#5E584F]" />
                              {ev.propiedad_titulo}
                            </p>
                          )}
                        </div>
                        {ev.notas &&
                          (f ? (
                            <NotasPublicacion notas={ev.notas} />
                          ) : (
                            <p className="mt-2 whitespace-pre-line rounded-xl bg-[#F7F4EE] p-2.5 text-xs text-[#4E4A43]">
                              {ev.notas}
                            </p>
                          ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#161513]/[0.08]">
                        <div className="flex items-center gap-1">
                          {(ev.tipo === "contenido"
                            ? (["programado", "realizado"] as const)
                            : (["confirmado", "realizado", "reprogramado"] as const)
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => cambiarEstado(ev.id, st)}
                              aria-pressed={ev.estado === st}
                              className={`rounded-lg px-2.5 py-1.5 text-[11px] transition-colors ${
                                ev.estado === st
                                  ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                                  : "bg-[#EFEAE0]/80 text-[#5E584F] hover:text-[#161513]"
                              }`}
                            >
                              {etiquetaEstado(ev.tipo, st)}
                            </button>
                          ))}
                        </div>

                        {ev.cliente_telefono && (
                          <a
                            href={generarRecordatorioWA(ev)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/10 border border-emerald-700/30 px-3 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-700 hover:text-white transition-colors"
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>Recordar por WA</span>
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Próximos compromisos de la semana/mes */}
          <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-6 space-y-4">
            <h3 className="font-display text-lg font-medium text-[#161513]">
              {filtroTipo === "contenido"
                ? "Próximas publicaciones"
                : "Próximos compromisos en agenda"}
            </h3>
            <div className="space-y-2.5">
              {proximosEventos.map((ev) => {
                const tObj =
                  TIPOS_EVENTO.find((t) => t.id === ev.tipo) || TIPOS_EVENTO[0];
                return (
                  <div
                    key={ev.id}
                    onClick={() => verDia(ev.fecha)}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#161513]/[0.07] bg-[#F7F4EE] p-3 hover:border-[#9A783C]/45 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {ev.tipo === "contenido" && ev.formato ? (
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${FORMATOS[ev.formato].cls}`}
                        >
                          {(() => {
                            const { Icon } = FORMATOS[ev.formato];
                            return <Icon className="h-4 w-4" />;
                          })()}
                        </span>
                      ) : (
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${tObj.dot}`}
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#161513] truncate">
                          {ev.titulo}
                        </p>
                        <p className="text-[11px] text-[#5E584F] truncate">
                          {ev.tipo === "contenido" && ev.formato
                            ? FORMATOS[ev.formato].label
                            : ev.cliente_nombre || ev.ubicacion || "ALTUM SCI"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[11px] font-mono text-[#9A783C]">
                        {ev.fecha === hoyISO
                          ? "Hoy"
                          : fechaLarga(ev.fecha, {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                            })}
                      </span>
                      <span className="block text-[10px] text-[#5E584F]">
                        {ev.hora_inicio} hs
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Agendar / Editar Evento */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-[#161513]/55 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl border border-[#161513]/[0.12] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-6 md:p-8 my-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#161513]/[0.12] pb-4 mb-5">
              <div>
                <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
                  Calendario ALTUM SCI
                </span>
                <h2 className="font-display text-2xl text-[#161513] font-medium mt-0.5">
                  {form.tipo === "contenido"
                    ? editingId
                      ? "Editar publicación"
                      : "Nueva publicación"
                    : editingId
                      ? "Editar Compromiso"
                      : "Agendar Visita o Reunión"}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-[#5E584F] hover:text-[#161513]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#9A783C] font-semibold mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Ej: Visita residencia en Cipolletti con cliente"
                  className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Tipo de Evento
                  </label>
                  <select
                    value={form.tipo}
                    onChange={(e) =>
                      setForm({ ...form, tipo: e.target.value as TipoEvento })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    {TIPOS_EVENTO.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id === "contenido" ? "Publicación en redes" : t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {form.tipo === "contenido" && (
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                      Formato *
                    </label>
                    <select
                      value={form.formato}
                      onChange={(e) =>
                        setForm({ ...form, formato: e.target.value as FormatoContenido })
                      }
                      className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                    >
                      {Object.entries(FORMATOS).map(([id, f]) => (
                        <option key={id} value={id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Estado
                  </label>
                  <select
                    value={form.estado}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estado: e.target.value as EstadoEvento,
                      })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    {ESTADOS_EVENTO.map((est) => (
                      <option key={est.id} value={est.id}>
                        {etiquetaEstado(form.tipo, est.id)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    required
                    min="2020-01-01"
                    max="2099-12-31"
                    value={form.fecha}
                    onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Hora Inicio *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.hora_inicio}
                    onChange={(e) =>
                      setForm({ ...form, hora_inicio: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                {form.tipo !== "contenido" && (
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                      Hora Fin
                    </label>
                    <input
                      type="time"
                      value={form.hora_fin}
                      onChange={(e) =>
                        setForm({ ...form, hora_fin: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {form.tipo !== "contenido" && (
                <>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                      Ubicación / Punto de Encuentro
                    </label>
                    <input
                      type="text"
                      value={form.ubicacion}
                      onChange={(e) =>
                        setForm({ ...form, ubicacion: e.target.value })
                      }
                      placeholder="Ej: Barrio privado en General Roca / Escribanía Cipolletti"
                      className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                        Seleccionar Cliente de Cartera
                      </label>
                      <select
                        value=""
                        onChange={(e) => {
                          const cli = clientes.find((c) => c.id === e.target.value);
                          if (cli) {
                            setForm({
                              ...form,
                              cliente_nombre: cli.nombre,
                              cliente_telefono: cli.telefono,
                              propiedad_titulo:
                                cli.propiedad_interes || form.propiedad_titulo,
                            });
                          }
                        }}
                        className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                      >
                        <option value="">— Autocompletar desde Cartera —</option>
                        {clientes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                        Propiedad / Lote
                      </label>
                      <input
                        type="text"
                        value={form.propiedad_titulo}
                        onChange={(e) =>
                          setForm({ ...form, propiedad_titulo: e.target.value })
                        }
                        placeholder="Ej: Lote Frente al Lago"
                        className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                        Nombre del Cliente
                      </label>
                      <input
                        type="text"
                        value={form.cliente_nombre}
                        onChange={(e) =>
                          setForm({ ...form, cliente_nombre: e.target.value })
                        }
                        placeholder="Nombre completo"
                        className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                        WhatsApp del Cliente (para recordatorio)
                      </label>
                      <input
                        type="text"
                        value={form.cliente_telefono}
                        onChange={(e) =>
                          setForm({ ...form, cliente_telefono: e.target.value })
                        }
                        placeholder="+54 9 299 000-0000"
                        className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                  {form.tipo === "contenido"
                    ? "Idea, desarrollo y texto sugerido"
                    : "Notas o Documentación a Llevar"}
                </label>
                <textarea
                  rows={form.tipo === "contenido" ? 10 : 2}
                  maxLength={5000}
                  value={form.notas}
                  onChange={(e) => setForm({ ...form, notas: e.target.value })}
                  placeholder={
                    form.tipo === "contenido"
                      ? "TEXTO SUGERIDO: …"
                      : "Ej: Llevar plano de subdivisión y modelo de reserva..."
                  }
                  className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] p-3 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#161513]/[0.12]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-xs text-[#4E4A43] hover:text-[#161513]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-dorado px-6 py-2.5 text-xs font-semibold text-tierra hover:bg-[#9A783C] transition-all"
                >
                  {editingId ? "Guardar Cambios" : form.tipo === "contenido" ? "Agregar" : "Confirmar en Agenda"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminCalendarioPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-[#5E584F] text-sm">
          Cargando calendario...
        </div>
      }
    >
      <CalendarioCRMContent />
    </Suspense>
  );
}
