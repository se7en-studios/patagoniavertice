"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  Award,
  Building2,
  Scale,
  Phone,
  ArrowUpRight,
  X,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { track } from "@/lib/analytics";
import { LUX_EASE } from "@/lib/animation-config";

const CONCIERGE_OPTIONS = [
  {
    id: "comprar",
    Icon: Compass,
    label: "Cartera Privada en Río Negro",
    sub: "Residencias, lotes y chacras en Cipolletti, Bariloche y Roca",
    query:
      "Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en la Provincia de Río Negro.",
  },
  {
    id: "tasar",
    Icon: Award,
    label: "Tasación Oficial Colegiada",
    sub: "Dictamen técnico firmado por Estela Mari Rojas (Mat. 35 RP)",
    query:
      "Hola Estela Mari Rojas (ALTUM SCI), quisiera solicitar la tasación oficial de un inmueble en Río Negro.",
  },
  {
    id: "vender",
    Icon: Building2,
    label: "Representación de Venta Privada",
    sub: "Comercialización exclusiva u off-market de su propiedad",
    query:
      "Hola Estela (ALTUM SCI), deseo conversar sobre la representación comercial de mi propiedad en Río Negro.",
  },
  {
    id: "legal",
    Icon: Scale,
    label: "Asesoría Notarial & Remota",
    sub: "Auditoría dominial y operaciones a distancia con respaldo",
    query:
      "Hola ALTUM SCI, necesito asesoramiento patrimonial y notarial para una operación en Río Negro.",
  },
];

export default function FloatingDock() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="hidden lg:block fixed bottom-6 right-6 z-50">
        <motion.button
          type="button"
          onClick={() => setModalOpen((prev) => !prev)}
          aria-label={
            modalOpen ? "Cerrar concierge" : "Abrir Concierge Privado"
          }
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.35, ease: LUX_EASE }}
          className="flex items-center gap-3 pl-2 pr-4 py-2 rounded-full bg-[#0C121E]/92 backdrop-blur-xl text-[#F4EFE6] border border-dorado/35 shadow-[0_20px_48px_-14px_rgba(0,0,0,0.85)] hover:border-champagne transition-colors duration-500"
        >
          <div className="relative w-8 h-8 rounded-full overflow-hidden ring-1 ring-dorado/75 shrink-0">
            <Image
              src="/estela-avatar.jpg"
              alt="Estela Mari Rojas"
              fill
              sizes="32px"
              className="object-cover"
            />
          </div>
          <span className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/90">
            {modalOpen ? "Cerrar" : "Concierge Privado"}
          </span>
          <span className="w-6 h-6 rounded-full bg-dorado/20 text-champagne flex items-center justify-center text-[11px]">
            {modalOpen ? <X className="w-3 h-3" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
          </span>
        </motion.button>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.4, ease: LUX_EASE }}
            className="hidden lg:block fixed bottom-20 right-6 z-50 w-[92vw] max-w-sm p-6 rounded-3xl bg-[#0B101B]/96 text-[#F4EFE6] border border-dorado/30 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-4 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-11 h-11 rounded-full overflow-hidden ring-1 ring-dorado/70 shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="block font-body text-[9.5px] uppercase tracking-[0.2em] text-champagne truncate">
                    Atención Directa · Mat. 35 RP
                  </span>
                  <h3 className="font-display text-lg text-[#F4EFE6] truncate">
                    Estela Mari Rojas
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#F4EFE6]/60 hover:text-[#F4EFE6] transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 mb-4">
              {CONCIERGE_OPTIONS.map((opt, idx) => {
                const Icon = opt.Icon;
                return (
                  <motion.a
                    key={opt.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.05,
                      ease: LUX_EASE,
                    }}
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(opt.query)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      track("whatsapp_click", { origen: `concierge_${opt.id}` });
                      setModalOpen(false);
                    }}
                    className="flex items-center gap-3.5 p-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-dorado/40 transition-all duration-400 group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#11192B] border border-dorado/20 flex items-center justify-center text-champagne group-hover:bg-dorado group-hover:text-[#070A10] transition-colors duration-400 shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-display text-sm text-[#F4EFE6] group-hover:text-champagne transition-colors block truncate">
                        {opt.label}
                      </span>
                      <span className="font-body text-[11px] text-[#F4EFE6]/50 block truncate">
                        {opt.sub}
                      </span>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#F4EFE6]/30 group-hover:text-champagne transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </motion.a>
                );
              })}
            </div>

            <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-body text-[#F4EFE6]/55">
              <span>Línea directa · Río Negro</span>
              <a
                href={`tel:+${WHATSAPP_NUMBER}`}
                onClick={() =>
                  track("cta_click", { origen: "concierge", accion: "llamar" })
                }
                className="text-champagne hover:text-[#F4EFE6] font-body text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Phone className="w-3 h-3" />
                <span>+54 9 299 609-5742</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
