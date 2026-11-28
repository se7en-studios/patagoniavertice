"use client";

const UTM_KEY = "altum:utm";

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  landing_inicial?: string;
}

const KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
] as const;

/** Captura parámetros UTM y landing inicial una vez por sesión. */
export function captureUtmAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const sp = new URLSearchParams(window.location.search);
    const existingRaw = window.sessionStorage.getItem(UTM_KEY);
    const current: UtmAttribution = existingRaw ? JSON.parse(existingRaw) : {};
    let changed = false;

    if (!current.landing_inicial) {
      current.landing_inicial = window.location.pathname.slice(0, 120);
      changed = true;
    }

    for (const k of KEYS) {
      const val = sp.get(k)?.trim();
      if (val) {
        current[k] = val.slice(0, 120);
        changed = true;
      }
    }

    if (changed) {
      window.sessionStorage.setItem(UTM_KEY, JSON.stringify(current));
    }
  } catch {
    /* sessionStorage no disponible */
  }
}

/** Devuelve los campos de atribución listos para adjuntar en `detalle` de un lead. */
export function getUtmAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UtmAttribution;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, 160);
    }
    return out;
  } catch {
    return {};
  }
}
