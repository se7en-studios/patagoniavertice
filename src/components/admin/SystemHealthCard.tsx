"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Send,
} from "lucide-react";
import type { AdminHealthStatus } from "@/app/api/admin/health/route";

export default function SystemHealthCard() {
  const [health, setHealth] = useState<AdminHealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [indexNowMsg, setIndexNowMsg] = useState<string | null>(null);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/health");
      const data = await res.json();
      if (data.success && data.data) setHealth(data.data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const pingIndexNow = async () => {
    setPinging(true);
    setIndexNowMsg(null);
    try {
      const res = await fetch("/api/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setIndexNowMsg("Notificación enviada a buscadores (IndexNow).");
      } else {
        setIndexNowMsg(data.error || "No se pudo notificar a IndexNow.");
      }
    } catch {
      setIndexNowMsg("Error de red al notificar IndexNow.");
    } finally {
      setPinging(false);
    }
  };

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#0A1020] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-dorado/15 text-dorado">
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-dorado font-semibold">
              Diagnóstico del Sistema
            </p>
            <h2 className="font-display text-xl text-crema">
              Salud de integraciones &amp; Indexación
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={pingIndexNow}
            disabled={pinging}
            className="inline-flex items-center gap-1.5 rounded-xl border border-dorado/40 bg-dorado/15 px-3.5 py-2 text-[11px] font-medium text-dorado hover:bg-dorado/25 transition-colors disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {pinging ? "Notificando..." : "Notificar a Google/Bing (IndexNow)"}
            </span>
          </button>
          <button
            type="button"
            onClick={loadHealth}
            aria-label="Actualizar diagnóstico"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-crema/70 hover:border-dorado/50 hover:text-dorado transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {health && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Base de Datos (Firestore)",
              ok: health.firestore === "connected",
              detail: health.firestoreMessage,
            },
            {
              label: "Clave Maestra Admin",
              ok: health.authPinConfigured,
              detail: health.authPinConfigured
                ? "PIN activo con rate-limit"
                : "Sin ADMIN_MASTER_PIN",
            },
            {
              label: "Alertas Email (Resend)",
              ok: health.emailNotifyConfigured,
              detail: health.emailNotifyConfigured
                ? "Notificaciones por email activas"
                : "Opcional · Sin RESEND_API_KEY",
            },
            {
              label: "IndexNow (Bing/SEO)",
              ok: health.indexNowConfigured,
              detail: "Listo para notificar cambios",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.07] bg-[#060913] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-crema/85">
                  {item.label}
                </span>
                {item.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-crema/45 leading-snug">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      )}

      {indexNowMsg && (
        <p className="rounded-xl border border-dorado/30 bg-dorado/10 px-3.5 py-2 text-xs text-dorado">
          {indexNowMsg}
        </p>
      )}
    </section>
  );
}
