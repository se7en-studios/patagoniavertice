"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  DollarSign,
  Edit2,
  Trash2,
  X,
  Send,
  Clock,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { useCRM } from "@/lib/use-crm";
import {
  ClienteCRM,
  EstadoCliente,
  NotaCliente,
  TipoCliente,
} from "@/lib/crm-types";
import type { Propiedad } from "@/lib/supabase/types";
import { matchPropiedadesParaCliente } from "@/lib/matching";
import { exportCsv } from "@/components/admin/AdminUI";
import { WhatsAppTemplatesMenu } from "@/components/admin/WhatsAppTemplatesMenu";

const TIPOS_CLIENTE: { id: TipoCliente; label: string; badge: string }[] = [
  {
    id: "comprador",
    label: "Comprador",
    badge: "bg-sky-500/15 text-sky-800 border-sky-500/30",
  },
  {
    id: "inversor",
    label: "Inversor",
    badge: "bg-[#9A783C]/[0.12] text-[#9A783C] border-[#9A783C]/40",
  },
  {
    id: "vendedor",
    label: "Propietario Vendedor",
    badge: "bg-violet-500/15 text-violet-800 border-violet-500/30",
  },
  {
    id: "inquilino",
    label: "Inquilino / Empresa",
    badge: "bg-emerald-500/15 text-emerald-800 border-emerald-500/30",
  },
  {
    id: "propietario",
    label: "Propietario Alquiler",
    badge: "bg-amber-500/15 text-amber-800 border-amber-500/30",
  },
];

const ESTADOS_CLIENTE: { id: EstadoCliente; label: string; dot: string }[] = [
  { id: "activo", label: "Activo", dot: "bg-sky-400" },
  { id: "visita_programada", label: "Visita Programada", dot: "bg-amber-400" },
  { id: "en_negociacion", label: "En Negociación", dot: "bg-dorado" },
  { id: "reserva_firmada", label: "Reserva / Boleto", dot: "bg-violet-400" },
  { id: "operacion_cerrada", label: "Operación Cerrada", dot: "bg-emerald-400" },
  { id: "pausado", label: "En Pausa", dot: "bg-crema/30" },
];

const ZONAS = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
];

const iniciales = (n: string) =>
  n
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

function ClientesCRMContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    clientes,
    loading,
    guardarCliente,
    eliminarCliente,
    agregarNotaCliente,
  } = useCRM();

  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [clienteActivoId, setClienteActivoId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Nota nueva en la bitácora
  const [textoNota, setTextoNota] = useState("");
  const [tipoNota, setTipoNota] = useState<NotaCliente["tipo"]>("whatsapp");

  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    email: "",
    dni_cuit: "",
    ciudad_origen: "Cipolletti",
    tipo: "comprador" as TipoCliente,
    estado: "activo" as EstadoCliente,
    presupuesto_usd: "",
    zona_interes: "Cipolletti",
    propiedad_interes: "",
    origen: "WhatsApp Directo",
    prioridad: "alta" as "alta" | "media" | "baja",
    etiquetasTexto: "",
    proximo_contacto: new Date().toISOString().split("T")[0],
    notaInicial: "",
  });

  useEffect(() => {
    if (searchParams.get("action") === "new") {
      abrirNuevo();
    }
  }, [searchParams]);

  const abrirNuevo = () => {
    setEditingId(null);
    setForm({
      nombre: "",
      telefono: "",
      email: "",
      dni_cuit: "",
      ciudad_origen: "Cipolletti",
      tipo: "comprador",
      estado: "activo",
      presupuesto_usd: "",
      zona_interes: "Cipolletti",
      propiedad_interes: "",
      origen: "WhatsApp Directo",
      prioridad: "alta",
      etiquetasTexto: "",
      proximo_contacto: new Date().toISOString().split("T")[0],
      notaInicial: "",
    });
    setModalOpen(true);
  };

  const abrirEdicion = (c: ClienteCRM) => {
    setEditingId(c.id);
    setForm({
      nombre: c.nombre,
      telefono: c.telefono || "",
      email: c.email || "",
      dni_cuit: c.dni_cuit || "",
      ciudad_origen: c.ciudad_origen || "",
      tipo: c.tipo,
      estado: c.estado,
      presupuesto_usd: c.presupuesto_usd ? String(c.presupuesto_usd) : "",
      zona_interes: c.zona_interes || "Cipolletti",
      propiedad_interes: c.propiedad_interes || "",
      origen: c.origen || "WhatsApp Directo",
      prioridad: c.prioridad || "media",
      etiquetasTexto: (c.etiquetas || []).join(", "),
      proximo_contacto: c.proximo_contacto || "",
      notaInicial: "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const existente = editingId
      ? clientes.find((c) => c.id === editingId)
      : undefined;

    const etiquetas = form.etiquetasTexto
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const notas: NotaCliente[] = existente ? [...existente.notas] : [];
    if (!editingId && form.notaInicial.trim()) {
      notas.unshift({
        id: `n-${Date.now()}`,
        fecha: new Date().toISOString(),
        texto: form.notaInicial.trim(),
        tipo: "nota",
      });
    }

    await guardarCliente({
      id: editingId || undefined,
      nombre: form.nombre.trim(),
      telefono: form.telefono.trim(),
      email: form.email.trim(),
      dni_cuit: form.dni_cuit.trim() || undefined,
      ciudad_origen: form.ciudad_origen.trim() || undefined,
      tipo: form.tipo,
      estado: form.estado,
      presupuesto_usd: form.presupuesto_usd
        ? Number(form.presupuesto_usd)
        : null,
      zona_interes: form.zona_interes,
      propiedad_interes: form.propiedad_interes.trim() || undefined,
      origen: form.origen.trim(),
      prioridad: form.prioridad,
      etiquetas,
      notas,
      proximo_contacto: form.proximo_contacto || null,
    });

    setModalOpen(false);
    router.replace("/admin/clientes");
  };

  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/propiedades")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        if (Array.isArray(json.data)) {
          setPropiedades(json.data as Propiedad[]);
        }
      })
      .catch(() => {
        // Fallback silencioso si Firestore no está configurado
      });
    return () => {
      active = false;
    };
  }, []);

  const clienteDetalle = useMemo(
    () => clientes.find((c) => c.id === clienteActivoId) || null,
    [clientes, clienteActivoId],
  );

  const matchesCliente = useMemo(
    () =>
      clienteDetalle
        ? matchPropiedadesParaCliente(clienteDetalle, propiedades, 3)
        : [],
    [clienteDetalle, propiedades],
  );

  const [soloVencidos, setSoloVencidos] = useState(false);
  const hoyISO = new Date().toISOString().slice(0, 10);

  const esSeguimientoVencido = (c: ClienteCRM) =>
    Boolean(
      c.proximo_contacto &&
        c.proximo_contacto < hoyISO &&
        c.estado !== "operacion_cerrada" &&
        c.estado !== "pausado",
    );

  const seguimientosVencidosCount = useMemo(
    () => clientes.filter(esSeguimientoVencido).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clientes, hoyISO],
  );

  const clientesFiltrados = useMemo(() => {
    return clientes.filter((c) => {
      if (filtroTipo !== "todos" && c.tipo !== filtroTipo) return false;
      if (filtroEstado !== "todos" && c.estado !== filtroEstado) return false;
      if (soloVencidos && !esSeguimientoVencido(c)) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase();
        const match = [
          c.nombre,
          c.telefono,
          c.email,
          c.dni_cuit,
          c.zona_interes,
          c.propiedad_interes,
          ...(c.etiquetas || []),
        ]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientes, filtroTipo, filtroEstado, soloVencidos, busqueda, hoyISO]);

  // Métricas de cartera
  const totalCarteraUSD = useMemo(
    () =>
      clientes
        .filter((c) => c.tipo === "comprador" || c.tipo === "inversor")
        .reduce((acc, c) => acc + (c.presupuesto_usd || 0), 0),
    [clientes],
  );
  const enNegociacionCount = clientes.filter(
    (c) => c.estado === "en_negociacion" || c.estado === "reserva_firmada",
  ).length;
  const altaPrioridadCount = clientes.filter(
    (c) => c.prioridad === "alta" && c.estado !== "operacion_cerrada",
  ).length;

  const handleAgregarNota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteDetalle || !textoNota.trim()) return;
    await agregarNotaCliente(clienteDetalle.id, textoNota.trim(), tipoNota);
    setTextoNota("");
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
            CRM Inmobiliario · Cartera Activa
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-medium text-[#161513] mt-1">
            Clientes, Inversores &amp; Propietarios
          </h1>
          <p className="text-sm text-[#5E584F] mt-1">
            Administrá compradores, inversores de lotes, propietarios vendedores
            y seguimiento personalizado.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() =>
              exportCsv(
                `altum-clientes-${new Date().toISOString().slice(0, 10)}.csv`,
                [
                  "Nombre",
                  "Teléfono",
                  "Email",
                  "Tipo",
                  "Estado",
                  "Zona",
                  "Origen",
                  "Prioridad",
                ],
                clientes.map((c) => [
                  c.nombre,
                  c.telefono,
                  c.email ?? "",
                  c.tipo,
                  c.estado,
                  c.zona_interes,
                  c.origen ?? "",
                  c.prioridad,
                ]),
              )
            }
            disabled={clientes.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-4 py-3 text-[12px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors disabled:opacity-40"
          >
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={abrirNuevo}
            className="inline-flex items-center gap-2 rounded-xl bg-dorado px-5 py-3 text-[12px] font-semibold text-tierra shadow-[0_10px_24px_-10px_rgba(184,150,90,0.8)] hover:bg-[#9A783C] transition-all hover:-translate-y-px"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Nuevo cliente</span>
          </button>
        </div>
      </div>

      {/* KPIs de Cartera */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
            Total en Cartera
          </span>
          <p className="mt-2 font-display text-3xl font-semibold text-[#161513] tabular-nums">
            {clientes.length}
          </p>
          <p className="mt-1 text-xs text-[#5E584F]">
            Clientes registrados en seguimiento
          </p>
        </div>

        <div className="rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#9A783C]">
            En Negociación / Reserva
          </span>
          <p className="mt-2 font-display text-3xl font-semibold text-[#9A783C] tabular-nums">
            {enNegociacionCount}
          </p>
          <p className="mt-1 text-xs text-[#5E584F]">
            Operaciones próximas a cierre
          </p>
        </div>

        <div className="rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-emerald-800">
            Demanda Activa (Compras/Inversión)
          </span>
          <p className="mt-2 font-display text-3xl font-semibold text-[#161513] tabular-nums">
            USD {totalCarteraUSD.toLocaleString("es-AR")}
          </p>
          <p className="mt-1 text-xs text-[#5E584F]">
            Capital total buscado por inversores
          </p>
        </div>

        <div className="rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-amber-800">
            Prioridad Alta
          </span>
          <p className="mt-2 font-display text-3xl font-semibold text-[#161513] tabular-nums">
            {altaPrioridadCount}
          </p>
          <p className="mt-1 text-xs text-[#5E584F]">
            Requieren seguimiento prioritario
          </p>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setFiltroTipo("todos")}
            className={`rounded-xl px-3.5 py-2 text-xs transition-colors ${
              filtroTipo === "todos"
                ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                : "text-[#4E4A43] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
            }`}
          >
            Todos ({clientes.length})
          </button>
          {TIPOS_CLIENTE.map((t) => (
            <button
              key={t.id}
              onClick={() => setFiltroTipo(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs transition-colors ${
                filtroTipo === t.id
                  ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                  : "text-[#4E4A43] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSoloVencidos((v) => !v)}
            className={`rounded-xl px-3.5 py-2 text-xs transition-colors border ${
              soloVencidos
                ? "border-amber-600/50 bg-amber-500/15 text-amber-900 font-semibold"
                : "border-transparent text-[#4E4A43] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
            }`}
          >
            Seguimiento vencido ({seguimientosVencidosCount})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
          >
            <option value="todos">Todos los estados</option>
            {ESTADOS_CLIENTE.map((est) => (
              <option key={est.id} value={est.id}>
                {est.label}
              </option>
            ))}
          </select>

          <label className="relative block sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E584F]" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, zona, etiqueta..."
              className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] py-2.5 pl-9 pr-3 text-xs text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Layout Principal: Lista + Panel Ficha 360 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            clienteDetalle ? "lg:col-span-7" : "lg:col-span-12"
          } space-y-3`}
        >
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-2xl bg-[#F7F4EE] animate-pulse"
                />
              ))}
            </div>
          ) : clientesFiltrados.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#161513]/[0.12] py-16 text-center">
              <Users className="mx-auto h-9 w-9 text-[#161513]/25" />
              <p className="mt-3 text-sm text-[#5E584F]">
                No se encontraron clientes con los filtros seleccionados.
              </p>
            </div>
          ) : (
            clientesFiltrados.map((c) => {
              const tipoObj =
                TIPOS_CLIENTE.find((t) => t.id === c.tipo) || TIPOS_CLIENTE[0];
              const estadoObj =
                ESTADOS_CLIENTE.find((e) => e.id === c.estado) ||
                ESTADOS_CLIENTE[0];
              const cleanPhone = c.telefono.replace(/\D/g, "");
              const isSelected = clienteActivoId === c.id;
              const vencido = esSeguimientoVencido(c);

              return (
                <article
                  key={c.id}
                  onClick={() => setClienteActivoId(c.id)}
                  className={`group rounded-2xl border p-5 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#9A783C] bg-[#EFEAE0]/90 ring-1 ring-[#9A783C]/60 shadow-[0_14px_34px_-16px_rgba(154,120,60,0.32)]"
                      : "border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] hover:border-[#9A783C]/45"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-dorado/30 to-dorado/10 font-display text-sm font-bold text-[#9A783C] ring-1 ring-dorado/30">
                        {iniciales(c.nombre)}
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-semibold text-[#161513] group-hover:text-[#9A783C] transition-colors">
                            {c.nombre}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tipoObj.badge}`}
                          >
                            {tipoObj.label}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCFBF8] border border-[#161513]/[0.08] px-2.5 py-0.5 text-[10px] text-[#4E4A43]">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${estadoObj.dot}`}
                            />
                            {estadoObj.label}
                          </span>
                          {vencido && (
                            <span className="rounded-full bg-amber-500/15 border border-amber-600/30 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
                              Seguimiento vencido
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4E4A43]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#9A783C]" />
                            {c.zona_interes}
                          </span>
                          {c.presupuesto_usd && (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                              <DollarSign className="h-3.5 w-3.5" />
                              USD {c.presupuesto_usd.toLocaleString("es-AR")}
                            </span>
                          )}
                          {c.propiedad_interes && (
                            <span className="text-[#5E584F] truncate max-w-xs">
                              · {c.propiedad_interes}
                            </span>
                          )}
                        </div>

                        {c.etiquetas && c.etiquetas.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {c.etiquetas.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-[#FCFBF8] border border-[#161513]/[0.1] px-2 py-0.5 text-[10px] text-[#4E4A43]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Acciones rápidas */}
                    <div
                      className="flex items-center gap-2 self-end sm:self-center shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {cleanPhone && (
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                            `Hola ${c.nombre.split(" ")[0]}, te escribo de ALTUM SCI por tu búsqueda en ${c.zona_interes}.`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Escribir por WhatsApp"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/10 border border-emerald-700/30 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-700 hover:text-white transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span className="hidden md:inline">WhatsApp</span>
                        </a>
                      )}
                      <button
                        onClick={() => abrirEdicion(c)}
                        className="rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] p-2 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                        title="Editar ficha"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Panel Lateral: Ficha 360° y Bitácora del Cliente */}
        {clienteDetalle && (
          <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl border border-[#9A783C]/40 bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#161513]/[0.12] pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A783C] font-semibold">
                  Ficha 360° del Cliente
                </span>
                <h2 className="font-display text-2xl font-semibold text-[#161513] mt-0.5">
                  {clienteDetalle.nombre}
                </h2>
                <p className="text-xs text-[#5E584F]">
                  {clienteDetalle.ciudad_origen || "Patagonia"} · Origen:{" "}
                  {clienteDetalle.origen}
                </p>
              </div>
              <button
                onClick={() => setClienteActivoId(null)}
                className="rounded-lg p-1.5 text-[#5E584F] hover:text-[#161513] hover:bg-[#EFEAE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Botonera de contacto directo */}
            <div className="grid grid-cols-3 gap-2">
              <WhatsAppTemplatesMenu
                nombre={clienteDetalle.nombre}
                telefono={clienteDetalle.telefono}
                zona={clienteDetalle.zona_interes || "Provincia de Río Negro"}
                propiedad={clienteDetalle.propiedad_interes || ""}
                compact
              />
              <a
                href={`tel:${clienteDetalle.telefono}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] py-2.5 px-3 text-xs text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Llamar</span>
              </a>
              <a
                href={`mailto:${clienteDetalle.email}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] py-2.5 px-3 text-xs text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Email</span>
              </a>
            </div>

            {/* Datos clave */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#F7F4EE] p-4 border border-[#161513]/[0.08] text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#5E584F] block">
                  Presupuesto / Valor
                </span>
                <span className="font-display text-base font-bold text-[#9A783C]">
                  {clienteDetalle.presupuesto_usd
                    ? `USD ${clienteDetalle.presupuesto_usd.toLocaleString("es-AR")}`
                    : "A definir"}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#5E584F] block">
                  Zona de Interés
                </span>
                <span className="font-medium text-[#161513]">
                  {clienteDetalle.zona_interes}
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-[#161513]/[0.07]">
                <span className="text-[10px] uppercase tracking-wider text-[#5E584F] block">
                  Propiedad / Búsqueda Específica
                </span>
                <span className="text-[#161513]">
                  {clienteDetalle.propiedad_interes || "Cartera general"}
                </span>
              </div>
              {clienteDetalle.dni_cuit && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#5E584F] block">
                    DNI / CUIT
                  </span>
                  <span className="font-mono text-[#4E4A43]">
                    {clienteDetalle.dni_cuit}
                  </span>
                </div>
              )}
              {clienteDetalle.proximo_contacto && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#5E584F] block">
                    Próximo seguimiento
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                    <Clock className="h-3 w-3" />
                    {clienteDetalle.proximo_contacto}
                  </span>
                </div>
              )}
            </div>

            {/* Cambio rápido de estado */}
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#5E584F] mb-2">
                Etapa de la operación
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {ESTADOS_CLIENTE.map((est) => (
                  <button
                    key={est.id}
                    type="button"
                    onClick={() =>
                      guardarCliente({
                        ...clienteDetalle,
                        estado: est.id,
                      })
                    }
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] border transition-all ${
                      clienteDetalle.estado === est.id
                        ? "border-[#9A783C] bg-[#9A783C]/15 text-[#161513] font-semibold"
                        : "border-[#161513]/[0.08] bg-[#F7F4EE]/80 text-[#4E4A43] hover:text-[#161513]"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${est.dot}`} />
                    <span className="truncate">{est.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Propiedades Compatibles (Matching automático) */}
            <div className="space-y-2.5 pt-2 border-t border-[#161513]/[0.12]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#9A783C] font-semibold">
                  <Sparkles className="h-3 w-3" />
                  Propiedades Compatibles ({matchesCliente.length})
                </span>
                <Link
                  href={`/admin/dossier?cliente=${encodeURIComponent(clienteDetalle.id)}${
                    matchesCliente.length > 0
                      ? `&propiedades=${encodeURIComponent(
                          matchesCliente.map((m) => m.propiedad.id).join(","),
                        )}`
                      : ""
                  }`}
                  className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#9A783C] hover:underline"
                >
                  Armar dossier
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              {matchesCliente.length === 0 ? (
                <p className="rounded-xl bg-[#F7F4EE] border border-[#161513]/[0.08] px-3 py-2.5 text-[11px] text-[#5E584F]">
                  Sin coincidencias en el catálogo actual para esta búsqueda.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {matchesCliente.map((m) => (
                    <div
                      key={m.propiedad.id}
                      className="rounded-xl border border-[#161513]/[0.08] bg-[#F7F4EE] px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#161513] truncate">
                          {m.propiedad.titulo}
                        </span>
                        <span className="shrink-0 rounded-md bg-[#9A783C]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#9A783C]">
                          {m.score}%
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#5E584F] truncate">
                        {m.propiedad.ciudad}
                        {m.razones.length ? ` · ${m.razones.slice(0, 2).join(" · ")}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bitácora de Seguimiento */}
            <div className="space-y-3 pt-2 border-t border-[#161513]/[0.12]">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#9A783C] font-semibold">
                Bitácora de Seguimiento ({clienteDetalle.notas?.length || 0})
              </span>

              <form onSubmit={handleAgregarNota} className="space-y-2">
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "whatsapp", label: "WhatsApp" },
                      { id: "llamada", label: "Llamada" },
                      { id: "visita", label: "Visita" },
                      { id: "propuesta", label: "Propuesta" },
                      { id: "nota", label: "Nota" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTipoNota(t.id)}
                      className={`rounded-lg px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                        tipoNota === t.id
                          ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                          : "bg-[#EFEAE0]/80 text-[#5E584F] hover:text-[#161513]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={textoNota}
                    onChange={(e) => setTextoNota(e.target.value)}
                    placeholder="Registrar avance, oferta o comentario..."
                    className="flex-1 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2 text-xs text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-xl bg-dorado px-3.5 py-2 text-xs font-semibold text-tierra hover:bg-[#9A783C]"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>

              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {!clienteDetalle.notas || clienteDetalle.notas.length === 0 ? (
                  <p className="text-xs text-[#5E584F] py-4 text-center">
                    Sin notas registradas todavía.
                  </p>
                ) : (
                  clienteDetalle.notas.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#161513]/[0.08] bg-[#F7F4EE] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] text-[#5E584F]">
                        <span className="uppercase tracking-wider font-semibold text-[#9A783C]">
                          {n.tipo || "nota"}
                        </span>
                        <span>
                          {new Date(n.fecha).toLocaleDateString("es-AR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-[#161513] leading-relaxed">{n.texto}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer ficha */}
            <div className="flex items-center justify-between pt-3 border-t border-[#161513]/[0.12] text-xs">
              <button
                onClick={() => abrirEdicion(clienteDetalle)}
                className="inline-flex items-center gap-1.5 text-[#9A783C] hover:underline"
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Editar todos los datos</span>
              </button>
              <button
                onClick={() => {
                  if (
                    confirm(
                      `¿Eliminar a ${clienteDetalle.nombre} de la cartera?`,
                    )
                  ) {
                    eliminarCliente(clienteDetalle.id);
                    setClienteActivoId(null);
                  }
                }}
                className="inline-flex items-center gap-1 text-red-700/70 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Cliente */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161513]/55 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-[#161513]/[0.12] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-6 md:p-8 my-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#161513]/[0.12] pb-4 mb-6">
              <div>
                <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
                  CRM ALTUM SCI
                </span>
                <h2 className="font-display text-2xl text-[#161513] font-medium mt-0.5">
                  {editingId ? "Editar Ficha de Cliente" : "Nuevo Cliente en Cartera"}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-[#5E584F] hover:text-[#161513] hover:bg-[#EFEAE0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#9A783C] font-semibold mb-1">
                    Nombre y Apellido / Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nombre}
                    onChange={(e) =>
                      setForm({ ...form, nombre: e.target.value })
                    }
                    placeholder="Ej: Martín Echeverría"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#9A783C] font-semibold mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.telefono}
                    onChange={(e) =>
                      setForm({ ...form, telefono: e.target.value })
                    }
                    placeholder="+54 9 299 000-0000"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="cliente@email.com"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    DNI / CUIT
                  </label>
                  <input
                    type="text"
                    value={form.dni_cuit}
                    onChange={(e) =>
                      setForm({ ...form, dni_cuit: e.target.value })
                    }
                    placeholder="20-00000000-0"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Ciudad de Residencia
                  </label>
                  <input
                    type="text"
                    value={form.ciudad_origen}
                    onChange={(e) =>
                      setForm({ ...form, ciudad_origen: e.target.value })
                    }
                    placeholder="Cipolletti / General Roca"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Perfil
                  </label>
                  <select
                    value={form.tipo}
                    onChange={(e) =>
                      setForm({ ...form, tipo: e.target.value as TipoCliente })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    {TIPOS_CLIENTE.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Estado
                  </label>
                  <select
                    value={form.estado}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estado: e.target.value as EstadoCliente,
                      })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    {ESTADOS_CLIENTE.map((est) => (
                      <option key={est.id} value={est.id}>
                        {est.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Presupuesto USD
                  </label>
                  <input
                    type="number"
                    value={form.presupuesto_usd}
                    onChange={(e) =>
                      setForm({ ...form, presupuesto_usd: e.target.value })
                    }
                    placeholder="Ej: 65000"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Prioridad
                  </label>
                  <select
                    value={form.prioridad}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        prioridad: e.target.value as "alta" | "media" | "baja",
                      })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    <option value="alta">Alta Prioridad</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Zona de Interés
                  </label>
                  <select
                    value={form.zona_interes}
                    onChange={(e) =>
                      setForm({ ...form, zona_interes: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    {ZONAS.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Propiedad o Requerimiento Específico
                  </label>
                  <input
                    type="text"
                    value={form.propiedad_interes}
                    onChange={(e) =>
                      setForm({ ...form, propiedad_interes: e.target.value })
                    }
                    placeholder="Ej: Casa 3 dorm. en Cipolletti / Chacra en General Roca"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Etiquetas (separadas por coma)
                  </label>
                  <input
                    type="text"
                    value={form.etiquetasTexto}
                    onChange={(e) =>
                      setForm({ ...form, etiquetasTexto: e.target.value })
                    }
                    placeholder="Contado USD, Bariloche, Escritura inmediata"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Fecha Próximo Contacto
                  </label>
                  <input
                    type="date"
                    value={form.proximo_contacto}
                    onChange={(e) =>
                      setForm({ ...form, proximo_contacto: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              {!editingId && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Nota Inicial de Seguimiento
                  </label>
                  <textarea
                    rows={2}
                    value={form.notaInicial}
                    onChange={(e) =>
                      setForm({ ...form, notaInicial: e.target.value })
                    }
                    placeholder="Detalles de la primera conversación, horarios disponibles para visita, etc."
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] p-3 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              )}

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
                  {editingId ? "Guardar Cambios" : "Registrar Cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminClientesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-[#5E584F] text-sm">
          Cargando cartera de clientes...
        </div>
      }
    >
      <ClientesCRMContent />
    </Suspense>
  );
}
