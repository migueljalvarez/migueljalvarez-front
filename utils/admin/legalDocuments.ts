import { z } from 'zod'

/**
 * Lógica pura (sin Nuxt) del módulo «Documentos» del panel. Las reglas coinciden con el DTO y los CHECK de la API
 * (`legal-documents.dto.ts`, migración 0019).
 */

export const DOCUMENT_TITLE_MAX = 200
export const VOID_REASON_MAX = 500
/** Valor de las listas para «sin cliente / sin proyecto»: `AdminInput` reserva `''` para «Selecciona…». */
export const NO_LINK = 'none'

export const DOCUMENT_TYPES = [
  { value: 'assessment', label: 'Diagnóstico y propuesta' },
  { value: 'client_contract', label: 'Contrato con cliente' },
  { value: 'collection_account', label: 'Cuenta de cobro' },
  { value: 'invoice', label: 'Invoice (exterior)' },
  { value: 'subcontract', label: 'Subcontratación' },
  { value: 'delivery_act', label: 'Acta de entrega' }
] as const
export type DocumentType = (typeof DOCUMENT_TYPES)[number]['value']

export const DOCUMENT_STATUS_META = {
  draft: { label: 'Borrador', tone: 'neutral', icon: 'mdi:pencil-outline' },
  issued: { label: 'Emitido', tone: 'success', icon: 'mdi:check-circle-outline' },
  voided: { label: 'Anulado', tone: 'warning', icon: 'mdi:cancel' }
} as const
export type DocumentStatus = keyof typeof DOCUMENT_STATUS_META

export type DocumentFilter = 'all' | DocumentStatus
export const DOCUMENT_FILTERS: { value: DocumentFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'draft', label: 'Borradores' },
  { value: 'issued', label: 'Emitidos' },
  { value: 'voided', label: 'Anulados' }
]

export type LegalDocumentRecord = {
  id: string
  docType: DocumentType
  status: DocumentStatus
  title: string
  clientId: string | null
  projectId: string | null
  /** Documento emitido del que nace este (p. ej. la propuesta de un contrato). */
  parentId: string | null
  /** La lista de la API también lo trae; el panel lo lee solo donde lo necesita. */
  payload?: unknown
  consecutive: string | null
  contentSha256: string | null
  issuedAt: string | null
  voidedAt: string | null
  voidReason: string
  createdAt: string
  updatedAt: string
}

/** Opciones de «documento de origen»: solo los emitidos, sin el propio documento. */
export const parentOptions = (documents: LegalDocumentRecord[], selfId?: string) =>
  documents
    .filter(item => item.status === 'issued' && item.id !== selfId)
    .map(item => ({ value: item.id, label: `${item.consecutive} · ${item.title}` }))

export const documentTypeLabel = (type: DocumentType) =>
  DOCUMENT_TYPES.find(item => item.value === type)?.label ?? type

export const filterDocuments = (documents: LegalDocumentRecord[], filter: DocumentFilter) =>
  filter === 'all' ? documents : documents.filter(document => document.status === filter)

/** Fecha corta en hora de Colombia: igual en servidor y navegador. */
export const formatDocumentDate = (iso: string) =>
  new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Bogota'
  }).format(new Date(iso))

const link = z.string().transform(value => (value === NO_LINK || value === '' ? null : value))

export const documentFormSchema = z.object({
  docType: z.enum(
    DOCUMENT_TYPES.map(type => type.value) as [DocumentType, ...DocumentType[]],
    'Elige el tipo de documento.'
  ),
  title: z
    .string()
    .trim()
    .min(1, 'Escribe un nombre para reconocer el documento.')
    .max(DOCUMENT_TITLE_MAX, `Máximo ${DOCUMENT_TITLE_MAX} caracteres.`),
  clientId: link,
  projectId: link,
  parentId: link
})

export const documentFormDefaults = (document: LegalDocumentRecord | null) => ({
  docType: (document?.docType ?? '') as string,
  title: document?.title ?? '',
  clientId: document?.clientId ?? NO_LINK,
  projectId: document?.projectId ?? NO_LINK,
  parentId: document?.parentId ?? NO_LINK
})

export const voidReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Escribe por qué lo anulas.')
    .max(VOID_REASON_MAX, `Máximo ${VOID_REASON_MAX} caracteres.`)
})
