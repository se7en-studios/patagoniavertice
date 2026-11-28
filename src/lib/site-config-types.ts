export interface PerfilOwner {
  nombre: string;
  titulo: string;
  matricula: string;
  colegio: string;
  telefono: string;
  whatsapp: string;
  email: string;
  foto: string;
  bio: string;
  cobertura: string;
  aniosExperiencia: number | string;
  operacionesConcretadas: number | string;
  horarioAtencion?: string;
  direccionOficina?: string;
  fraseConfianza?: string;
  subfraseConfianza?: string;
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
  activo: boolean;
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

export interface SiteConfig {
  perfil: PerfilOwner;
  hero: HeroLandingConfig;
  statsManifiesto: StatManifiesto[];
  bandaLago: BandaLagoConfig;
  servicios: ServicioConfig[];
  zonas: ZonaConfig[];
  faqs: FaqLandingItem[];
}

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
    bio: "Martillera y Corredora Pública con trayectoria en la Provincia de Río Negro. Especializada en residencias de categoría, desarrollos seleccionados, tasaciones periciales oficiales y asesoría patrimonial confidencial.",
    cobertura: "Cipolletti, San Carlos de Bariloche, General Roca y Catriel — Río Negro",
    aniosExperiencia: "+12",
    operacionesConcretadas: "+180",
    horarioAtencion: "Lunes a Sábados · Atención con cita previa",
    direccionOficina: "Cipolletti · Provincia de Río Negro",
    fraseConfianza:
      "El verdadero lujo inmobiliario es la certeza jurídica y la discreción.",
    subfraseConfianza:
      "Cada operación se construye con documentación verificada, acuerdos escritos con precisión y acompañamiento personal colegiado hasta la escritura.",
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
      id: "alquileres",
      titulo: "Administración & Locaciones Seleccionadas",
      descripcion:
        "Gestión llave en mano de propiedades residenciales y ejecutivas en Río Negro con respaldo contractual colegiado.",
      activo: true,
    },
    {
      id: "tasaciones",
      titulo: "Tasaciones Oficiales & Consultoría",
      descripcion:
        "Dictámenes técnicos de valuación con validez notarial, judicial y bancaria firmados por Martillera Colegiada (Mat. 35 RP 2026).",
      activo: true,
    },
    {
      id: "consultoria",
      titulo: "Estructuración Legal & Contratos",
      descripcion:
        "Redacción y auditoría de reservas, boletos de compraventa y cesiones bajo supervisión colegiada en Río Negro.",
      activo: true,
    },
  ],
  zonas: [
    {
      id: "cipolletti",
      nombre: "Cipolletti",
      provincia: "Río Negro",
      descripcion:
        "El enclave residencial más consolidado del Alto Valle rionegrino, con barrios cerrados y arquitectura contemporánea.",
      destacado: "Residencias & Barrios Privados",
      tipoInversion: "Residencias & Barrios Privados",
      activo: true,
    },
    {
      id: "bariloche",
      nombre: "San Carlos de Bariloche",
      provincia: "Río Negro",
      descripcion:
        "Propiedades de montaña, vistas panorámicas y refugios exclusivos en la cordillera de Río Negro.",
      destacado: "Cordillera & Lago",
      tipoInversion: "Cordillera & Segunda Residencia",
      activo: true,
    },
    {
      id: "general-roca",
      nombre: "General Roca",
      provincia: "Río Negro",
      descripcion:
        "Chacras parquizadas, fincas de descanso y desarrollos residenciales en el corazón del Alto Valle rionegrino.",
      destacado: "Chacras & Desarrollos",
      tipoInversion: "Chacras, Fincas & Loteos",
      activo: true,
    },
    {
      id: "catriel",
      nombre: "Catriel",
      provincia: "Río Negro",
      descripcion:
        "Activos estratégicos y propiedades ejecutivas en el norte de la Provincia de Río Negro.",
      destacado: "Norte Rionegrino",
      tipoInversion: "Desarrollo & Activos Corporativos",
      activo: true,
    },
  ],
  faqs: [
    {
      id: "faq-1",
      categoria: "Adquisición",
      pregunta: "¿Por qué los valores de las propiedades se informan de manera privada?",
      respuesta:
        "Trabajamos bajo estándares de discreción patrimonial propios del segmento inmobiliario de alta gama. Los valores y carpetas técnicas se comparten confidencialmente con interesados directos.",
    },
    {
      id: "faq-2",
      categoria: "Tasaciones",
      pregunta: "¿En cuánto tiempo entregan el dictamen de tasación oficial?",
      respuesta:
        "Coordinamos el relevamiento técnico y entregamos el informe de valuación firmado por la Martillera Estela Mari Rojas (Mat. 35 RP 2026) dentro de las 24 a 48 horas hábiles.",
    },
    {
      id: "faq-3",
      categoria: "Adquisición",
      pregunta: "¿Puedo adquirir una propiedad en Río Negro si resido fuera de la provincia?",
      respuesta:
        "Sí. Gestionamos visitas privadas en alta definición, auditoría dominial completa y coordinación notarial para operar a distancia con total seguridad jurídica.",
    },
  ],
};
