"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, ChevronDown, Copy, Check, ExternalLink } from "lucide-react";

interface WhatsAppTemplatesMenuProps {
  nombre: string;
  telefono?: string | null;
  zona?: string;
  propiedad?: string;
  compact?: boolean;
}

interface TemplateDef {
  id: string;
  titulo: string;
  etiqueta: string;
  generar: (ctx: { primerNombre: string; zona: string; propiedad: string }) => string;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "primera-respuesta",
    titulo: "Primera respuesta + Valor privado",
    etiqueta: "Consulta nueva",
    generar: ({ primerNombre, zona, propiedad }) =>
      `Hola ${primerNombre}, soy Estela Mari Rojas de ALTUM SCI (Mat. 35 RP 2026). Gracias por tu consulta${
        propiedad ? ` sobre ${propiedad}` : ` en ${zona}`
      }. Te comparto con total confidencialidad el valor privado y la documentación técnica. ¿Preferís que conversemos brevemente por acá o coordinamos una llamada?`,
  },
  {
    id: "visita-presencial",
    titulo: "Confirmación de visita presencial",
    etiqueta: "Agenda",
    generar: ({ primerNombre, zona, propiedad }) =>
      `Hola ${primerNombre}, te escribo desde ALTUM SCI para confirmar nuestra visita presencial${
        propiedad ? ` a ${propiedad}` : ` en ${zona}`
      }. Quedo a disposición por si necesitás la ubicación exacta o algún detalle previo al recorrido. ¡Nos vemos pronto! — Estela Mari Rojas.`,
  },
  {
    id: "videollamada",
    titulo: "Coordinación de videollamada",
    etiqueta: "Remoto",
    generar: ({ primerNombre, zona }) =>
      `Hola ${primerNombre}, soy Estela Mari Rojas de ALTUM SCI. Podemos coordinar una videollamada privada de 20 minutos para repasar opciones seleccionadas en ${zona} y despejar dudas sobre escrituración y operatoria en Río Negro. ¿Qué día y franja horaria te resulta más cómoda?`,
  },
  {
    id: "post-visita",
    titulo: "Seguimiento post-visita",
    etiqueta: "Seguimiento",
    generar: ({ primerNombre, propiedad, zona }) =>
      `Hola ${primerNombre}, fue un gusto acompañarte en la visita${
        propiedad ? ` a ${propiedad}` : ` en ${zona}`
      }. Quedo atenta a tus impresiones y, si te interesa avanzar, podemos revisar juntos el informe dominial y condiciones de reserva con total reserva. — Estela (ALTUM SCI).`,
  },
  {
    id: "tasacion-checklist",
    titulo: "Checklist documental para tasación",
    etiqueta: "Tasación",
    generar: ({ primerNombre, zona }) =>
      `Hola ${primerNombre}, soy Estela Mari Rojas (ALTUM SCI · Mat. 35 RP 2026). Para preparar el dictamen pericial oficial de tu propiedad en ${zona} en 24–48 hs, necesitaría: 1) Copia de escritura o boleto, 2) Plano de mensura / superficie aproximada, 3) Fotos actuales o coordinar visita técnica. Cuando gustes lo vemos.`,
  },
];

export function WhatsAppTemplatesMenu({
  nombre,
  telefono,
  zona = "Provincia de Río Negro",
  propiedad = "",
  compact = false,
}: WhatsAppTemplatesMenuProps) {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const cleanPhone = (telefono || "").replace(/\D/g, "");
  const primerNombre = (nombre || "").trim().split(/\s+/)[0] || "Hola";
  const ctx = {
    primerNombre,
    zona: zona || "Provincia de Río Negro",
    propiedad: propiedad || "",
  };

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  if (!cleanPhone) return null;

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  };

  return (
    <div ref={wrapRef} className="relative inline-block w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-[#052e14] font-semibold hover:bg-[#2fe074] transition-colors ${
          compact ? "px-3 py-2 text-[11px]" : "px-4 py-2.5 text-[12px] shadow-[0_10px_24px_-12px_rgba(37,211,102,0.7)]"
        }`}
      >
        <MessageCircle className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
        <span>{compact ? "WhatsApp" : "Responder por WhatsApp"}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-2xl border border-[#161513]/[0.14] bg-[#FCFBF8] p-2 shadow-2xl"
        >
          <div className="px-2.5 py-2 border-b border-[#161513]/[0.08] mb-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A783C]">
              Plantillas Rápidas · WhatsApp
            </p>
            <p className="text-[11px] text-[#5E584F] truncate">
              Para {nombre} ({telefono})
            </p>
          </div>

          <div className="space-y-1 max-h-72 overflow-y-auto">
            {TEMPLATES.map((tpl) => {
              const texto = tpl.generar(ctx);
              const href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(texto)}`;
              return (
                <div
                  key={tpl.id}
                  className="group rounded-xl border border-transparent hover:border-[#161513]/[0.08] hover:bg-[#F7F4EE] p-2 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[12px] font-semibold text-[#161513]">
                      {tpl.titulo}
                    </span>
                    <span className="shrink-0 rounded-md bg-[#EFEAE0] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#5E584F]">
                      {tpl.etiqueta}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5E584F] line-clamp-2 leading-snug mb-2">
                    {texto}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#161513] px-2.5 py-1.5 text-[10.5px] font-medium text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Abrir en WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => copyText(tpl.id, texto)}
                      title="Copiar texto"
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#161513]/[0.12] bg-[#FCFBF8] px-2.5 py-1.5 text-[10.5px] text-[#4E4A43] hover:text-[#161513] transition-colors"
                    >
                      {copiedId === tpl.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
