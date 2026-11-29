"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  Search,
  Mail,
  Phone,
  MessageCircle,
  Inbox,
  Clock,
  UserPlus,
  CalendarPlus,
  LayoutGrid,
  List,
  Check,
  Download,
  Trash2,
  Calendar,
} from "lucide-react";
import { useCRM } from "@/lib/use-crm";
import {
  AdminConfirmModal,
  AdminErrorBanner,
  exportCsv,
} from "@/components/admin/AdminUI";
import { WhatsAppTemplatesMenu } from "@/components/admin/WhatsAppTemplatesMenu";

interface LeadItem {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  mensaje: string | null;
  propiedad_id?: string | null;
  origen?: string | null;
  tipo_consulta?: string | null;
  detalle?: Record<string, string | number> | null;
  estado: "nuevo" | "contactado" | "en_seguimiento" | "cerrado";
  created_at: string;
}

const ESTADOS: {
  id: LeadItem["estado"];
  label: string;
  dot: string;
  active: string;
}[] = [
  {
    id: "nuevo",
    label: "Nuevo",
    dot: "bg-dorado",
    active: "bg-[#161513] text-[#F7F4EE]",
  },
  {
    id: "contactado",
    label: "Contactado",
    dot: "bg-sky-400",
    active: "bg-sky-400 text-[#06101f]",
  },
  {
    id: "en_seguimiento",
    label: "En Seguimiento",
    dot: "bg-violet-400",
    active: "bg-violet-400 text-[#100820]",
  },
  {
    id: "cerrado",
    label: "Cerrado / Ganado",
    dot: "bg-emerald-400",
    active: "bg-emerald-400 text-[#04140c]",
  },
];

const iniciales = (n: string) =>
  n
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

function hace(fecha: string) {
  const min = Math.floor((Date.now() - new Date(fecha).getTime()) / 60000);
  if (min < 60) return `hace ${Math.max(min, 1)} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `hace ${d} días`;
  return new Date(fecha).toLocaleDateString("es-AR");
}

export default function AdminLeadsPage() {
  const router = useRouter();
  const { leadsMeta, guardarLeadMeta, guardarCliente, guardarEvento } =
    useCRM();

  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [vista, setVista] = useState<"lista" | "kanban">("lista");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroOrigen, setFiltroOrigen] = useState<
    "todos" | "tasacion_oficial" | "contacto"
  >("todos");
  const [busqueda, setBusqueda] = useState("");
  const [notificacion, setNotificacion] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    id: string;
    nombre: string;
  } | null>(null);

  const notify = (msg: string) => {
    setNotificacion(msg);
    setTimeout(() => setNotificacion(null), 4000);
  };

  const cargarLeads = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/admin/leads");
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        setLeads(data.data);
      } else {
        setApiError(
          data.error ||
            "No se pudieron cargar las consultas. Verificá la conexión a Firestore.",
        );
      }
    } catch {
      setApiError("Error al conectar con /api/admin/leads.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarLeads();
  }, []);

  const handleCambiarEstado = async (id: string, nuevoEstado: string) => {
    const previo = leads;
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, estado: nuevoEstado as LeadItem["estado"] } : l,
      ),
    );
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado: nuevoEstado }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error();
    } catch {
      setLeads(previo);
      setApiError("No se pudo actualizar el estado del lead.");
    }
  };

  const ejecutarEliminarLead = async () => {
    if (!confirmDelete) return;
    const { id, nombre } = confirmDelete;
    setConfirmDelete(null);
    const previo = leads;
    setLeads((prev) => prev.filter((l) => l.id !== id));
    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify(`Consulta de "${nombre}" eliminada.`);
      } else {
        setLeads(previo);
        setApiError(data.error || "No se pudo eliminar la consulta.");
      }
    } catch {
      setLeads(previo);
      setApiError("Error de conexión al eliminar la consulta.");
    }
  };

  const handleConvertirACliente = async (l: LeadItem) => {
    const esTasacion =
      l.origen === "tasador" ||
      (l.mensaje || "").toLowerCase().includes("tasac");
    const zona =
      (l.detalle?.localidad as string) ||
      (l.detalle?.ciudad as string) ||
      "Cipolletti";
    await guardarCliente({
      nombre: l.nombre,
      telefono: l.telefono || "+54 9 299",
      email: l.email || "",
      tipo: esTasacion ? "vendedor" : "comprador",
      estado: "activo",
      zona_interes: zona,
      propiedad_interes: l.mensaje || "Consulta desde la web",
      origen: l.origen || "Formulario Web",
      prioridad: "alta",
      etiquetas: [
        "Lead Web",
        l.origen || "Landing",
        l.detalle?.utm_campaign ? String(l.detalle.utm_campaign) : "",
      ].filter(Boolean),
      notas: l.mensaje
        ? [
            {
              id: `n-${Date.now()}`,
              fecha: new Date().toISOString(),
              texto: `Consulta original: ${l.mensaje}`,
              tipo: "nota",
            },
          ]
        : [],
      proximo_contacto: new Date().toISOString().split("T")[0],
    });
    await guardarLeadMeta(l.id, { convertido_cliente_id: "convertido" });
    if (l.estado === "nuevo") {
      handleCambiarEstado(l.id, "en_seguimiento");
    }
    notify(`"${l.nombre}" fue sumado a Clientes & Cartera CRM.`);
  };

  const handleAgendarVisitaRapida = async (l: LeadItem) => {
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    const fechaISO =
      (typeof l.detalle?.agenda_fecha === "string" && l.detalle.agenda_fecha) ||
      manana.toISOString().split("T")[0];
    const esTarde = String(l.detalle?.agenda_franja || "")
      .toLowerCase()
      .includes("tarde");
    const modalidad = String(l.detalle?.agenda_modalidad || "");
    await guardarEvento({
      titulo:
        modalidad === "videollamada"
          ? `Videollamada Privada · ${l.nombre}`
          : `Seguimiento / Visita · ${l.nombre}`,
      tipo: modalidad === "videollamada" ? "reunion" : "visita",
      estado: "confirmado",
      fecha: fechaISO,
      hora_inicio: esTarde ? "16:30" : "10:30",
      hora_fin: esTarde ? "17:15" : "11:15",
      ubicacion:
        modalidad === "videollamada"
          ? "Videollamada privada"
          : "Oficina Cipolletti / A coordinar",
      cliente_nombre: l.nombre,
      cliente_telefono: l.telefono || undefined,
      notas: l.mensaje || undefined,
    });
    notify(`Reunión agendada para ${fechaISO} en el Calendario.`);
  };

  const conteo = useMemo(() => {
    const c: Record<string, number> = { todos: leads.length };
    for (const l of leads)
      c[l.estado || "nuevo"] = (c[l.estado || "nuevo"] ?? 0) + 1;
    return c;
  }, [leads]);

  const tasacionesCount = useMemo(
    () =>
      leads.filter(
        (l) =>
          l.origen === "tasacion_oficial" ||
          l.tipo_consulta === "tasacion_oficial",
      ).length,
    [leads],
  );

  const leadsFiltrados = leads.filter((l) => {
    if (filtroEstado !== "todos" && (l.estado || "nuevo") !== filtroEstado)
      return false;
    const esTasacion =
      l.origen === "tasacion_oficial" ||
      l.tipo_consulta === "tasacion_oficial";
    if (filtroOrigen === "tasacion_oficial" && !esTasacion) return false;
    if (filtroOrigen === "contacto" && esTasacion) return false;
    if (busqueda) {
      const q = busqueda.toLowerCase();
      const detStr = l.detalle ? Object.values(l.detalle).join(" ") : "";
      return [l.nombre, l.email, l.telefono, l.mensaje, l.origen, detStr]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    }
    return true;
  });

  const handleExportarCsv = () => {
    exportCsv(
      `altum-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Fecha",
        "Nombre",
        "Email",
        "Teléfono",
        "Estado",
        "Origen",
        "UTM Source",
        "UTM Campaign",
        "Agenda",
        "Mensaje",
      ],
      leadsFiltrados.map((l) => [
        l.created_at,
        l.nombre,
        l.email,
        l.telefono ?? "",
        l.estado,
        l.origen ?? "",
        String(l.detalle?.utm_source ?? ""),
        String(l.detalle?.utm_campaign ?? ""),
        l.detalle?.agenda_fecha
          ? `${l.detalle.agenda_fecha} (${l.detalle.agenda_franja ?? ""})`
          : "",
        l.mensaje ?? "",
      ]),
    );
    notify(`Exportados ${leadsFiltrados.length} leads a CSV.`);
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
            Pipeline Comercial &amp; Web
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-medium text-[#161513] mt-1">
            Consultas, Tasaciones &amp; Leads
          </h1>
          <p className="text-sm text-[#5E584F] mt-1">
            Gestioná cada consulta entrante, agregá notas y convertila en
            cliente o visita agendada con un clic.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <div className="flex rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-1">
            <button
              onClick={() => setVista("lista")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                vista === "lista"
                  ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                  : "text-[#4E4A43] hover:text-[#161513]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Lista</span>
            </button>
            <button
              onClick={() => setVista("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                vista === "kanban"
                  ? "bg-[#161513] text-[#F7F4EE] font-semibold"
                  : "text-[#4E4A43] hover:text-[#161513]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Pipeline</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportarCsv}
            disabled={leadsFiltrados.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.12] px-4 py-2.5 text-[12px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            CSV
          </button>

          <button
            onClick={cargarLeads}
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.12] px-4 py-2.5 text-[12px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
        </div>
      </div>

      {notificacion && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            <span>{notificacion}</span>
          </div>
          <button
            onClick={() => router.push("/admin/clientes")}
            className="text-[#9A783C] underline text-xs"
          >
            Ir a Clientes →
          </button>
        </div>
      )}

      <AdminErrorBanner message={apiError} onRetry={cargarLeads} />

      {/* Filtros */}
      <div className="space-y-2.5 rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-2.5">
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#161513]/[0.07]">
          {(
            [
              { id: "todos", label: `Todos los orígenes (${leads.length})` },
              {
                id: "tasacion_oficial",
                label: `Tasación Oficial 48 hs (${tasacionesCount})`,
              },
              {
                id: "contacto",
                label: `Consultas generales (${leads.length - tasacionesCount})`,
              },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setFiltroOrigen(o.id)}
              className={`rounded-xl px-3 py-1.5 text-xs transition-colors ${
                filtroOrigen === o.id
                  ? o.id === "tasacion_oficial"
                    ? "bg-[#9A783C] text-[#FCFBF8] font-semibold"
                    : "bg-[#161513] text-[#F7F4EE] font-semibold"
                  : "bg-[#F7F4EE] text-[#4E4A43] hover:text-[#161513]"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: "todos", label: "Todos", dot: "bg-[#5E584F]" },
              ...ESTADOS,
            ].map((tab) => {
              const active = filtroEstado === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFiltroEstado(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] transition-colors ${
                    active
                      ? "bg-[#EAE3D6] text-[#161513]"
                      : "text-[#5E584F] hover:text-[#161513] hover:bg-[#F7F4EE]"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${tab.dot}`} />
                  {tab.label}
                  <span
                    className={`rounded-md px-1.5 text-[10px] tabular-nums ${
                      active
                        ? "bg-[#9A783C]/15 text-[#9A783C]"
                        : "bg-[#EFEAE0] text-[#5E584F]"
                    }`}
                  >
                    {conteo[tab.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="relative block lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E584F]" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, mail o mensaje…"
              className="w-full rounded-xl border border-[#161513]/[0.09] bg-[#F7F4EE] py-2.5 pl-9 pr-3 text-[13px] text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Contenido */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-[#F7F4EE] animate-pulse"
            />
          ))}
        </div>
      ) : leadsFiltrados.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#161513]/[0.12] py-20 text-center">
          <Inbox className="mx-auto h-9 w-9 text-[#161513]/25" strokeWidth={1.5} />
          <p className="mt-3 text-sm text-[#5E584F]">
            {busqueda
              ? "Ninguna consulta coincide con la búsqueda."
              : "No hay consultas en esta categoría."}
          </p>
        </div>
      ) : vista === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {ESTADOS.map((col) => {
            const items = leadsFiltrados.filter(
              (l) => (l.estado || "nuevo") === col.id,
            );
            return (
              <div
                key={col.id}
                className="rounded-3xl border border-[#161513]/[0.09] bg-[#EFEAE0]/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#161513]/[0.08] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                    <h2 className="font-display text-sm font-semibold text-[#161513]">
                      {col.label}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#EFEAE0] px-2 py-0.5 text-[11px] font-semibold text-[#4E4A43]">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[#5E584F]">
                    Sin consultas
                  </p>
                ) : (
                  <div className="space-y-3">
                    {items.map((l) => {
                      const cleanPhone = l.telefono
                        ? l.telefono.replace(/\D/g, "")
                        : null;
                      return (
                        <div
                          key={l.id}
                          className="rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-[#161513] truncate">
                              {l.nombre}
                            </span>
                            <span className="text-[10px] text-[#5E584F] shrink-0">
                              {hace(l.created_at)}
                            </span>
                          </div>
                          <p className="text-xs text-[#4E4A43] line-clamp-3">
                            {l.mensaje || "Sin mensaje."}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#161513]/[0.08]">
                            {cleanPhone ? (
                              <a
                                href={`https://wa.me/${cleanPhone}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-emerald-800 font-semibold"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            ) : (
                              <span />
                            )}
                            <button
                              onClick={() => handleConvertirACliente(l)}
                              className="inline-flex items-center gap-1 text-[11px] text-[#9A783C] hover:underline"
                            >
                              <UserPlus className="h-3 w-3" />A Cartera
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {leadsFiltrados.map((l) => {
            const estado = l.estado || "nuevo";
            const cleanPhone = l.telefono
              ? l.telefono.replace(/\D/g, "")
              : null;
            const waUrl = cleanPhone
              ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                  `Hola ${l.nombre}, soy Estela Mari Rojas de ALTUM SCI en respuesta a tu consulta inmobiliaria.`,
                )}`
              : null;
            const esNuevo = estado === "nuevo";
            const meta = leadsMeta[l.id];

            return (
              <article
                key={l.id}
                className={`relative overflow-hidden rounded-2xl border bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-5 lg:p-6 transition-colors ${
                  esNuevo
                    ? "border-[#9A783C]/35"
                    : "border-[#161513]/[0.09] hover:border-[#161513]/15"
                }`}
              >
                {esNuevo && (
                  <span
                    className="absolute left-0 top-0 bottom-0 w-[3px] bg-dorado"
                    aria-hidden="true"
                  />
                )}

                <div className="flex flex-col lg:flex-row gap-5">
                  <div className="flex gap-4 min-w-0 flex-1">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-dorado/35 to-dorado/10 text-[13px] font-semibold text-[#9A783C]">
                      {iniciales(l.nombre) || "?"}
                    </span>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-display text-lg font-semibold text-[#161513]">
                          {l.nombre}
                        </h3>
                        {l.origen && (
                          <span className="rounded-md bg-[#EFEAE0] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#4E4A43]">
                            {l.origen}
                          </span>
                        )}
                        {meta?.convertido_cliente_id && (
                          <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                            ✓ En Cartera CRM
                          </span>
                        )}
                        <span
                          className="inline-flex items-center gap-1 text-[11px] text-[#5E584F]"
                          title={new Date(l.created_at).toLocaleString("es-AR")}
                        >
                          <Clock className="h-3 w-3" />
                          {hace(l.created_at)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-[#4E4A43]">
                        {l.email && (
                          <a
                            href={`mailto:${l.email}`}
                            className="inline-flex items-center gap-1.5 hover:text-[#9A783C]"
                          >
                            <Mail className="h-3.5 w-3.5" /> {l.email}
                          </a>
                        )}
                        {l.telefono && (
                          <a
                            href={`tel:${l.telefono}`}
                            className="inline-flex items-center gap-1.5 hover:text-[#9A783C]"
                          >
                            <Phone className="h-3.5 w-3.5" /> {l.telefono}
                          </a>
                        )}
                      </div>

                      <p className="rounded-xl border border-[#161513]/[0.07] bg-[#F7F4EE]/80 px-4 py-3 text-[13px] leading-relaxed text-[#4E4A43] whitespace-pre-line">
                        {l.mensaje || "Sin mensaje adicional."}
                      </p>

                      {/* Nota interna rápida de la consulta */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          defaultValue={meta?.notas || ""}
                          onBlur={(e) =>
                            guardarLeadMeta(l.id, { notas: e.target.value })
                          }
                          placeholder="Agregar nota interna sobre esta consulta..."
                          className="flex-1 rounded-xl border border-[#161513]/[0.08] bg-[#F7F4EE] px-3 py-1.5 text-xs text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
                        />
                      </div>

                      {/* Datos estructurados: Agenda Privada, UTM, Tasador o Sumate */}
                      {l.detalle && Object.keys(l.detalle).length > 0 && (
                        <div className="space-y-2 pt-1">
                          {l.detalle.agenda_fecha && (
                            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#9A783C]/40 bg-[#9A783C]/10 px-3 py-2 text-[11px] text-[#9A783C]">
                              <Calendar className="h-3.5 w-3.5 shrink-0" />
                              <span className="font-semibold">
                                Reunión solicitada:
                              </span>
                              <span>
                                {String(l.detalle.agenda_modalidad || "Reunión")}{" "}
                                · {String(l.detalle.agenda_fecha)} ·{" "}
                                {String(l.detalle.agenda_franja || "")}
                              </span>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1.5">
                            {Object.entries(l.detalle)
                              .filter(
                                ([k, v]) =>
                                  Boolean(v) &&
                                  !k.startsWith("agenda_"),
                              )
                              .map(([k, v]) => (
                                <span
                                  key={k}
                                  className="rounded-lg border border-[#161513]/[0.12] bg-[#F7F4EE] px-2.5 py-0.5 text-[10px] text-[#4E4A43]"
                                >
                                  <strong className="text-[#9A783C] font-medium">
                                    {k}:
                                  </strong>{" "}
                                  {String(v)}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 lg:w-64 shrink-0">
                    {waUrl && (
                      <WhatsAppTemplatesMenu
                        nombre={l.nombre}
                        telefono={l.telefono}
                        zona={
                          (l.detalle?.localidad as string) ||
                          (l.detalle?.ciudad as string) ||
                          "Provincia de Río Negro"
                        }
                        propiedad={
                          (l.detalle?.propiedad as string) ||
                          (l.detalle?.tipo as string) ||
                          ""
                        }
                      />
                    )}

                    {/* Botones de acción CRM */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleConvertirACliente(l)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#9A783C]/40 bg-[#9A783C]/10 px-2.5 py-2 text-[11px] font-semibold text-[#9A783C] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Sumar Cliente</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAgendarVisitaRapida(l)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-2.5 py-2 text-[11px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>
                          {l.detalle?.agenda_fecha ? "Confirmar cita" : "Agendar"}
                        </span>
                      </button>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
                          Etapa del Pipeline
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({ id: l.id, nombre: l.nombre })
                          }
                          title="Eliminar consulta"
                          className="inline-flex items-center gap-1 text-[10px] text-red-600/75 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#161513]/[0.09] bg-[#F7F4EE] p-1">
                        {ESTADOS.map((e) => (
                          <button
                            key={e.id}
                            onClick={() =>
                              estado !== e.id && handleCambiarEstado(l.id, e.id)
                            }
                            className={`rounded-lg px-2 py-1.5 text-[11px] transition-colors ${
                              estado === e.id
                                ? `${e.active} font-semibold`
                                : "text-[#5E584F] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
                            }`}
                          >
                            {e.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Eliminar consulta"
        description={
          confirmDelete
            ? `¿Confirmás eliminar permanentemente la consulta de "${confirmDelete.nombre}"?`
            : ""
        }
        confirmLabel="Sí, eliminar"
        onConfirm={ejecutarEliminarLead}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
