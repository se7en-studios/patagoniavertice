"use client";

import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { guardarLeadAltum } from "@/app/actions/leads-altum";
import { track } from "@/lib/analytics";
import { LUX_EASE } from "@/lib/animation-config";

const PUNTOS = [
  "Panorama territorial del Alto Valle y la Cordillera rionegrina.",
  "Criterios de selección de barrios cerrados, chacras y desarrollos.",
  "Protocolo notarial y operatoria remota para no residentes.",
  "Elaborado por Martillera Colegiada (Mat. 35 RP 2026).",
];

const FIELD =
  "w-full bg-[#070A10]/85 border border-white/12 rounded-full px-5 py-3 text-sm font-body text-[#F4EFE6] placeholder:text-[#F4EFE6]/35 focus:outline-none focus:border-champagne transition-colors [&>option]:bg-[#0B101B] [&>option]:text-[#F4EFE6]";
const LABEL =
  "block font-body text-[9.5px] tracking-[0.22em] uppercase text-champagne/80 mb-2 ml-1";

export default function GuiaInversion() {
  const [solicitado, setSolicitado] = useState(false);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [ciudadInteres, setCiudadInteres] = useState("Cipolletti");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    const result = await guardarLeadAltum({
      nombre,
      telefono,
      tipo_consulta: "guia",
      origen: "guia",
      mensaje: `Solicita el Dossier Patrimonial Río Negro 2026. Localidad de interés: ${ciudadInteres}.`,
      detalle: { zona: ciudadInteres },
    });
    setEnviando(false);
    track("guia_download", { zona: ciudadInteres });
    if (result.success) track("lead_submit", { origen: "guia" });
    track("whatsapp_click", { origen: "guia" });
    setSolicitado(true);

    const mensaje = `Hola Estela (ALTUM SCI). Solicito el "Dossier Patrimonial Inmobiliario de la Provincia de Río Negro 2026":
• Nombre: ${nombre}
• Teléfono: ${telefono}
• Localidad de interés: ${ciudadInteres}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`,
      "_blank",
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="py-20 lg:py-24 bg-[#070A10] text-[#F4EFE6] relative overflow-hidden border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center p-8 lg:p-14 rounded-3xl lux-surface"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.85, ease: LUX_EASE }}
          >
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-dorado/75" />
                <span className="lux-eyebrow text-[10px] text-champagne">
                  Dossier Privado · Provincia de Río Negro
                </span>
              </div>

              <h2 className="lux-display text-3xl lg:text-4xl text-[#F4EFE6]">
                Dossier Patrimonial de{" "}
                <em className="rd-serif text-champagne">Río Negro 2026</em>
              </h2>

              <p className="font-body text-[#F4EFE6]/62 text-sm lg:text-base leading-relaxed font-light">
                Reciba un informe reservado sobre las zonas más consolidadas de
                la Provincia de Río Negro, recaudos legales y oportunidades en
                cartera privada.
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {PUNTOS.map((p) => (
                  <li
                    key={p}
                    className="flex items-start gap-2.5 rounded-2xl bg-white/[0.02] border border-white/[0.07] px-4 py-3.5 text-xs text-[#F4EFE6]/78 font-body"
                  >
                    <span className="text-champagne mt-0.5 shrink-0">✦</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 p-6 lg:p-8 rounded-3xl bg-[#070A10]/70 border border-dorado/20">
              {solicitado ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8 space-y-4"
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-dorado/15 border border-dorado/40 text-champagne flex items-center justify-center text-lg">
                    ✓
                  </div>
                  <h3 className="font-display text-2xl text-[#F4EFE6]">
                    Solicitud registrada
                  </h3>
                  <p className="font-body text-[#F4EFE6]/60 text-xs leading-relaxed">
                    Te redirigimos a WhatsApp para enviarte el dossier
                    confidencial de forma directa.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <span className="font-body text-champagne text-[9.5px] tracking-[0.22em] uppercase block mb-1">
                      Entrega Confidencial
                    </span>
                    <h3 className="font-display text-2xl text-[#F4EFE6]">
                      Solicitar Dossier
                    </h3>
                  </div>

                  <div>
                    <label htmlFor="guia-nombre" className={LABEL}>
                      Nombre Completo
                    </label>
                    <input
                      id="guia-nombre"
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: Marcelo Fernández"
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="guia-tel" className={LABEL}>
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="guia-tel"
                      type="tel"
                      required
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+54 9 299 ..."
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="guia-zona" className={LABEL}>
                      Localidad en Río Negro
                    </label>
                    <select
                      id="guia-zona"
                      value={ciudadInteres}
                      onChange={(e) => setCiudadInteres(e.target.value)}
                      className={FIELD}
                    >
                      <option value="Cipolletti">Cipolletti (Alto Valle)</option>
                      <option value="San Carlos de Bariloche">
                        San Carlos de Bariloche (Cordillera)
                      </option>
                      <option value="General Roca">
                        General Roca (Chacras &amp; Desarrollos)
                      </option>
                      <option value="Catriel">Catriel (Norte Rionegrino)</option>
                      <option value="Viedma / Las Grutas">
                        Viedma &amp; Costa Atlántica
                      </option>
                    </select>
                  </div>

                  {error && (
                    <p role="alert" className="font-body text-xs text-red-400">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={enviando}
                    className="btn-shimmer w-full py-3.5 px-6 rounded-full text-[#070A10] font-body text-[11px] font-semibold tracking-[0.22em] uppercase disabled:opacity-60"
                  >
                    {enviando ? "Enviando..." : "Recibir Dossier Privado"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
