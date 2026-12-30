"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ClienteCRM,
  CRMStoreData,
  DEFAULT_CRM_DATA,
  EventoCalendario,
  LeadMetaCRM,
  NotaCliente,
  TareaCRM,
} from "@/lib/crm-types";

const STORAGE_KEY = "altum_crm_store_v1";
// Marca que hay un guardado sin confirmar por el servidor
const PENDING_KEY = "altum_crm_pending";

/** Suma a `prev` los registros del servidor que no tenía, sin pisar los cambios locales. */
function sumarNuevos(prev: CRMStoreData, server: CRMStoreData): CRMStoreData {
  const nuevos = <T extends { id: string }>(srv: T[], loc: T[]) => {
    const ids = new Set(loc.map((r) => r.id));
    return srv.filter((r) => !ids.has(r.id));
  };
  const c = nuevos(server.clientes, prev.clientes);
  const t = nuevos(server.tareas, prev.tareas);
  const e = nuevos(server.eventos, prev.eventos);
  if (!c.length && !t.length && !e.length) return prev;
  return {
    ...prev,
    clientes: [...c, ...prev.clientes],
    tareas: [...t, ...prev.tareas],
    eventos: [...e, ...prev.eventos],
  };
}

export function useCRM() {
  const [store, setStore] = useState<CRMStoreData>(DEFAULT_CRM_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // Hora del servidor de la última sincronización: el servidor solo borra lo que el admin ya había visto
  const sinceRef = useRef<string | undefined>(undefined);

  // Carga inicial combinando API y localStorage
  useEffect(() => {
    let mounted = true;
    async function init() {
      let localData: CRMStoreData | null = null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          localData = JSON.parse(raw) as CRMStoreData;
          if (mounted && localData?.clientes) {
            setStore(localData);
          }
        }
      } catch {
        // Ignore localStorage parse errors
      }

      try {
        const res = await fetch("/api/admin/crm");
        const json = await res.json();
        if (mounted && json.success && json.data) {
          const serverData = json.data as CRMStoreData;
          sinceRef.current = json.serverTime;
          if (!localData) {
            setStore(serverData);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverData));
          } else {
            // Combinar nuevos registros creados desde formularios web en el servidor con localStorage
            const localClienteIds = new Set(
              localData.clientes.map((c) => c.id),
            );
            const nuevosClientesServer = (serverData.clientes || []).filter(
              (c) => !localClienteIds.has(c.id),
            );
            const localTareaIds = new Set(localData.tareas.map((t) => t.id));
            const nuevasTareasServer = (serverData.tareas || []).filter(
              (t) => !localTareaIds.has(t.id),
            );
            // Publicaciones: manda el servidor (ediciones y borrados hechos en otro dispositivo),
            // salvo que este navegador tenga un guardado sin confirmar.
            const localEventos = localStorage.getItem(PENDING_KEY)
              ? localData.eventos
              : localData.eventos.filter((e) => e.tipo !== "contenido");
            const localEventoIds = new Set(localEventos.map((e) => e.id));
            const nuevosEventosServer = (serverData.eventos || []).filter(
              (e) => !localEventoIds.has(e.id),
            );

            const merged: CRMStoreData = {
              clientes: [...nuevosClientesServer, ...localData.clientes],
              tareas: [...nuevasTareasServer, ...localData.tareas],
              eventos: [...nuevosEventosServer, ...localEventos],
              leadsMeta: { ...serverData.leadsMeta, ...localData.leadsMeta },
            };
            setStore(merged);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          }
        }
      } catch {
        // Fallback a localData o DEFAULT_CRM_DATA
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  // Devuelve true sólo si el servidor confirmó el guardado
  const persist = useCallback(async (next: CRMStoreData) => {
    setStore(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      localStorage.setItem(PENDING_KEY, "1");
    } catch {
      // Ignore storage quota errors
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...next, since: sinceRef.current }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        sinceRef.current = json.serverTime;
        // Si entró un lead web mientras el admin estaba abierto, se suma sin pisar los cambios locales
        setStore((prev) => sumarNuevos(prev, json.data as CRMStoreData));
        localStorage.removeItem(PENDING_KEY);
        return true;
      }
    } catch {
      // Silencioso: ya quedó guardado en localStorage
    } finally {
      setSaving(false);
    }
    return false;
  }, []);

  /** Pide al servidor las publicaciones de enero que falten. false = no se cargó. */
  const cargarPlanEnero = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/crm/plan", { method: "POST" });
      const json = await res.json();
      if (!json.success || !json.data) return false;
      sinceRef.current = json.serverTime;
      setStore((prev) => {
        const next = sumarNuevos(prev, json.data as CRMStoreData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
      return true;
    } catch {
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  // ── Acciones de Clientes ──────────────────────────────────────────────────
  const guardarCliente = useCallback(
    async (
      cliente: Omit<ClienteCRM, "id" | "created_at" | "updated_at"> & {
        id?: string;
      },
    ) => {
      const ahora = new Date().toISOString();
      let nuevosClientes: ClienteCRM[];

      if (cliente.id) {
        nuevosClientes = store.clientes.map((c) =>
          c.id === cliente.id
            ? {
                ...c,
                ...cliente,
                id: c.id,
                updated_at: ahora,
              }
            : c,
        );
      } else {
        const nuevo: ClienteCRM = {
          ...cliente,
          id: `cli-${Date.now()}`,
          created_at: ahora,
          updated_at: ahora,
        };
        nuevosClientes = [nuevo, ...store.clientes];
      }

      await persist({ ...store, clientes: nuevosClientes });
    },
    [store, persist],
  );

  const eliminarCliente = useCallback(
    async (id: string) => {
      await persist({
        ...store,
        clientes: store.clientes.filter((c) => c.id !== id),
      });
    },
    [store, persist],
  );

  const agregarNotaCliente = useCallback(
    async (
      clienteId: string,
      texto: string,
      tipo: NotaCliente["tipo"] = "nota",
    ) => {
      const nuevaNota: NotaCliente = {
        id: `nota-${Date.now()}`,
        fecha: new Date().toISOString(),
        texto,
        tipo,
      };
      const nuevosClientes = store.clientes.map((c) =>
        c.id === clienteId
          ? {
              ...c,
              notas: [nuevaNota, ...(c.notas || [])],
              updated_at: new Date().toISOString(),
            }
          : c,
      );
      await persist({ ...store, clientes: nuevosClientes });
    },
    [store, persist],
  );

  // ── Acciones de Tareas ────────────────────────────────────────────────────
  const guardarTarea = useCallback(
    async (tarea: Omit<TareaCRM, "id" | "created_at"> & { id?: string }) => {
      const ahora = new Date().toISOString();
      let nuevasTareas: TareaCRM[];

      if (tarea.id) {
        nuevasTareas = store.tareas.map((t) =>
          t.id === tarea.id ? { ...t, ...tarea, id: t.id } : t,
        );
      } else {
        const nueva: TareaCRM = {
          ...tarea,
          id: `tar-${Date.now()}`,
          created_at: ahora,
        };
        nuevasTareas = [nueva, ...store.tareas];
      }

      await persist({ ...store, tareas: nuevasTareas });
    },
    [store, persist],
  );

  const cambiarEstadoTarea = useCallback(
    async (id: string, estado: TareaCRM["estado"]) => {
      const nuevasTareas = store.tareas.map((t) =>
        t.id === id ? { ...t, estado } : t,
      );
      await persist({ ...store, tareas: nuevasTareas });
    },
    [store, persist],
  );

  const toggleSubtarea = useCallback(
    async (tareaId: string, subtareaId: string) => {
      const nuevasTareas = store.tareas.map((t) => {
        if (t.id !== tareaId) return t;
        return {
          ...t,
          subtareas: (t.subtareas || []).map((st) =>
            st.id === subtareaId ? { ...st, completada: !st.completada } : st,
          ),
        };
      });
      await persist({ ...store, tareas: nuevasTareas });
    },
    [store, persist],
  );

  const eliminarTarea = useCallback(
    async (id: string) => {
      await persist({
        ...store,
        tareas: store.tareas.filter((t) => t.id !== id),
      });
    },
    [store, persist],
  );

  // ── Acciones de Calendario / Eventos ──────────────────────────────────────
  const guardarEvento = useCallback(
    async (
      evento: Omit<EventoCalendario, "id" | "created_at"> & { id?: string },
    ) => {
      const ahora = new Date().toISOString();
      let nuevosEventos: EventoCalendario[];

      if (evento.id) {
        nuevosEventos = store.eventos.map((ev) =>
          ev.id === evento.id ? { ...ev, ...evento, id: ev.id } : ev,
        );
      } else {
        const nuevo: EventoCalendario = {
          ...evento,
          id: `ev-${Date.now()}`,
          created_at: ahora,
        };
        nuevosEventos = [...store.eventos, nuevo];
      }

      return persist({ ...store, eventos: nuevosEventos });
    },
    [store, persist],
  );

  const cambiarEstadoEvento = useCallback(
    async (id: string, estado: EventoCalendario["estado"]) => {
      const nuevosEventos = store.eventos.map((ev) =>
        ev.id === id ? { ...ev, estado } : ev,
      );
      return persist({ ...store, eventos: nuevosEventos });
    },
    [store, persist],
  );

  const eliminarEvento = useCallback(
    async (id: string) => {
      return persist({
        ...store,
        eventos: store.eventos.filter((ev) => ev.id !== id),
      });
    },
    [store, persist],
  );

  // ── Meta de Leads y Conversión a Cliente ──────────────────────────────────
  const guardarLeadMeta = useCallback(
    async (leadId: string, patch: Partial<LeadMetaCRM>) => {
      const actual = store.leadsMeta[leadId] || { lead_id: leadId };
      const nuevoMeta = {
        ...store.leadsMeta,
        [leadId]: { ...actual, ...patch },
      };
      await persist({ ...store, leadsMeta: nuevoMeta });
    },
    [store, persist],
  );

  return {
    clientes: store.clientes,
    tareas: store.tareas,
    eventos: store.eventos,
    leadsMeta: store.leadsMeta,
    loading,
    saving,
    guardarCliente,
    eliminarCliente,
    agregarNotaCliente,
    guardarTarea,
    cambiarEstadoTarea,
    toggleSubtarea,
    eliminarTarea,
    guardarEvento,
    cambiarEstadoEvento,
    eliminarEvento,
    cargarPlanEnero,
    guardarLeadMeta,
  };
}
