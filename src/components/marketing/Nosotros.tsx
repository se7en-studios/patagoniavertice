"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  m,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useVelocity,
} from "framer-motion";
import { LUX_EASE } from "@/lib/animation-config";
import { LUXURY_BLUR_DATA_URL } from "@/lib/luxury-images";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { track } from "@/lib/analytics";
import {
  SplitLineReveal,
  HairlineReveal,
  ScrollLateralGlide,
} from "@/components/ui/LuxuryMotion";
import { GsapApertureReveal } from "@/components/ui/GsapApertureReveal";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";

export interface PerfilProps {
  nombre?: string;
  titulo?: string;
  matricula?: string;
  colegio?: string;
  foto?: string;
  bio?: string;
  cobertura?: string;
  whatsapp?: string;
  fraseConfianza?: string;
  subfraseConfianza?: string;
}

const PRACTICA_EJES = [
  {
    num: "01",
    titulo: "Comercialización privada",
    detalle:
      "Residencias, lotes y chacras en Río Negro, con compradores calificados y total confidencialidad.",
    href: "/proyectos",
    cta: "Ver cartera",
  },
  {
    num: "02",
    titulo: "Tasaciones periciales · 48 hs",
    detalle:
      "Tasación oficial firmada por martillera colegiada, basada en escrituras reales de la zona.",
    href: "/contacto?tipo=tasacion",
    cta: "Solicitar tasación",
  },
  {
    num: "03",
    titulo: "Auditoría y gestión remota",
    detalle:
      "Revisión dominial previa, recorridos en vivo y acompañamiento notarial hasta la escritura.",
    href: "/servicios",
    cta: "Conocer el servicio",
  },
];

const TESTIMONIOS = [
  {
    cita: "Vendimos nuestra casa en barrio cerrado sin exponer fotos ni valores en portales. Estela filtró cada interesado y llegamos a la escritura con toda la documentación auditada.",
    cliente: "Familia M. R.",
    operacion: "Cipolletti · Residencia privada",
  },
  {
    cita: "Compramos en Bariloche viviendo fuera de la provincia. Coordinó recorridas en vivo, revisión dominial con escribanía local y firma con total tranquilidad.",
    cliente: "Arq. S. L.",
    operacion: "Bariloche · Operación remota",
  },
  {
    cita: "Necesitábamos una tasación oficial seria para una sucesión familiar de chacra. El dictamen colegiado en 48 hs ordenó el acuerdo entre herederos sin conflictos.",
    cliente: "Dr. C. G.",
    operacion: "General Roca · Tasación pericial",
  },
];

type Testimonio = (typeof TESTIMONIOS)[number];

/* ───────────────────────── Carrusel snap (mobile) ───────────────────────── */

function SnapRail({
  items,
  label,
}: {
  items: React.ReactNode[];
  label: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const total = items.length;

  const onScroll = () => {
    const el = railRef.current;
    if (!el) return;
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 4) {
      setIdx(total - 1);
      return;
    }
    const first = el.children[0] as HTMLElement | undefined;
    const second = el.children[1] as HTMLElement | undefined;
    if (!first || !second) return;
    const step = second.offsetLeft - first.offsetLeft;
    setIdx(Math.min(total - 1, Math.round(el.scrollLeft / step)));
  };

  const goTo = (i: number) => {
    const el = railRef.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    const first = el.children[0] as HTMLElement;
    el.scrollTo({
      left: card.offsetLeft - first.offsetLeft,
      behavior: "smooth",
    });
  };

  return (
    <div className="lg:hidden">
      <div
        ref={railRef}
        onScroll={onScroll}
        role="region"
        aria-roledescription="carrusel"
        tabIndex={0}
        aria-label={label}
        className="relative -mx-6 sm:-mx-8 px-6 sm:px-8 scroll-px-6 sm:scroll-px-8 flex gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain pb-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7D5E29] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <div
            key={i}
            className="snap-start shrink-0 w-[84vw] sm:w-[58vw] flex"
          >
            {item}
          </div>
        ))}
      </div>
      <div className="mt-1 flex items-center gap-4">
        <div className="flex flex-1 gap-1.5">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver ${i + 1} de ${total}`}
              aria-current={i === idx ? "true" : undefined}
              className="h-11 flex-1 flex items-center"
            >
              <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-[#161513]/[0.12]">
                <span
                  className={`absolute inset-0 origin-left bg-[#9A783C] transition-transform duration-500 ${
                    i <= idx ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-[#5E584F] tabular-nums">
          0{idx + 1} / 0{total}
        </span>
      </div>
    </div>
  );
}

/* ───────────────────────── Testimonio ───────────────────────── */

function TestimonioCard({ item }: { item: Testimonio }) {
  return (
    <figure className="flex h-full w-full flex-col justify-between rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.18)] transition-colors duration-500 hover:border-[#9A783C]/40">
      <blockquote className="font-display italic text-[1.18rem] lg:text-[1.2rem] leading-[1.45] text-[#161513]">
        &ldquo;{item.cita}&rdquo;
      </blockquote>
      <figcaption className="mt-5 pt-4 border-t border-[#161513]/[0.08]">
        <p className="font-body text-[13px] font-semibold text-[#161513]">
          {item.cliente}
        </p>
        <p className="font-body text-[11px] uppercase tracking-[0.16em] text-[#7D5E29] mt-0.5">
          {item.operacion}
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * Marquee de testimonios (desktop): deriva lenta continua, acelerada y
 * orientada por la velocidad del scroll; se pausa al pasar el cursor o enfocar.
 */
function TestimoniosMarquee() {
  const reduced = useSafeReducedMotion();
  const setRef = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const dir = useRef(-1);
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 300,
  });

  useAnimationFrame((_, delta) => {
    if (reduced || paused.current) return;
    const w = setRef.current?.offsetWidth ?? 0;
    if (!w) return;
    const v = velocity.get();
    if (v > 8) dir.current = -1;
    else if (v < -8) dir.current = 1;
    const boost = Math.min(Math.abs(v) / 500, 5);
    let next = x.get() + dir.current * 26 * (1 + boost) * (delta / 1000);
    if (next <= -w) next += w;
    if (next > 0) next -= w;
    x.set(next);
  });

  if (reduced) {
    return (
      <div className="hidden lg:grid grid-cols-3 gap-5">
        {TESTIMONIOS.map((item) => (
          <TestimonioCard key={item.cliente} item={item} />
        ))}
      </div>
    );
  }

  const set = (hidden: boolean, ref?: React.Ref<HTMLDivElement>) => (
    <div
      ref={ref}
      aria-hidden={hidden || undefined}
      className="flex shrink-0 gap-5 pr-5"
    >
      {TESTIMONIOS.map((item) => (
        <div key={item.cliente} className="w-[440px] shrink-0 flex">
          <TestimonioCard item={item} />
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="hidden lg:block relative -mx-12 -mb-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocusCapture={() => (paused.current = true)}
      onBlurCapture={() => (paused.current = false)}
    >
      <m.div style={{ x }} className="flex w-max pt-2 pb-10 pl-12 will-change-transform">
        {set(false, setRef)}
        {set(true)}
      </m.div>
    </div>
  );
}

/* ───────────────────────── Sección ───────────────────────── */

export default function Nosotros({ perfil }: { perfil?: PerfilProps }) {
  const nombreEstela = perfil?.nombre || "Estela Mari Rojas";
  const matriculaEstela = perfil?.matricula || "Mat. 35 RP 2026";
  const colegioEstela =
    perfil?.colegio ||
    "Colegio de Martilleros y Corredores Públicos de Río Negro";
  const fotoEstela =
    perfil?.foto && perfil.foto !== "/estela.jpg"
      ? perfil.foto
      : "/estela-avatar.jpg";
  const whatsappEstela = (perfil?.whatsapp || "5492996095742").replace(
    /\D/g,
    "",
  );
  const fraseConfianza =
    perfil?.fraseConfianza ||
    "El verdadero lujo inmobiliario es la certeza jurídica y la discreción.";

  const partes = nombreEstela.split(" ");
  const nombrePila = partes.slice(0, 2).join(" ");
  const apellido = partes.slice(2).join(" ") || "Rojas";

  const servicioCards = PRACTICA_EJES.map((eje) => (
    <Link
      key={eje.num}
      href={eje.href}
      className="group flex w-full flex-col justify-between gap-4 rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
    >
      <div>
        <span className="font-mono text-[11px] tracking-[0.2em] text-[#7D5E29] block mb-2">
          {eje.num}
        </span>
        <h3 className="font-display text-[1.45rem] leading-tight text-[#161513] group-hover:text-[#9A783C] transition-colors duration-400 mb-2">
          {eje.titulo}
        </h3>
        <p className="font-body text-[15px] lg:text-sm text-[#4E4A43] leading-relaxed">
          {eje.detalle}
        </p>
      </div>
      <span className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 font-body text-[12px] lg:text-[11px] font-medium uppercase tracking-[0.2em] text-[#7D5E29] group-hover:text-[#161513] transition-colors">
        <span>{eje.cta}</span>
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  ));

  return (
    <section className="py-14 lg:py-24 bg-[#F7F4EE] text-[#161513] border-t border-[#161513]/[0.08] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Dirección titular · bloque editorial compacto */}
        <div className="grid grid-cols-[6.75rem_1fr] sm:grid-cols-[9rem_1fr] gap-x-4 gap-y-5 items-center lg:grid-cols-12 lg:gap-x-14 lg:gap-y-6 lg:items-start">
          {/* Retrato */}
          <div className="col-start-1 row-start-1 lg:col-span-4 lg:row-span-4">
            <GsapApertureReveal direction="left">
              <KineticCard3D maxTilt={3.5} className="rounded-2xl">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl lg:rounded-2xl bg-[#EFEAE0] border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.22)] lg:max-w-[330px]">
                  <Image
                    src={fotoEstela}
                    alt={`${nombreEstela} — Martillera colegiada, ALTUM SCI`}
                    fill
                    sizes="(min-width: 1024px) 330px, (min-width: 640px) 144px, 108px"
                    placeholder="blur"
                    blurDataURL={LUXURY_BLUR_DATA_URL}
                    className="object-cover object-top"
                  />
                  <div className="hidden lg:block absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#161513]/45 via-transparent to-transparent" />
                  <div className="hidden lg:flex absolute bottom-3.5 left-3.5 right-3.5 items-center justify-between px-3.5 py-2 rounded-xl bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.1] shadow-sm">
                    <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#161513]">
                      Titular
                    </span>
                    <span className="font-mono text-[11px] text-[#7D5E29] font-medium">
                      {matriculaEstela}
                    </span>
                  </div>
                </div>
              </KineticCard3D>
            </GsapApertureReveal>
          </div>

          {/* Nombre y credenciales */}
          <ScrollLateralGlide
            direction="right"
            distance={36}
            className="col-start-2 row-start-1 lg:col-start-5 lg:col-span-8 lg:pt-2"
          >
            <div className="flex items-center gap-3 mb-2 lg:mb-3.5">
              <span className="hidden sm:block h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[11px] text-[#7D5E29]">
                La titular
              </span>
            </div>
            <h2
              className="lux-display text-[#161513]"
              style={{ fontSize: "clamp(1.9rem, 4vw, 3.5rem)" }}
            >
              <SplitLineReveal>
                <span className="block lg:inline">{nombrePila}</span>{" "}
                <em className="rd-serif text-[#9A783C]">{apellido}</em>
              </SplitLineReveal>
            </h2>
            <p className="mt-1.5 font-body text-[13px] lg:text-[14px] text-[#5E584F] leading-snug">
              <span className="lg:hidden">
                Martillera y corredora pública colegiada
              </span>
              <span className="hidden lg:inline">
                {perfil?.titulo || "Martillera y Corredora Pública Colegiada"}{" "}
                · {colegioEstela}
              </span>
            </p>
          </ScrollLateralGlide>

          {/* Cita */}
          <ScrollLateralGlide
            direction="right"
            distance={52}
            className="col-span-2 lg:col-start-5 lg:col-span-8"
          >
            <blockquote className="pl-4 lg:pl-5 border-l-2 border-[#9A783C]/70">
              <p className="font-editorial italic text-[#161513] text-[1.4rem] sm:text-[1.75rem] leading-snug">
                &ldquo;{fraseConfianza}&rdquo;
              </p>
            </blockquote>
          </ScrollLateralGlide>

          {/* Credenciales clave */}
          <dl className="col-span-2 lg:col-start-5 lg:col-span-8 grid grid-cols-3 border-y border-[#161513]/[0.1] divide-x divide-[#161513]/[0.1]">
            {[
              { k: "Matrícula", v: matriculaEstela.replace(/^Mat\.\s*/, "") },
              { k: "Colegio", v: "Río Negro" },
              { k: "Cobertura", v: "Provincial" },
            ].map((d) => (
              <div key={d.k} className="py-3 px-3 first:pl-0 lg:py-4 lg:px-6">
                <dt className="font-body text-[10.5px] lg:text-[11px] font-medium uppercase tracking-[0.18em] text-[#5E584F]">
                  {d.k}
                </dt>
                <dd className="mt-1 font-display text-[1.1rem] lg:text-[1.35rem] leading-tight text-[#161513]">
                  {d.v}
                </dd>
              </div>
            ))}
          </dl>

          {/* Acciones */}
          <div className="col-span-2 lg:col-start-5 lg:col-span-8 flex flex-wrap items-center gap-3">
            <MagneticPull strength={0.18}>
              <a
                href={`https://wa.me/${whatsappEstela}?text=${encodeURIComponent(
                  "Hola Estela Mari Rojas (ALTUM SCI), quisiera coordinar una entrevista privada en Río Negro.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  track("whatsapp_click", { origen: "nosotros" })
                }
                className="lux-btn lux-btn-ink !h-12 !pl-6 !pr-2"
              >
                <span className="rd-roll">
                  <span>Hablar con Estela</span>
                  <span aria-hidden="true">Hablar con Estela</span>
                </span>
                <span className="rd-btn__icon !w-8 !h-8">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </a>
            </MagneticPull>
            <button
              type="button"
              onClick={() => {
                track("cta_click", { origen: "nosotros", accion: "tasacion" });
                window.dispatchEvent(
                  new CustomEvent("altum:open-concierge", {
                    detail: { mode: "tasacion" },
                  }),
                );
              }}
              className="inline-flex items-center justify-center px-4 sm:px-5 h-12 rounded-full border border-[#161513]/[0.16] bg-[#FCFBF8]/80 text-[#161513] hover:border-[#9A783C] hover:text-[#7D5E29] font-body text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-400"
            >
              <span className="sm:hidden">Tasación</span>
              <span className="hidden sm:inline">Pedir tasación</span>
            </button>
          </div>
        </div>

        <HairlineReveal variant="light" className="my-8 lg:my-14" />

        {/* Servicios: carrusel (mobile) · franja de 3 columnas (desktop) */}
        <SnapRail items={servicioCards} label="Servicios de ALTUM SCI" />
        <div className="hidden lg:grid grid-cols-3 divide-x divide-[#161513]/[0.1]">
          {PRACTICA_EJES.map((eje, i) => (
            <m.div
              key={eje.num}
              initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: LUX_EASE }}
              className="flex px-8 first:pl-0 last:pr-0"
            >
              {servicioCards[i]}
            </m.div>
          ))}
        </div>

        {/* Testimonios */}
        <div className="mt-8 pt-8 lg:mt-16 lg:pt-14 border-t border-[#161513]/[0.1]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2 lg:gap-6 mb-5 lg:mb-8">
            <div>
              <span className="lux-eyebrow text-[11px] text-[#7D5E29] block mb-2">
                Testimonios
              </span>
              <h3 className="font-display text-[1.75rem] sm:text-3xl leading-tight text-[#161513]">
                <SplitLineReveal>
                  Experiencias en{" "}
                  <em className="rd-serif text-[#9A783C]">Río Negro.</em>
                </SplitLineReveal>
              </h3>
            </div>
            <p className="font-body text-[13px] text-[#5E584F] max-w-sm">
              Por confidencialidad, reservamos apellidos y direcciones de cada
              operación.
            </p>
          </div>

          <SnapRail
            label="Testimonios de clientes"
            items={TESTIMONIOS.map((item) => (
              <TestimonioCard key={item.cliente} item={item} />
            ))}
          />
          <TestimoniosMarquee />
        </div>
      </div>
    </section>
  );
}
