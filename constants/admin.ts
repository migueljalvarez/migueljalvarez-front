/**
 * Estructura del panel privado /admin. Los módulos marcados `planned` aún no tienen datos reales:
 * se construyen cuando exista la base de datos (ver plan de trabajo en Notion).
 */
export type AdminNavGroup = 'overview' | 'sales' | 'work' | 'site' | 'more'

export type AdminNavItem = {
  label: string
  to: string
  icon: string
  group: AdminNavGroup
  /** Frase corta de lo que hará el módulo. */
  summary: string
  /** Capacidades previstas (se muestran en la página mientras el módulo no existe). */
  planned: string[]
}

/** Encabezados del menú lateral, en orden. El grupo `overview` no lleva encabezado. */
export const ADMIN_NAV_GROUPS: { id: AdminNavGroup; label?: string; collapsible?: boolean }[] = [
  { id: 'overview' },
  { id: 'sales', label: 'Ventas' },
  { id: 'work', label: 'Trabajo' },
  { id: 'site', label: 'Sitio web' },
  { id: 'more', label: 'Más', collapsible: true }
]

export const ADMIN_NAV: AdminNavItem[] = [
  {
    label: 'Resumen',
    to: '/admin',
    icon: 'mdi:view-dashboard-outline',
    group: 'overview',
    summary: 'Vista general de leads, proyectos y pagos pendientes.',
    planned: []
  },
  {
    label: 'Leads',
    to: '/admin/leads',
    icon: 'mdi:account-search-outline',
    group: 'sales',
    summary: 'Posibles clientes que te escriben por el formulario o que agregas a mano.',
    planned: [
      'Captura automática desde el formulario de contacto',
      'Alta manual con origen (referido, LinkedIn, WhatsApp…)',
      'Pipeline: nuevo, contactado, reunión, propuesta, ganado o perdido',
      'Notas, historial y próxima acción con fecha',
      'Convertir un lead ganado en cliente y proyecto'
    ]
  },
  {
    label: 'Documentos',
    to: '/admin/documents',
    icon: 'mdi:file-sign',
    group: 'sales',
    summary:
      'Contratos, cuentas de cobro y actas con su consecutivo; aquí también están tus datos de cobro.',
    planned: []
  },
  {
    label: 'Proyectos',
    to: '/admin/projects',
    icon: 'mdi:folder-outline',
    group: 'work',
    summary: 'Clientes y proyectos con presupuesto de horas y fecha límite aproximada.',
    planned: [
      'Clientes y proyectos con estado, tarifa en USD y deadline',
      'Horas presupuestadas frente a horas usadas',
      'Marcar proyectos como publicables en el portafolio',
      'Alertas de deadline cercano'
    ]
  },
  {
    label: 'Equipo y pagos',
    to: '/admin/team',
    icon: 'mdi:account-group-outline',
    group: 'work',
    summary: 'Colaboradores, horas pactadas y cuándo debes pagarles.',
    planned: [
      'Colaboradores con rol, responsabilidades y tarifa en USD',
      'Asignación a proyectos con horas pactadas',
      'Registro de horas y saldo por pagar',
      'Pagos con la TRM del día guardada'
    ]
  },
  {
    label: 'Tarifas',
    to: '/admin/rates',
    icon: 'mdi:cash-multiple',
    group: 'work',
    summary: 'El valor de tu hora por tipo de servicio, siempre en USD. Son privadas.',
    planned: []
  },
  {
    label: 'Portafolio',
    to: '/admin/portfolio',
    icon: 'mdi:image-multiple-outline',
    group: 'site',
    summary:
      'Los proyectos del portafolio público: créalos, edítalos y publícalos sin tocar el código.',
    planned: []
  },
  {
    label: 'Sobre mí',
    to: '/admin/about',
    icon: 'mdi:account-circle-outline',
    group: 'site',
    summary: 'La sección de la home donde cuentas quién eres: textos, cifras e imágenes.',
    planned: []
  },
  {
    label: 'Ofertas',
    to: '/admin/offers',
    icon: 'mdi:tag-text-outline',
    group: 'site',
    summary: 'Tus servicios con precio «desde» para Cómo cobro, y el precio de lanzamiento.',
    planned: []
  },
  {
    label: 'Acuerdos de trabajo',
    to: '/admin/policies',
    icon: 'mdi:file-document-edit-outline',
    group: 'site',
    summary: 'Cómo cobras, entregas y te comunicas: los públicos se muestran en Cómo trabajo.',
    planned: []
  },
  {
    label: 'Testimonios',
    to: '/admin/testimonials',
    icon: 'mdi:message-star-outline',
    group: 'site',
    summary: 'Solicita testimonios a clientes reales y apruébalos antes de publicarlos.',
    planned: [
      'Solicitud por correo con enlace único y vencimiento',
      'Página pública para que el cliente deje su testimonio, foto y logo',
      'Aprobar, rechazar o editar (conservando el texto original)',
      'Publicar solo los aprobados en la web'
    ]
  },
  {
    label: 'Ajustes del sitio',
    to: '/admin/settings',
    icon: 'mdi:tune-variant',
    group: 'site',
    summary:
      'Plazos, anticipo e interruptores, redes sociales y versiones de Privacidad y Términos.',
    planned: []
  },
  {
    label: 'Experiencia',
    to: '/admin/experience',
    icon: 'mdi:briefcase-outline',
    group: 'more',
    summary: 'Tu trayectoria como fuente de verdad privada (nunca pública).',
    planned: [
      'Empresas, roles, logros con métricas verificables y evidencias',
      'Base para generar un CV ATS por vacante sin inventar datos'
    ]
  },
  {
    label: 'Comentarios',
    to: '/admin/feedback',
    icon: 'mdi:message-text-outline',
    group: 'more',
    summary:
      'Lo que escriben los usuarios de la app Mi Despensa: ideas, problemas y otros comentarios.',
    planned: []
  },
  {
    label: 'Prueba de cámara',
    to: '/admin/scan',
    icon: 'mdi:barcode-scan',
    group: 'more',
    summary: 'Lee códigos de barras con la cámara y copia la lista.',
    planned: []
  }
]

export const LEAD_STATUSES = [
  { value: 'nuevo', label: 'Nuevo', tone: 'blue' },
  { value: 'contactado', label: 'Contactado', tone: 'amber' },
  { value: 'reunion', label: 'Reunión', tone: 'violet' },
  { value: 'propuesta', label: 'Propuesta', tone: 'orange' },
  { value: 'ganado', label: 'Ganado', tone: 'green' },
  { value: 'perdido', label: 'Perdido', tone: 'gray' }
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]['value']
