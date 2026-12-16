import type { AboutContent } from '~/types/about'
import type { SocialMediaType } from '~/types/common'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../../utils/siteSettings.ts'

export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const REGEX_COMMON = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?: [A-Za-zÁÉÍÓÚáéíóúÑñ]+)*$/
export const REGEX_LARGE_TEXT = /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9,.\-+¿¡?"'()!\s]+$/

/** Textos del contacto que llevan parámetros del sitio (el panel los cambia en Parámetros). */
export const contactBenefits = (settings: SiteSettings = DEFAULT_SITE_SETTINGS) => [
  `Procuro responder en menos de ${settings.responseHours} horas hábiles`,
  ...(settings.freeFirstConsultation ? ['Primera consulta sin costo ni compromiso'] : [])
]

export const contactCompactDescription = (settings: SiteSettings = DEFAULT_SITE_SETTINGS) =>
  `Escríbeme; procuro responder en menos de ${settings.responseHours} horas hábiles.`

export const CONTACT_COMPACT_COPY = {
  legal: { heading: '¿Tienes dudas sobre este documento?' },
  portfolio: { heading: '¿Viste algo parecido a lo que necesitas?' }
}

export const contactPortfolioDescription = (settings: SiteSettings = DEFAULT_SITE_SETTINGS) =>
  `Escríbeme y vemos si encaja; procuro responder en menos de ${settings.responseHours} horas hábiles.`

/** Título y frase del pie compacto; sin variante (o desconocida) queda el texto legal. */
export const contactCompactCopy = (
  variant?: unknown,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS
) =>
  variant === 'portfolio'
    ? {
        heading: CONTACT_COMPACT_COPY.portfolio.heading,
        description: contactPortfolioDescription(settings)
      }
    : {
        heading: CONTACT_COMPACT_COPY.legal.heading,
        description: contactCompactDescription(settings)
      }

export const HOME_HERO_COPY = {
  /** Quién soy. */
  eyebrow: 'Miguel Álvarez · Desarrollador de software',
  /** Qué hago. "muted" va apagado y "accent" en ámbar (solo cambia el color, sin subrayado). */
  title: {
    before: 'Consultoría y desarrollo de ',
    muted: 'software',
    middle: ' a\u00a0la medida para ',
    accent: 'tu\u00a0negocio',
    after: '.'
  },
  /** Cómo ayudo. */
  lead: {
    before: 'Antes de escribir código entiendo tu problema. Te ayudo a ',
    strong: 'decidir qué construir, cómo y en qué orden',
    after: '.'
  }
}
export const HOME_COPY = {
  hero: {
    availability: 'Disponible para nuevos proyectos y consultoría técnica',
    proofPrefix: 'Disponible'
  },
  services: {
    eyebrow: 'Qué hago y cómo pienso',
    heading: 'La tecnología es importante. Entender el problema, todavía más.',
    descriptionStart:
      'Mi trabajo no empieza escogiendo un framework. Empieza por entender qué quieres lograr, qué tienes hoy y qué es',
    viable: 'viable con tu presupuesto y tus tiempos.',
    prompt: '¿En qué punto estás?',
    detailsCta: 'Ver detalle',
    detailLabels: {
      audience: 'Para quién',
      approach: 'Cómo ayudo',
      deliverables: 'Qué recibes',
      phases: 'Fases aplicables'
    }
  },
  process: {
    heading: 'Cómo avanzamos, etapa por etapa',
    description:
      'Entro en una o varias etapas, según lo que necesites. Si el proyecto lo pide, sumo colaboradores de confianza; sigo siendo tu único interlocutor.',
    eyebrow: 'Cómo trabajo',
    doLabel: 'Qué hacemos',
    receiveLabel: 'Qué recibes',
    receiveNote: 'Lo que recibes se acuerda al empezar cada proyecto.',
    receiveShort: 'Recibes:'
  },
  portfolio: {
    heading: 'Lo que he construido',
    description: 'Dos productos propios, en beta.',
    allLabel: 'Portafolio completo',
    allHeading: '¿Buscas algo más?',
    allDescription: 'Explora más proyectos y conoce el contexto detrás de cada uno.',
    allCta: 'Ver todos los proyectos'
  },
  about: {
    eyebrow: 'Sobre mí',
    heading: 'Un poco más sobre mí',
    role: 'Desarrollador de software',
    tagline: 'Software que parte de tu necesidad.',
    name: 'Miguel Álvarez',
    interests: ['Cultura geek', 'Café & charlas', 'Aprendizaje continuo'],
    principleLabel: 'Principio clave',
    location: 'Medellín, Colombia',
    remote: 'Trabajo en remoto',
    intro:
      'Soy Miguel y hago software. Hoy trabajo con emprendedores y negocios para convertir una necesidad en una herramienta que sí se use. Te explico cada decisión en palabras sencillas y te digo cuando algo no te conviene.',
    quote:
      'Un proyecto que no se piensa a futuro termina en reprocesos y en módulos que nadie entiende por separado. Por eso dimensiono antes de construir.',
    howIWorkTitle: 'Mi criterio al empezar un proyecto',
    howIWork:
      'Lo primero que reviso no es la tecnología: es qué parte del sistema va a doler en seis meses. Lo aprendí trabajando en sectores distintos entre sí, con equipos en varios países, y lo sigo aplicando al construir mis propios productos de principio a fin.',
    beyondWorkTitle: 'Fuera del trabajo',
    beyondWork:
      'Soy relajado y tranquilo, apasionado de la tecnología y la cultura geek. Me gusta salir a caminar y olvidarme un poco de las cosas, los días de pizza, las salidas con amigos y compartir siempre un buen café. También relajarme viendo películas y series, y estar siempre buscando algo nuevo que aprender.',
    toolsTitle: 'Herramientas',
    imageAlt: 'Miguel Álvarez, desarrollador de software, trabajando en remoto',
    highlights: [
      { value: '{años}+', label: 'años haciendo software' },
      { value: '4', label: 'sectores, de IoT a LegalTech' },
      { value: '2', label: 'productos propios en beta' }
    ]
  },
  contact: {
    eyebrow: 'Hablemos',
    location: 'Medellín, Colombia',
    heading: '¿Tienes algo en mente?',
    description:
      'No necesitas tener un documento técnico ni todos los requisitos definidos. Cuéntame qué quieres hacer, qué problema tienes o qué quieres mejorar. Primero hablamos; después vemos si puedo ayudarte.',
    benefits: contactBenefits(),
    compact: {
      heading: CONTACT_COMPACT_COPY.legal.heading,
      description: contactCompactDescription(),
      cta: 'Escríbeme'
    },
    privacy:
      'Uso tus datos para responderte y, si lo pides, enviarte una propuesta, según la Política de privacidad.',
    consent: 'Acepto el tratamiento de mis datos personales según la',
    privacyLink: 'Política de privacidad',
    serviceDescription: 'Servicios de consultoría y desarrollo de software',
    sendError: 'Error al enviar el mensaje. Por favor, inténtalo de nuevo más tarde.',
    // Mensajes por código de error del servidor. `{suggestion}` se reemplaza por el dominio sugerido.
    errors: {
      invalid_data:
        'Revisa los datos: el nombre y el correo deben ser válidos y el mensaje tener al menos 10 caracteres.',
      email_invalid: 'Ese correo no parece válido. Revisa que esté bien escrito.',
      email_typo: 'Revisa el correo: ¿quisiste decir @{suggestion}?',
      email_disposable:
        'Usa un correo que revises con frecuencia: los correos temporales no me sirven para responderte.',
      email_domain: 'No puedo escribirle a ese dominio de correo. Revisa que esté bien escrito.',
      too_many_links: 'Quita algunos enlaces del mensaje y vuelve a enviarlo.',
      rate_limited: 'Has enviado varios mensajes seguidos. Inténtalo de nuevo en un rato.',
      form_expired: 'El formulario se renovó. Vuelve a pulsar Enviar.'
    } as Record<string, string>,
    form: {
      success: 'Mensaje enviado exitosamente',
      submit: 'Enviar',
      subjectPlaceholder: 'Selecciona un asunto',
      subjects: [
        { value: 'desarrollo', label: 'Quiero construir algo' },
        { value: 'soporte', label: 'Quiero mejorar algo que ya tengo' },
        { value: 'consulta', label: 'Necesito decidir antes de invertir' },
        { value: 'otro', label: 'Otro' }
      ]
    }
  },
  work: {
    eyebrow: 'Cómo trabajo',
    heading: 'Lo que acordamos antes de empezar',
    cta: 'Ver cómo trabajo'
  }
}
export const PRIMARY_CTA_LABEL = 'Hablemos de tu proyecto'
export const WHATSAPP_CTA_LABEL = 'Hablemos por WhatsApp'
export const WHATSAPP_URL = 'https://wa.link/bxjfgq'
export const MY_SOCIAL_MEDIA: SocialMediaType[] = [
  {
    name: 'LinkedIn',
    link: 'https://www.linkedin.com/in/ingmiguelalvarez/',
    icon: 'mdi:linkedin'
  },
  {
    name: 'GitHub',
    link: 'https://github.com/migueljalvarez',
    icon: 'mdi:github'
  }
]

/* Phases of software development */
export const DEVELOPMENT_PHASES = [
  {
    title: 'Descubrimiento y análisis',
    description: 'Definimos el problema, los usuarios y el alcance del producto.',
    receives: 'Una síntesis del problema, los usuarios y el alcance.'
  },
  {
    title: 'Planificación y arquitectura',
    description: 'Priorizamos el alcance y elegimos tecnología y arquitectura.',
    receives: 'Una propuesta de alcance priorizado y de tecnología.'
  },
  {
    title: 'Diseño de experiencia',
    description: 'Organizamos flujos e interfaz para que se entienda sin explicación.',
    receives: 'Un planteamiento de las pantallas clave, para tu revisión.'
  },
  {
    title: 'Desarrollo e integración',
    description: 'Construimos el producto y conectamos sus componentes y servicios.',
    receives:
      'Una prueba de concepto, un MVP o un producto con cierta estabilidad, según el proyecto.'
  },
  {
    title: 'Pruebas y validación',
    description: 'Comprobamos que funcione como se acordó.',
    receives: 'Los resultados de las pruebas y los ajustes, con tu feedback.'
  },
  {
    title: 'Despliegue y evolución',
    description: 'Publicamos el producto y lo mejoramos a partir de su uso real.',
    receives: 'La versión acordada, publicada, y los ajustes que salgan de tu feedback.'
  }
]

export const META = {
  TITLE: 'Miguel Álvarez',
  /** Título de la portada (el sitio le añade « | Miguel Álvarez»). */
  HOME_TITLE: 'Consultoría y desarrollo de software',
  DESCRIPTION:
    'Te ayudo a decidir qué construir, cómo y en qué orden, y a desarrollarlo a tu medida. Desde Medellín para Colombia y LATAM. La primera conversación es gratis.'
}

/**
 * Respaldo de la sección "Sobre mí": se usa cuando la API no está configurada, no responde, no tiene
 * nada publicado o devuelve algo inválido. Mismo contenido que se veía antes de gestionarlo desde el panel.
 */
export const ABOUT_FALLBACK: AboutContent = {
  eyebrow: HOME_COPY.about.eyebrow,
  heading: HOME_COPY.about.heading,
  intro: HOME_COPY.about.intro,
  role: HOME_COPY.about.role,
  tagline: HOME_COPY.about.tagline,
  name: HOME_COPY.about.name,
  interests: [...HOME_COPY.about.interests],
  quote: HOME_COPY.about.quote,
  howIWork: HOME_COPY.about.howIWork,
  beyondWork: HOME_COPY.about.beyondWork,
  location: HOME_COPY.about.location,
  workMode: HOME_COPY.about.remote,
  stats: HOME_COPY.about.highlights.map(item => ({ ...item })),
  availability: HOME_COPY.hero.availability,
  cta: { label: WHATSAPP_CTA_LABEL, href: WHATSAPP_URL },
  tools: [],
  images: [{ src: '/ma.webp', alt: HOME_COPY.about.imageAlt, width: 1536, height: 1024 }]
}
