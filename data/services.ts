import { GUIDE_REWRITE_OR_IMPROVE } from './guides'

export type ServiceOffering = {
  id: string
  situation: string
  title: string
  tags: string[]
  audience: string
  approach: string
  deliverables: string
  phases: number[]
  /** Guía relacionada (enlace interno que se muestra en el detalle del servicio). */
  guide?: { label: string; to: string }
}

// Copy provisional hasta disponer del HTML de referencia.
export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: 'construir-una-idea',
    situation: 'Tengo una idea o necesito construir algo',
    title: 'De la idea a algo que ya puedas usar.',
    tags: ['Primera versión (MVP)', 'Página web', 'Plataforma (SaaS)', 'Software a la medida'],
    audience:
      'Para emprendedores y equipos que necesitan validar una idea o construir una herramienta digital desde cero.',
    approach: 'Acoto un alcance viable a partir del problema y lo construyo.',
    deliverables: 'Un producto que funciona y código documentado.',
    phases: [1, 2, 3, 4, 5, 6]
  },
  {
    id: 'mejorar-un-producto',
    situation: 'Ya tengo algo y necesito que funcione mejor',
    title: 'Un sistema más ordenado, sin parar tu operación.',
    tags: ['Diagnóstico técnico', 'Ordenar lo que ya existe'],
    audience: 'Para empresas y equipos con un sistema en marcha que se volvió difícil de cambiar.',
    approach: 'Reviso el sistema, señalo los riesgos y arreglo primero lo que más duele.',
    deliverables: 'Hallazgos priorizados y mejoras con pruebas.',
    phases: [1, 2, 4, 5],
    guide: {
      label: '¿Rehacer o mejorar tu software? Cómo decido antes de invertir',
      to: GUIDE_REWRITE_OR_IMPROVE.path
    }
  },
  {
    id: 'decidir-antes-de-invertir',
    situation: 'Necesito decidir bien antes de invertir',
    title: 'Un camino definido antes de comprometer tiempo y presupuesto.',
    tags: ['Consultoría técnica'],
    audience:
      'Para personas y organizaciones que necesitan evaluar una idea, una arquitectura o una decisión técnica importante.',
    approach: 'Comparo opciones y te digo cuál conviene y qué riesgo tiene.',
    deliverables: 'Opciones comparadas y una recomendación con el siguiente paso.',
    phases: [1, 2],
    guide: {
      label: '¿Rehacer o mejorar tu software? Cómo decido antes de invertir',
      to: GUIDE_REWRITE_OR_IMPROVE.path
    }
  }
]
