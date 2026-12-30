"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  Users,
  MapPin,
  Sparkles,
  ArrowUpRight,
  Target,
  CheckCircle2,
  CalendarDays,
  RefreshCw,
  Download,
} from "lucide-react";
import { useCRM } from "@/lib/use-crm";
import { Propiedad } from "@/lib/supabase/types";
import { exportCsv } from "@/components/admin/AdminUI";

interface LeadRow {
  id: string;
  nombre: string;
  origen?: string;
  estado?: string;
  mensaje?: string;
  created_at: string;
  detalle?: Record<string, unknown>;
}

const PLAZAS_RIO_NEGRO = [
  "Cipolletti",
  "Bariloche",
  "General Roca",
  "Catriel",
  "Viedma / Las Grutas",
];

function normalizarPlaza(texto: string): string {
  const t = texto.toLowerCase();
  if (t.includes("cipolletti") || t.includes("cipoletti")) return "Cipolletti";
  if (t.includes("bariloche") || t.includes("nahuel") || t.includes("llao"))
    return "Bariloche";
  if (t.includes("roca")) return "General Roca";
  if (t.includes("catriel")) return "Catriel";
  if (t.includes("viedma") || t.includes("grutas") || t.includes("san antonio"))
    return "Viedma / Las Grutas";
  return "Otras plazas RN";
}

export default function AdminAnaliticaPage() {
  const { clientes, tareas, eventos, leadsMeta } = useCRM();
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [loading, setLoading] = useState(true);
  const [offlineNote, setOfflineNote] = useState(false);

  const cargar = async () => {
    setLoading(true);
    setOfflineNote(false);
    try {
      const [rLeads, rProps] = await Promise.all([
        fetch("/api/admin/leads").then((r) => r.json()).catch(() => ({ success: false })),
        fetch("/api/admin/propiedades").then((r) => r.json()).catch(() => ({ success: false })),
      ]);
      if (rLeads.success && Array.isArray(rLeads.data)) {
        setLeads(rLeads.data);
      } else {
        setOfflineNote(true);
      }
      if (rProps.success && Array.isArray(rProps.data)) {
        setPropiedades(rProps.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  // 1. Embudo de conversión real
  const funnel = useMemo(() => {
    const total = leads.length;
    const contactados = leads.filter(
      (l) => l.estado && l.estado !== "nuevo",
    ).length;
    const seguimiento = leads.filter(
      (l) => l.estado === "en_seguimiento" || l.estado === "cerrado",
    ).length;
    const enCrm = Math.max(
      Object.values(leadsMeta || {}).filter((m) => m.convertido_cliente_id).length,
      clientes.length,
    );
    const cerrados =
      leads.filter((l) => l.estado === "cerrado").length +
      clientes.filter((c) => c.estado === "operacion_cerrada").length;

    const base = Math.max(total, enCrm, 1);
    return [
      { label: "Consultas Recibidas", count: total, pct: Math.round((total / base) * 100), color: "#9A783C" },
      { label: "Contactadas", count: contactados, pct: Math.round((contactados / base) * 100), color: "#B08D50" },
      { label: "En Seguimiento", count: seguimiento, pct: Math.round((seguimiento / base) * 100), color: "#7D6230" },
      { label: "En Cartera CRM", count: enCrm, pct: Math.round((enCrm / base) * 100), color: "#3A5A40" },
      { label: "Operaciones Cerradas", count: cerrados, pct: Math.round((cerrados / base) * 100), color: "#161513" },
    ];
  }, [leads, leadsMeta, clientes]);

  // 2. Orígenes y campañas UTM
  const origenes = useMemo(() => {
    const map = new Map<string, { canal: string; leads: number; utm?: string }>();
    for (const l of leads) {
      const utmSource = typeof l.detalle?.utm_source === "string" ? l.detalle.utm_source : "";
      const utmCampaign = typeof l.detalle?.utm_campaign === "string" ? l.detalle.utm_campaign : "";
      const key = utmSource
        ? `${utmSource}${utmCampaign ? ` / ${utmCampaign}` : ""}`
        : l.origen || "Formulario Web";
      const prev = map.get(key) || { canal: key, leads: 0, utm: utmCampaign || undefined };
      prev.leads += 1;
      map.set(key, prev);
    }
    for (const c of clientes) {
      const key = c.origen || "Cartera Directa";
      if (leads.length === 0) {
        const prev = map.get(key) || { canal: key, leads: 0 };
        prev.leads += 1;
        map.set(key, prev);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.leads - a.leads).slice(0, 6);
  }, [leads, clientes]);

  // 3. Demanda vs Oferta por Plaza de Río Negro
  const plazasData = useMemo(() => {
    const counts = new Map<string, { demanda: number; propiedades: number }>();
    for (const p of PLAZAS_RIO_NEGRO) {
      counts.set(p, { demanda: 0, propiedades: 0 });
    }
    for (const c of clientes) {
      const plaza = normalizarPlaza(c.zona_interes || "");
      const row = counts.get(plaza) || { demanda: 0, propiedades: 0 };
      row.demanda += 1;
      counts.set(plaza, row);
    }
    for (const l of leads) {
      const rawZona =
        String(l.detalle?.localidad || l.detalle?.ciudad || l.mensaje || "");
      const plaza = normalizarPlaza(rawZona);
      if (counts.has(plaza)) {
        const row = counts.get(plaza)!;
        row.demanda += 1;
      }
    }
    for (const prop of propiedades) {
      const plaza = normalizarPlaza(prop.ciudad || "");
      const row = counts.get(plaza) || { demanda: 0, propiedades: 0 };
      row.propiedades += 1;
      counts.set(plaza, row);
    }
    return PLAZAS_RIO_NEGRO.map((nombre) => ({
      nombre,
      ...(counts.get(nombre) || { demanda: 0, propiedades: 0 }),
    }));
  }, [clientes, leads, propiedades]);

  const maxPlazaVal = useMemo(
    () =>
      Math.max(
        1,
        ...plazasData.map((d) => Math.max(d.demanda, d.propiedades)),
      ),
    [plazasData],
  );

  const capitalActivoUSD = useMemo(
    () =>
      clientes
        .filter((c) => c.estado !== "pausado" && c.estado !== "operacion_cerrada")
        .reduce((acc, c) => acc + (c.presupuesto_usd || 0), 0),
    [clientes],
  );

  const tareasCompletadasPct = useMemo(() => {
    if (tareas.length === 0) return 100;
    const done = tareas.filter((t) => t.estado === "completada").length;
    return Math.round((done / tareas.length) * 100);
  }, [tareas]);

  const tasaConversion = useMemo(() => {
    if (leads.length === 0) return clientes.length > 0 ? 100 : 0;
    const conv = Math.min(
      leads.length,
      Object.values(leadsMeta || {}).filter((m) => m.convertido_cliente_id).length +
        leads.filter((l) => l.estado === "cerrado").length,
    );
    return Math.round((conv / leads.length) * 100);
  }, [leads, leadsMeta, clientes.length]);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9A783C]">
            Inteligencia Comercial · Río Negro
          </span>
          <h1 className="font-display text-3xl font-semibold text-[#161513] mt-1">
            Analítica &amp; Embudo Real
          </h1>
          <p className="text-xs text-[#4E4A43] mt-1">
            Conversión de consultas, campañas UTM y demanda activa por plaza de la Provincia de Río Negro.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportCsv(
                `altum-analitica-${new Date().toISOString().slice(0, 10)}.csv`,
                ["Plaza Río Negro", "Demanda (Clientes + Leads)", "Propiedades en Cartera"],
                plazasData.map((p) => [p.nombre, p.demanda, p.propiedades]),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#161513]/[0.14] bg-[#FCFBF8] px-3.5 py-2 text-xs font-medium text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={cargar}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#161513]/[0.14] bg-[#FCFBF8] px-3.5 py-2 text-xs font-medium text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
          <Link
            href="/admin/dossier"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#161513] px-4 py-2 text-xs font-semibold text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Crear Dossier
          </Link>
        </div>
      </div>

      {offlineNote && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Mostrando métricas locales del CRM. Al conectar Firestore en producción, los leads web y propiedades se sincronizarán automáticamente aquí.
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
          <div className="flex items-center justify-between text-[#5E584F]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Capital en Negociación
            </span>
            <TrendingUp className="h-4 w-4 text-[#9A783C]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#161513] mt-2">
            USD {capitalActivoUSD.toLocaleString("es-AR")}
          </p>
          <p className="text-[11px] text-[#5E584F] mt-1">
            {clientes.length} clientes activos en CRM
          </p>
        </div>

        <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
          <div className="flex items-center justify-between text-[#5E584F]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Conversión a CRM
            </span>
            <Target className="h-4 w-4 text-[#9A783C]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#161513] mt-2">
            {tasaConversion}%
          </p>
          <p className="text-[11px] text-[#5E584F] mt-1">
            Sobre {leads.length} consultas web registradas
          </p>
        </div>

        <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
          <div className="flex items-center justify-between text-[#5E584F]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Visitas &amp; Agenda
            </span>
            <CalendarDays className="h-4 w-4 text-[#9A783C]" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#161513] mt-2">
            {eventos.filter((e) => e.tipo !== "contenido").length}
          </p>
          <p className="text-[11px] text-[#5E584F] mt-1">
            Reuniones y recorridos coordinados
          </p>
        </div>

        <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
          <div className="flex items-center justify-between text-[#5E584F]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Ejecución de Tareas
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="font-display text-3xl font-semibold text-[#161513] mt-2">
            {tareasCompletadasPct}%
          </p>
          <p className="text-[11px] text-[#5E584F] mt-1">
            {tareas.filter((t) => t.estado === "completada").length} de {tareas.length} completadas
          </p>
        </div>
      </div>

      {/* Gráficos Principales */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Embudo de Conversión SVG */}
        <section className="lg:col-span-7 rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 space-y-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A783C]">
                Pipeline Comercial
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#161513]">
                Embudo de Conversión
              </h2>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#9A783C] hover:underline"
            >
              Ver leads <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {funnel.map((step) => (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#161513]">{step.label}</span>
                  <span className="font-mono text-[#4E4A43]">
                    <strong className="text-[#161513]">{step.count}</strong> · {step.pct}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#EFEAE0] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.max(step.pct, step.count > 0 ? 6 : 2)}%`,
                      backgroundColor: step.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Orígenes y Atribución UTM */}
        <section className="lg:col-span-5 rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 space-y-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A783C]">
              Atribución &amp; Campañas
            </span>
            <h2 className="font-display text-2xl font-semibold text-[#161513]">
              Origen de Consultas (UTM)
            </h2>
          </div>

          {origenes.length === 0 ? (
            <div className="rounded-2xl bg-[#F7F4EE] p-6 text-center text-xs text-[#5E584F]">
              Todavía no hay orígenes registrados. Cada consulta del Tasador, Agenda o Contacto guardará su UTM automáticamente.
            </div>
          ) : (
            <div className="space-y-3">
              {origenes.map((o) => {
                const maxOrg = origenes[0]?.leads || 1;
                const w = Math.round((o.leads / maxOrg) * 100);
                return (
                  <div
                    key={o.canal}
                    className="rounded-2xl border border-[#161513]/[0.07] bg-[#F7F4EE] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#161513] truncate">
                        {o.canal}
                      </span>
                      <span className="shrink-0 font-mono font-semibold text-[#9A783C]">
                        {o.leads}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EFEAE0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#9A783C]"
                        style={{ width: `${Math.max(w, 8)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Demanda vs Oferta por Plaza de Río Negro (SVG Visual) */}
      <section className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 space-y-5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A783C]">
              Cobertura Provincial
            </span>
            <h2 className="font-display text-2xl font-semibold text-[#161513] flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#9A783C]" />
              Demanda vs. Cartera por Plaza de Río Negro
            </h2>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-[#4E4A43]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#9A783C]" />
              Interesados (Leads + CRM)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#161513]" />
              Propiedades en Catálogo
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
          {plazasData.map((plaza) => {
            const hDemanda = Math.round((plaza.demanda / maxPlazaVal) * 100);
            const hProps = Math.round((plaza.propiedades / maxPlazaVal) * 100);
            return (
              <div
                key={plaza.nombre}
                className="rounded-2xl border border-[#161513]/[0.08] bg-[#F7F4EE] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-end justify-center gap-3 h-28 pt-2">
                  <div className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-mono font-semibold text-[#9A783C]">
                      {plaza.demanda}
                    </span>
                    <div
                      className="w-7 rounded-t-lg bg-[#9A783C] transition-all duration-500"
                      style={{ height: `${Math.max(hDemanda, plaza.demanda > 0 ? 14 : 6)}%` }}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-mono font-semibold text-[#161513]">
                      {plaza.propiedades}
                    </span>
                    <div
                      className="w-7 rounded-t-lg bg-[#161513] transition-all duration-500"
                      style={{ height: `${Math.max(hProps, plaza.propiedades > 0 ? 14 : 6)}%` }}
                    />
                  </div>
                </div>
                <div className="text-center border-t border-[#161513]/[0.08] pt-2.5">
                  <p className="text-xs font-semibold text-[#161513] truncate">
                    {plaza.nombre}
                  </p>
                  <p className="text-[10px] text-[#5E584F]">Río Negro</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#161513]/[0.08] text-xs text-[#5E584F]">
          <span className="inline-flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5 text-[#9A783C]" />
            Tip: Si una plaza tiene alta demanda y 0 propiedades cargadas, podés activar campañas de captación allí.
          </span>
          <Link
            href="/admin/clientes"
            className="inline-flex items-center gap-1 text-[#9A783C] font-medium hover:underline"
          >
            <Users className="h-3.5 w-3.5" />
            Ir a Cartera CRM
          </Link>
        </div>
      </section>
    </div>
  );
}
