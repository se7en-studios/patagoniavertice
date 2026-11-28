"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import type { StatManifiesto } from "@/lib/site-config-types";
import { LUX_EASE } from "@/lib/animation-config";

const TICKER_ITEMS = [
  "CIPOLLETTI · RESIDENCIAS & BARRIOS PRIVADOS",
  "SAN CARLOS DE BARILOCHE · CORDILLERA & LAGO",
  "GENERAL ROCA · CHACRAS & DESARROLLOS",
  "CATRIEL · NORTE RIONEGRINO",
  "PROVINCIA DE RÍO NEGRO · MAT. 35 RP 2026",
  "DISCRECIÓN PATRIMONIAL & AUDITORÍA NOTARIAL",
];

const MANIFIESTO_WORDS: { text: string; highlight?: boolean }[] = [
  { text: "Cada" },
  { text: "propiedad" },
  { text: "extraordinaria" },
  { text: "en" },
  { text: "Río", highlight: true },
  { text: "Negro", highlight: true },
  { text: "merece" },
  { text: "una" },
  { text: "representación" },
  { text: "a" },
  { text: "la" },
  { text: "altura:" },
  { text: "criterio" },
  { text: "patrimonial," },
  { text: "confidencialidad", highlight: true },
  { text: "y" },
  { text: "respaldo", highlight: true },
  { text: "colegiado.", highlight: true },
];

const STATS = [
  {
    value: 100,
    prefix: "",
    suffix: "%",
    label: "Provincia de Río Negro",
    detail: "Cipolletti, Bariloche, General Roca y Catriel",
  },
  {
    value: 12,
    prefix: "+",
    suffix: " años",
    label: "Trayectoria Profesional",
    detail: "Dirección titular sin intermediarios",
  },
  {
    value: 48,
    prefix: "",
    suffix: " hs",
    label: "Dictamen Pericial",
    detail: "Tasaciones con firma colegiada oficial",
  },
  {
    value: 100,
    prefix: "",
    suffix: "%",
    label: "Auditoría Dominial",
    detail: "Títulos, mensuras y supervisión notarial",
  },
];

function parseNumericStat(raw: string): {
  prefix: string;
  num: number | null;
  suffix: string;
} {
  const match = raw.trim().match(/^([^0-9]*)(\d+)(.*)$/);
  if (!match) return { prefix: "", num: null, suffix: raw };
  return {
    prefix: match[1] || "",
    num: Number(match[2]),
    suffix: match[3] || "",
  };
}

function ScrubWord({
  word,
  highlight,
  index,
  total,
  progress,
}: {
  word: string;
  highlight?: boolean;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * 0.72;
  const end = start + 0.28;
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  const y = useTransform(progress, [start, end], [8, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className={`inline-block mr-[0.26em] will-change-transform ${
        highlight ? "rd-serif text-champagne" : "text-[#F4EFE6]"
      }`}
    >
      {word}
    </motion.span>
  );
}

export default function Manifiesto({
  statsCustom,
}: {
  statsCustom?: StatManifiesto[];
}) {
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const { scrollYProgress } = useScroll({
    target: quoteRef,
    offset: ["start 88%", "end 45%"],
  });

  const cleanCustom = (statsCustom ?? []).filter((st) => {
    const text = `${st.valor} ${st.etiqueta} ${st.detalle}`.toLowerCase();
    return (
      !text.includes("neuqu") &&
      !text.includes("menuco") &&
      !text.includes("usd") &&
      !text.includes("lago")
    );
  });

  const items =
    cleanCustom.length > 0
      ? cleanCustom.map((st) => {
          const parsed = parseNumericStat(st.valor);
          return {
            id: st.id,
            raw: st.valor,
            value: parsed.num,
            prefix: parsed.prefix,
            suffix: parsed.suffix,
            label: st.etiqueta,
            detail: st.detalle,
          };
        })
      : STATS.map((s, idx) => ({
          id: `st-${idx}`,
          raw: `${s.prefix}${s.value}${s.suffix}`,
          value: s.value,
          prefix: s.prefix,
          suffix: s.suffix,
          label: s.label,
          detail: s.detail,
        }));

  return (
    <section className="relative bg-[#070A10] pb-20 lg:pb-28 overflow-hidden">
      {/* Cinta editorial lenta en champán y obsidiana */}
      <div className="relative bg-[#0B101B] border-y border-dorado/15 py-4 overflow-hidden select-none mb-20 lg:mb-28">
        <div className="marquee-track-slow">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((text, idx) => (
            <div
              key={idx}
              className="flex items-center gap-8 px-8 font-body text-[11px] uppercase tracking-[0.28em] text-[#F4EFE6]/65 whitespace-nowrap"
            >
              <span className="h-1 w-1 rounded-full bg-champagne/80 shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Manifiesto Editorial con iluminación progresiva al scroll */}
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.75, ease: LUX_EASE }}
            className="inline-flex items-center gap-3 mb-7"
          >
            <span className="h-px w-8 bg-dorado/70" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              Filosofía Patrimonial · Río Negro
            </span>
            <span className="h-px w-8 bg-dorado/70" />
          </motion.div>

          <blockquote
            ref={quoteRef}
            className="lux-display text-3xl sm:text-4xl lg:text-[3.4rem] leading-[1.15]"
          >
            {MANIFIESTO_WORDS.map((item, idx) => (
              <ScrubWord
                key={`${item.text}-${idx}`}
                word={item.text}
                highlight={item.highlight}
                index={idx}
                total={MANIFIESTO_WORDS.length}
                progress={scrollYProgress}
              />
            ))}
          </blockquote>
        </div>

        {/* Grilla de Métricas en Dark Obsidian Glass */}
        <div className="mt-16 lg:mt-20 rounded-3xl lux-surface overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-white/[0.07]">
            {items.map((item, i) => (
              <motion.div
                key={item.id || i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.8,
                  delay: i * 0.1,
                  ease: LUX_EASE,
                }}
                className="group relative p-7 lg:p-10 text-center hover:bg-white/[0.02] transition-colors duration-500"
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 1,
                    delay: 0.2 + i * 0.12,
                    ease: LUX_EASE,
                  }}
                  className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-dorado/60 to-transparent origin-left"
                />

                <dd className="lux-metric text-champagne text-4xl sm:text-5xl lg:text-[3.6rem] leading-none">
                  {item.value !== null ? (
                    <AnimatedNumber
                      value={item.value}
                      prefix={item.prefix}
                      suffix={item.suffix}
                    />
                  ) : (
                    item.raw
                  )}
                </dd>
                <dt className="font-display text-base text-[#F4EFE6] mt-4">
                  {item.label}
                </dt>
                {item.detail && (
                  <p className="font-body text-xs text-[#F4EFE6]/45 mt-1.5 leading-relaxed">
                    {item.detail}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
