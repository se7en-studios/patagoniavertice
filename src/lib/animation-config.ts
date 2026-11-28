/**
 * Configuración centralizada de timings y easing cinematográficos para ALTUM SCI.
 * Movimiento pausado, ponderado y sin rebotes bruscos (inmobiliaria de lujo).
 */
export const LUX_EASE = [0.22, 1, 0.36, 1] as const;

export const animConfig = {
  fast: 0.4,
  normal: 0.8,
  slow: 1.25,

  easeInOut: [0.65, 0, 0.35, 1] as const,
  easeOut: [0.22, 1, 0.36, 1] as const,
  easeIn: [0.4, 0, 1, 1] as const,
  luxury: LUX_EASE,

  fadeInUp: {
    initial: { opacity: 0, y: 26 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.85, ease: LUX_EASE },
  },

  staggerContainer: {
    initial: { opacity: 0 },
    whileInView: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.15,
      },
    },
    viewport: { once: true, margin: "-60px" },
  },
} as const;
