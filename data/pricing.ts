import type { ServiceOfferView } from '~/types/pricing'

/**
 * Copy y catálogo de `/como-cobro` (textos aprobados, sin IA ni horas por cancelación). Los precios en COP son el
 * respaldo: si la API trae una oferta con el mismo slug de un nivel, manda su precio y su dólar de referencia.
 */
export const PRICING_COPY = {
  heading: 'Precios claros, pensados para tu tamaño',
  description:
    'Para emprendedores y pequeñas empresas que necesitan saber cuánto cuesta cada paso, sin sorpresas.',
  note: 'Pesos colombianos primero; el dólar es solo referencia.',
  offersHeading: 'Servicios para empezar',
  unpriced: 'Se cotiza según el alcance',
  hours:
    'Cada servicio incluye un tope de horas. Si hacen falta más, te aviso antes de pasarme y solo sigo con tu aprobación escrita (COP 80.700 por hora).',
  ctaHeading: '¿No sabes cuál te conviene?',
  ctaText: 'Dime tu caso y te digo cuál encaja, o si no necesitas ninguno todavía.'
}

/** Ruta de los Términos y texto del enlace que cierra cada sección. */
export const TERMS_LINK = { label: 'Ver Términos', to: '/terminos-y-condiciones' }

export const PRICING_GUIDE = {
  title: '¿Cuál necesito?',
  items: [
    { question: '¿Es la primera vez que hablamos?', answer: 'Primera consulta.' },
    { question: '¿Tienes una idea y aún no existe nada?', answer: 'Definir tu proyecto.' },
    {
      question: '¿Ya tienes un sistema y dudas si mejorarlo o rehacerlo?',
      answer: 'Diagnóstico técnico.'
    },
    { question: '¿Tienes una duda puntual y quieres una opinión?', answer: 'Consulta de pago.' }
  ]
}

export const PRICING_PAY = {
  title: 'Cómo se paga',
  lines: [
    'Consulta de pago: 100 % antes de la sesión.',
    'Paquetes: 50 % al empezar y 50 % al entregar.',
    'Todo en pesos colombianos, sin conversión posterior. El dólar es solo referencia.',
    'El valor en pesos que te confirmo por escrito vale 30 días.'
  ]
}

export const PRICING_CREDIT = {
  title: 'Lo que pagas antes de construir se descuenta',
  intro: 'Lo que pagas antes de construir se descuenta de tu proyecto, dentro de estos plazos:',
  items: [
    'Consulta de 1 hora: 15 días calendario desde que recibes el resultado.',
    'Consulta de 30 minutos: 15 días calendario desde la sesión.',
    'Diagnóstico técnico y Definir tu proyecto: 30 días calendario desde la entrega, por su valor de lista.'
  ],
  note: 'El abono no es reembolsable ni transferible.',
  example:
    'Ejemplo: Ana hace una consulta de 1 hora (COP 81.000). A los 10 días contrata Definir tu proyecto Completo (COP 2.180.000) y paga COP 2.099.000. Luego un proyecto de COP 15.000.000 y paga COP 12.820.000. Total: COP 15.000.000.'
}

export const PRICING_ADJUST = {
  title: 'Ventana de ajustes',
  body: 'Después de entregar tu proyecto de desarrollo tienes 10 días hábiles, desde que te aviso por escrito, para probar. Lo que no funcione como pactamos lo ajusto sin costo. Si surge algo nuevo, lo cotizo antes y solo empiezo con tu aprobación escrita.',
  ajusteTitle: 'Ajuste (sin costo)',
  ajuste: [
    'Algo que no funciona como se pactó',
    'Un texto o botón mal puesto',
    'Un detalle visual dentro de lo aprobado'
  ],
  cambioTitle: 'Cambio (se cotiza)',
  cambio: ['Una pantalla o función nueva', 'Una integración nueva', 'Rehacer algo aprobado'],
  scope:
    'La ventana es solo para proyectos de desarrollo. En los paquetes rige lo que dice cada servicio: el Diagnóstico técnico lleva una ronda de aclaraciones y Definir tu proyecto, sus rondas de ajuste. Las consultas no incluyen ventana.'
}

export const PRICING_REINFORCED = {
  title: 'Confidencialidad reforzada',
  body: 'Si tu proyecto es de alta sensibilidad, puedes pedir la modalidad reforzada, desde +30 % sobre el servicio, confirmada en la propuesta. Firmamos un acuerdo de confidencialidad antes de que yo vea nada, trabajo sin herramientas de IA externas y en un entorno controlado, sin copias fuera de él. Al terminar borro tu material de mi entorno y te lo confirmo por escrito; lo que la ley me obliga a conservar (como mis registros de facturación) se limita a eso.'
}

export const PRICING_PROMISE = {
  title: 'Lo que no prometo',
  body: 'No puedo garantizarte resultados de negocio. Sí te prometo un análisis hecho con diligencia profesional. El precio y el plazo definitivos quedan en la propuesta que aceptas. Para lo que pase después de entregar, vale lo que dice cada servicio; lo demás lo acordamos aparte. Esto no limita los derechos que la ley te reconoce.'
}

export const PRICING_CONFIDENTIALITY = {
  title: 'Confidencialidad y uso de IA',
  body: 'Trato con reserva lo que me cuentas y no lo comparto con nadie sin tu permiso, salvo que la ley o una autoridad me lo exija. Si quieres, lo firmamos en un acuerdo. Uso una herramienta de IA como apoyo y reviso todo lo que produce. Tiene el entrenamiento con tus datos apagado, y no envío código ni información de clientes como retroalimentación. Si necesitas cero IA externa, existe la modalidad reforzada.'
}

/**
 * Con precios en pesos el dólar es solo una referencia. Texto vigente, pendiente de validación por un abogado
 * colombiano; va junto a los precios cuando la API trae el equivalente.
 */
export const PRICING_COP_NOTICE =
  'Precios en pesos colombianos (COP). El equivalente en dólares (USD) es solo de referencia, calculado con la TRM de la fecha indicada en cada precio según la Superintendencia Financiera; el cobro se hace en pesos al precio en COP de la propuesta aceptada. El valor definitivo consta en la propuesta.'

/** Catálogo de respaldo: 4 servicios y el proyecto de desarrollo, con los niveles como ofertas del panel. */
export const PRICING_CATALOG: ServiceOfferView[] = [
  {
    id: 'first-consultation',
    slug: 'first-consultation',
    title: 'Primera consulta',
    summary:
      'Hasta 30 minutos de conversación, sin análisis ni documentos. Una por persona o empresa.',
    includes: [],
    tiers: [{ priceText: 'Gratis' }]
  },
  {
    id: 'paid-consultation',
    slug: 'paid-consultation',
    title: 'Consulta de pago',
    summary: '',
    includes: [],
    note: 'Precio fijo, se paga 100 % antes. Una pregunta posterior es una nueva consulta. Si el resultado crece, te propongo el Diagnóstico técnico.',
    tiers: [
      {
        slug: 'consultation-30',
        label: '30 minutos',
        detail: 'Solo conversación, sin entrega.',
        priceFromCop: 40000
      },
      {
        slug: 'consultation-60',
        label: '1 hora',
        detail:
          'Conversación y resultado escrito de hasta 2 páginas, en 3 días hábiles (plazo fijado por escrito antes de pagar).',
        priceFromCop: 81000
      }
    ]
  },
  {
    id: 'technical-diagnosis',
    slug: 'technical-diagnosis',
    title: 'Diagnóstico técnico',
    summary:
      'Reviso un sistema que ya existe (código, arquitectura y riesgos) y te entrego un informe con hallazgos priorizados y una recomendación: mejorar, rehacer por partes o rehacer, con costo y riesgo de cada camino (rango orientativo, no cotización).',
    includes: [
      'Arquitectura, calidad y seguridad básica',
      'Informe priorizado',
      'Opciones con costo y riesgo',
      '1 reunión de entrega y 1 ronda de aclaraciones'
    ],
    excludes:
      'No incluye corregir el código, pruebas de carga o penetración, auditoría legal ni implementación.',
    duration: 'Hasta 10 días hábiles desde que me das acceso.',
    tiers: [
      {
        slug: 'diagnosis-essential',
        label: 'Esencial',
        detail: 'Hasta 14 h · sistema pequeño.',
        from: true,
        priceFromCop: 1130000
      },
      {
        slug: 'diagnosis-complete',
        label: 'Completo',
        detail: 'Hasta 26 h · sistema grande o con más piezas.',
        from: true,
        priceFromCop: 2100000
      }
    ]
  },
  {
    id: 'define-project',
    slug: 'define-project',
    title: 'Definir tu proyecto',
    summary:
      'Para quien tiene una idea nueva. Dejamos claro el problema, el alcance mínimo, las prioridades y la ruta técnica.',
    includes: [],
    excludes: 'Sin prototipos, diseño de pantallas, construcción ni precio o fecha cerrados.',
    tiers: [
      {
        slug: 'define-essential',
        label: 'Esencial',
        detail:
          '≈10 h · 1 a 2 semanas · idea sencilla. 1 sesión de definición, 1 de devolución y 1 ronda de ajustes.',
        from: true,
        priceFromCop: 810000
      },
      {
        slug: 'define-complete',
        label: 'Completo',
        detail:
          '≈27 h · 2 a 3 semanas · varios usuarios, más funciones o integraciones. Añade arquitectura, plan por fases y estimación como rango (vigencia 30 días). Hasta 3 sesiones y 2 rondas de ajustes.',
        from: true,
        priceFromCop: 2180000
      }
    ]
  },
  {
    id: 'development-project',
    slug: 'development-project',
    title: 'Proyecto de desarrollo',
    summary:
      'Se cotiza después de Definir tu proyecto (o directo si ya está definido), con alcance, plazos y entregables por escrito.',
    includes: []
  }
]
