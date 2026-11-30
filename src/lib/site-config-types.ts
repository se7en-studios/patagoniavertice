export interface PerfilOwner {
  nombre: string;
  titulo: string;
  matricula: string;
  colegio: string;
  telefono: string;
  whatsapp: string;
  email: string;
  foto: string;
  logoUrl?: string;
  bio: string;
  cobertura: string;
  aniosExperiencia: number | string;
  operacionesConcretadas: number | string;
  horarioAtencion?: string;
  direccionOficina?: string;
  fraseConfianza?: string;
  subfraseConfianza?: string;
  redes?: {
    instagram?: string;
    linkedin?: string;
    facebook?: string;
  };
}

export interface ServicioConfig {
  id: string;
  titulo: string;
  descripcion: string;
  activo: boolean;
}

export interface ZonaConfig {
  id: string;
  nombre: string;
  provincia: string;
  destacado: string;
  descripcion: string;
  tipoInversion: string;
  imagen?: string;
  coords?: string;
  enlace?: string;
  activo: boolean;
}

export interface HeroSlideConfig {
  id: string;
  title: string;
  subtitle: string;
  region: string;
  image: string;
  href: string;
}

export interface HeroLandingConfig {
  eyebrow: string;
  anuncioTop: string;
  mostrarAnuncioTop: boolean;
  tituloPrincipal: string;
  tituloCursiva: string;
  subtitulo: string;
  ctaPrimario: string;
  ctaSecundario: string;
  loteDestacadoTitulo: string;
  loteDestacadoPrecio: string;
  slides?: HeroSlideConfig[];
}

export interface StatManifiesto {
  id: string;
  valor: string;
  etiqueta: string;
  detalle: string;
}

export interface BandaLagoConfig {
  etiqueta: string;
  titulo: string;
  tituloCursiva: string;
  descripcion: string;
  precioDesde: string;
  superficieRef: string;
  distanciaRef: string;
}

export interface FaqLandingItem {
  id: string;
  categoria?: string;
  pregunta: string;
  respuesta: string;
}

export interface ThemeConfig {
  preset: "caliza-bronce" | "marfil-salvia" | "piedra-grafito" | "arena-terracota" | "custom";
  bgPrimary: string;
  bgSecondary: string;
  surfaceCard: string;
  inkPrimary: string;
  inkSecondary: string;
  accent: string;
  borderRadius: "editorial" | "arquitectonico" | "organico";
  fontStyle: "clasica" | "contemporanea";
  motionLevel: "elegante" | "sutil" | "ninguna";
  mostrarCortina: boolean;
  mostrarGrano: boolean;
}

export type SectionKey =
  | "caminos"
  | "propuesta"
  | "galeria"
  | "propiedades"
  | "zonas"
  | "nosotros"
  | "hoja_ruta"
  | "tasador"
  | "faq"
  | "cierre";

export interface SectionOrderItem {
  id: SectionKey;
  label: string;
  visible: boolean;
}

export interface SiteConfig {
  perfil: PerfilOwner;
  hero: HeroLandingConfig;
  statsManifiesto: StatManifiesto[];
  bandaLago: BandaLagoConfig;
  servicios: ServicioConfig[];
  zonas: ZonaConfig[];
  faqs: FaqLandingItem[];
  theme: ThemeConfig;
  secciones: SectionOrderItem[];
}

export const THEME_PRESETS: Record<
  Exclude<ThemeConfig["preset"], "custom">,
  {
    label: string;
    descripcion: string;
    colors: Pick<
      ThemeConfig,
      | "bgPrimary"
      | "bgSecondary"
      | "surfaceCard"
      | "inkPrimary"
      | "inkSecondary"
      | "accent"
    >;
  }
> = {
  "caliza-bronce": {
    label: "Caliza & Bronce",
    descripcion: "Identidad boutique original ALTUM SCI",
    colors: {
      bgPrimary: "#F7F4EE",
      bgSecondary: "#EFEAE0",
      surfaceCard: "#FCFBF8",
      inkPrimary: "#161513",
      inkSecondary: "#4E4A43",
      accent: "#9A783C",
    },
  },
  "marfil-salvia": {
    label: "Marfil & Salvia Patagónica",
    descripcion: "Frescura cordillerana con acento verde mineral",
    colors: {
      bgPrimary: "#F6F7F3",
      bgSecondary: "#EAECE4",
      surfaceCard: "#FCFDFB",
      inkPrimary: "#171C18",
      inkSecondary: "#49524B",
      accent: "#4B6B56",
    },
  },
  "piedra-grafito": {
    label: "Piedra & Grafito Editorial",
    descripcion: "Minimalismo arquitectónico de galería",
    colors: {
      bgPrimary: "#F5F5F3",
      bgSecondary: "#EAEAE6",
      surfaceCard: "#FFFFFF",
      inkPrimary: "#121212",
      inkSecondary: "#4D4D4A",
      accent: "#6B5E4C",
    },
  },
  "arena-terracota": {
    label: "Arena & Terracota Andina",
    descripcion: "Calidez solar del Alto Valle rionegrino",
    colors: {
      bgPrimary: "#F9F4EC",
      bgSecondary: "#F0E5D6",
      surfaceCard: "#FFFDF9",
      inkPrimary: "#1E1713",
      inkSecondary: "#57483F",
      accent: "#A45D3A",
    },
  },
};

export const DEFAULT_SECCIONES: SectionOrderItem[] = [
  { id: "caminos", label: "Tres Caminos (Vender · Comprar · Tasar)", visible: true },
  { id: "propuesta", label: "Propuesta de Valor & Estadísticas", visible: true },
  { id: "galeria", label: "Galería en Movimiento (scroll lateral)", visible: true },
  { id: "propiedades", label: "Cartera Seleccionada", visible: true },
  { id: "zonas", label: "Territorios Rionegrinos", visible: true },
  { id: "nosotros", label: "Dirección Titular (Estela)", visible: true },
  { id: "hoja_ruta", label: "Simulador de Hoja de Ruta", visible: true },
  { id: "tasador", label: "Tasación Pericial Express", visible: true },
  { id: "faq", label: "Preguntas Frecuentes (FAQ)", visible: true },
  { id: "cierre", label: "Cierre · Consulta en 30 segundos", visible: true },
];

export const DEFAULT_HERO_SLIDES: HeroSlideConfig[] = [
  {
    id: "bariloche",
    title: "San Carlos de Bariloche",
    subtitle: "Residencias de montaña & costa de lago",
    region: "Cordillera · Río Negro",
    image: "/luxury/bariloche-estate.jpg",
    href: "/inmobiliaria-bariloche",
  },
  {
    id: "cipolletti",
    title: "Cipolletti",
    subtitle: "Barrios cerrados & residencias contemporáneas",
    region: "Alto Valle · Río Negro",
    image: "/luxury/cipolletti-villa.jpg",
    href: "/inmobiliaria-cipolletti",
  },
  {
    id: "roca",
    title: "General Roca",
    subtitle: "Chacras de categoría & desarrollos privados",
    region: "Alto Valle · Río Negro",
    image: "/luxury/roca-chacra.jpg",
    href: "/inmobiliaria-general-roca",
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  perfil: {
    nombre: "Estela Mari Rojas",
    titulo: "Martillera y Corredora Pública Colegiada",
    matricula: "Mat. 35 RP 2026",
    colegio:
      "Colegio de Martilleros y Corredores Públicos de Río Negro (IV Circunscripción)",
    telefono: "+54 9 299 609-5742",
    whatsapp: "5492996095742",
    email: "altumsci@gmail.com",
    foto: "/estela-avatar.jpg",
    logoUrl: "/logo-altum-crop.png",
    bio: "Martillera y Corredora Pública con trayectoria en la Provincia de Río Negro. Especializada en residencias de categoría, desarrollos seleccionados, tasaciones periciales oficiales y asesoría patrimonial confidencial.",
    cobertura:
      "Cipolletti, San Carlos de Bariloche, General Roca, Catriel y Viedma — Río Negro",
    aniosExperiencia: "+12",
    operacionesConcretadas: "+180",
    horarioAtencion: "Lunes a Sábados · Atención con cita previa",
    direccionOficina: "Cipolletti · Provincia de Río Negro",
    fraseConfianza:
      "El verdadero lujo inmobiliario es la certeza jurídica y la discreción.",
    subfraseConfianza:
      "Cada operación se construye con documentación verificada, acuerdos escritos con precisión y acompañamiento personal colegiado hasta la escritura.",
    redes: {
      instagram: "",
      linkedin: "",
      facebook: "",
    },
  },
  hero: {
    eyebrow: "ALTUM SCI · Real Estate & Consultoría Patrimonial",
    anuncioTop: "Cartera Exclusiva · Provincia de Río Negro",
    mostrarAnuncioTop: false,
    tituloPrincipal: "Patrimonio inmobiliario exclusivo",
    tituloCursiva: "en Río Negro.",
    subtitulo:
      "Curaduría confidencial de residencias, lotes seleccionados y chacras en Cipolletti, San Carlos de Bariloche, General Roca y Catriel, bajo dirección personal colegiada.",
    ctaPrimario: "Explorar cartera",
    ctaSecundario: "Entrevista directa con Estela",
    loteDestacadoTitulo: "Cartera Privada · Río Negro",
    loteDestacadoPrecio: "Valor privado",
    slides: DEFAULT_HERO_SLIDES,
  },
  statsManifiesto: [
    {
      id: "st-1",
      valor: "100%",
      etiqueta: "Provincia de Río Negro",
      detalle: "Cipolletti, Bariloche, General Roca y Catriel",
    },
    {
      id: "st-2",
      valor: "+12 años",
      etiqueta: "Trayectoria Profesional",
      detalle: "Dirección titular sin intermediarios",
    },
    {
      id: "st-3",
      valor: "48 hs",
      etiqueta: "Dictamen Pericial",
      detalle: "Tasaciones con firma colegiada oficial",
    },
    {
      id: "st-4",
      valor: "100%",
      etiqueta: "Auditoría Dominial",
      detalle: "Títulos, mensuras y supervisión notarial",
    },
  ],
  bandaLago: {
    etiqueta: "Provincia de Río Negro",
    titulo: "Cartera exclusiva",
    tituloCursiva: "en Río Negro",
    descripcion:
      "Propiedades seleccionadas con títulos auditados y valores privados.",
    precioDesde: "Valor privado",
    superficieRef: "Consultar",
    distanciaRef: "Provincia de Río Negro",
  },
  servicios: [
    {
      id: "venta",
      titulo: "Compra & Venta de Propiedades Exclusivas",
      descripcion:
        "Representación personalizada de residencias, chacras y desarrollos seleccionados en Cipolletti, Bariloche, General Roca y toda la Provincia de Río Negro.",
      activo: true,
    },
    {
      id: "tasaciones",
      titulo: "Tasaciones Periciales Oficiales",
      descripcion:
        "Dictámenes técnicos firmados por Martillera Pública Colegiada (Mat. 35 RP 2026) con comparables reales de escritura para operaciones privadas, sucesiones y empresas.",
      activo: true,
    },
    {
      id: "administracion",
      titulo: "Gestión Patrimonial & Locaciones",
      descripcion:
        "Administración integral de contratos residenciales y corporativos, calificación rigurosa de locatarios y resguardo jurídico continuo.",
      activo: true,
    },
    {
      id: "distancia",
      titulo: "Operaciones a Distancia & Asesoría Notarial",
      descripcion:
        "Protocolo completo para compradores no residentes: auditoría dominial ante el RPI de Río Negro, recorridas en vivo y coordinación con escribanía local.",
      activo: true,
    },
  ],
  zonas: [
    {
      id: "cipolletti",
      nombre: "Cipolletti",
      provincia: "Río Negro",
      destacado: "Barrios cerrados · Residencias",
      descripcion:
        "Principal polo residencial y corporativo del Alto Valle rionegrino, con barrios cerrados consolidados y alta liquidez.",
      tipoInversion: "Residencial & Desarrollos",
      imagen: "/luxury/cipolletti-villa.jpg",
      coords: "38°56′S · 67°59′O",
      enlace: "/inmobiliaria-cipolletti",
      activo: true,
    },
    {
      id: "bariloche",
      nombre: "San Carlos de Bariloche",
      provincia: "Río Negro",
      destacado: "Cordillera · Lago Nahuel Huapi",
      descripcion:
        "Residencias de montaña, fracciones con vista al lago y propiedades off-market de máxima proyección patrimonial.",
      tipoInversion: "Residencias & Lotes de Montaña",
      imagen: "/luxury/bariloche-estate.jpg",
      coords: "41°08′S · 71°18′O",
      enlace: "/inmobiliaria-bariloche",
      activo: true,
    },
    {
      id: "general-roca",
      nombre: "General Roca",
      provincia: "Río Negro",
      destacado: "Chacras · Barrios consolidados",
      descripcion:
        "Fracciones productivas con derecho de riego, residencias familiares y activos con valuación pericial oficial.",
      tipoInversion: "Chacras & Residencial",
      imagen: "/luxury/roca-chacra.jpg",
      coords: "39°02′S · 67°35′O",
      enlace: "/inmobiliaria-general-roca",
      activo: true,
    },
    {
      id: "catriel",
      nombre: "Catriel",
      provincia: "Río Negro",
      destacado: "Corredor energético · Renta",
      descripcion:
        "Plaza estratégica del norte rionegrino con demanda corporativa sostenida en locaciones y suelo productivo.",
      tipoInversion: "Corporativo & Lotes",
      imagen: "/luxury/private-salon.jpg",
      coords: "37°52′S · 67°47′O",
      enlace: "/inmobiliaria-catriel",
      activo: true,
    },
    {
      id: "viedma-las-grutas",
      nombre: "Viedma & Las Grutas",
      provincia: "Río Negro",
      destacado: "Costa Atlántica Patagónica",
      descripcion:
        "Capital provincial sobre el río Negro y el balneario patagónico más consolidado, con residencias costeras y lotes de proyección.",
      tipoInversion: "Costa Atlántica & Residencias",
      imagen: "/luxury/bariloche-estate.jpg",
      coords: "40°48′S · 62°59′O",
      enlace: "/inmobiliaria-viedma-las-grutas",
      activo: true,
    },
  ],
  faqs: [
    {
      id: "faq-1",
      categoria: "Privacidad",
      pregunta: "¿Por qué no figuran precios públicos en las propiedades?",
      respuesta:
        "Por política de discreción patrimonial de ALTUM SCI, los valores y condiciones comerciales se informan únicamente de manera privada bajo consulta directa con la titular.",
    },
    {
      id: "faq-2",
      categoria: "Jurisdicción",
      pregunta: "¿En qué localidades opera ALTUM SCI?",
      respuesta:
        "Operamos exclusivamente en la Provincia de Río Negro: Cipolletti, San Carlos de Bariloche, General Roca, Catriel, Viedma y Las Grutas.",
    },
    {
      id: "faq-3",
      categoria: "Tasaciones",
      pregunta: "¿Las tasaciones tienen validez oficial?",
      respuesta:
        "Sí. Cada dictamen lleva la firma de Estela Mari Rojas, Martillera y Corredora Pública Colegiada (Mat. 35 RP 2026, Colegio de Martilleros de Río Negro).",
    },
  ],
  theme: {
    preset: "caliza-bronce",
    ...THEME_PRESETS["caliza-bronce"].colors,
    borderRadius: "editorial",
    fontStyle: "clasica",
    motionLevel: "elegante",
    mostrarCortina: true,
    mostrarGrano: true,
  },
  secciones: DEFAULT_SECCIONES,
};

/** Combina de forma segura una configuración parcial (Firestore/JSON viejo) con los defaults actuales. */
export function mergeSiteConfig(partial?: Partial<SiteConfig> | null): SiteConfig {
  if (!partial) return DEFAULT_SITE_CONFIG;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...partial,
    perfil: {
      ...DEFAULT_SITE_CONFIG.perfil,
      ...(partial.perfil || {}),
      redes: {
        ...DEFAULT_SITE_CONFIG.perfil.redes,
        ...(partial.perfil?.redes || {}),
      },
    },
    hero: {
      ...DEFAULT_SITE_CONFIG.hero,
      ...(partial.hero || {}),
      slides:
        partial.hero?.slides && partial.hero.slides.length > 0
          ? partial.hero.slides
          : DEFAULT_HERO_SLIDES,
    },
    bandaLago: {
      ...DEFAULT_SITE_CONFIG.bandaLago,
      ...(partial.bandaLago || {}),
    },
    theme: {
      ...DEFAULT_SITE_CONFIG.theme,
      ...(partial.theme || {}),
    },
    secciones: mergeSecciones(partial.secciones),
    statsManifiesto:
      Array.isArray(partial.statsManifiesto) && partial.statsManifiesto.length > 0
        ? partial.statsManifiesto
        : DEFAULT_SITE_CONFIG.statsManifiesto,
    servicios:
      Array.isArray(partial.servicios) && partial.servicios.length > 0
        ? partial.servicios
        : DEFAULT_SITE_CONFIG.servicios,
    zonas:
      Array.isArray(partial.zonas) && partial.zonas.length > 0
        ? partial.zonas
        : DEFAULT_SITE_CONFIG.zonas,
    faqs:
      Array.isArray(partial.faqs) && partial.faqs.length > 0
        ? partial.faqs
        : DEFAULT_SITE_CONFIG.faqs,
  };
}

export function buildThemeCssVars(theme: ThemeConfig): string {
  const radius =
    theme.borderRadius === "arquitectonico"
      ? "0.5rem"
      : theme.borderRadius === "organico"
        ? "2rem"
        : "1.5rem";
  const displayFont =
    theme.fontStyle === "contemporanea"
      ? '"Manrope Variable", system-ui, sans-serif'
      : '"Cormorant Garamond", Georgia, serif';

  return `:root {
  --altum-bg: ${theme.bgPrimary};
  --altum-bg-alt: ${theme.bgSecondary};
  --altum-card: ${theme.surfaceCard};
  --altum-ink: ${theme.inkPrimary};
  --altum-ink-muted: ${theme.inkSecondary};
  --altum-accent: ${theme.accent};
  --altum-radius-card: ${radius};
  --altum-display-font: ${displayFont};
}`;
}

/**
 * Respeta el orden y la visibilidad guardados en el CMS, descarta claves
 * desconocidas e inserta las secciones nuevas en su posición por defecto, para
 * que una configuración guardada antes de agregarlas no las oculte.
 */
export function mergeSecciones(saved: unknown): SectionOrderItem[] {
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_SECCIONES;
  const known = new Map(DEFAULT_SECCIONES.map((d) => [d.id, d]));
  const seen = new Set<string>();
  const result: SectionOrderItem[] = [];
  for (const item of saved as SectionOrderItem[]) {
    if (!item || !known.has(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push({ ...known.get(item.id)!, visible: item.visible !== false });
  }
  DEFAULT_SECCIONES.forEach((def, defIdx) => {
    if (seen.has(def.id)) return;
    // Ubicarla justo después de la sección que la precede en el orden por defecto
    // (o al principio si es la primera), aunque el resto se haya reordenado.
    const prevIds = DEFAULT_SECCIONES.slice(0, defIdx).map((d) => d.id).reverse();
    const anchorId = prevIds.find((id) => seen.has(id));
    const at = anchorId ? result.findIndex((r) => r.id === anchorId) + 1 : 0;
    result.splice(at, 0, { ...def });
    seen.add(def.id);
  });
  return result;
}
