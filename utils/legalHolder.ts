/**
 * Titular del sitio (identificación legal). Los datos NUNCA van en el código: llegan por configuración
 * (runtimeConfig.public.legal, variables NUXT_PUBLIC_LEGAL_*). Funciones puras, sin Nuxt, para poder probarlas.
 */

export type LegalIdType = 'CC' | 'CE' | 'NIT'

/** Tipos de documento aceptados y cómo se escriben. */
const ID_LABELS: Record<LegalIdType, string> = { CC: 'C.C.', CE: 'C.E.', NIT: 'NIT' }

export type LegalHolder = {
  name: string
  idType: LegalIdType | ''
  idNumber: string
  email: string
  city: string
  /** Dirección de notificación judicial (art. 50 de la Ley 1480). Opcional. */
  address: string
  phone: string
}

export const EMPTY_LEGAL_HOLDER: LegalHolder = {
  name: '',
  idType: '',
  idNumber: '',
  email: '',
  city: '',
  address: '',
  phone: ''
}

const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Normaliza lo que llega de la configuración: recorta espacios y descarta tipos de documento no válidos. */
export const normalizeLegalHolder = (raw?: Partial<Record<keyof LegalHolder, unknown>> | null) => {
  const idType = clean(raw?.idType).toUpperCase().replace(/\./g, '')
  return {
    name: clean(raw?.name),
    idType: Object.hasOwn(ID_LABELS, idType) ? idType : '',
    idNumber: clean(raw?.idNumber),
    email: clean(raw?.email),
    city: clean(raw?.city),
    address: clean(raw?.address),
    phone: clean(raw?.phone)
  } as LegalHolder
}

/**
 * Lo que puede salir en una página abierta o en `GET /api/legal`. Solo el NIT (identificador tributario del
 * proveedor) se publica; la cédula de ciudadanía y la de extranjería son documentos de identidad personal y su
 * número nunca sale (minimización de datos, Ley 1581). Con otro tipo se omiten tipo y número y el resto sigue.
 */
export const toPublicLegalHolder = (holder: LegalHolder): LegalHolder =>
  holder.idType === 'NIT' ? holder : { ...holder, idType: '', idNumber: '' }

/** Hay nombre, documento (tipo y número), correo y ciudad. */
export const isLegalHolderComplete = (holder: LegalHolder) =>
  Boolean(holder.name && holder.idType && holder.idNumber && holder.email && holder.city)

/** "C.C. 123", "C.E. 123" o "NIT 123"; vacío si falta el tipo o el número. */
export const legalIdText = (holder: LegalHolder) => {
  if (!holder.idType || !holder.idNumber) return ''
  return `${ID_LABELS[holder.idType]} ${holder.idNumber}`
}

/**
 * Frase de identificación. Solo con nombre; el documento se añade únicamente si está completo.
 * Sin nombre devuelve cadena vacía: nunca se muestra un marcador ni "undefined".
 */
export const legalHolderSentence = (holder: LegalHolder) => {
  if (!holder.name) return ''
  const id = legalIdText(holder)
  return id
    ? `Este sitio web es operado por ${holder.name}, identificado con ${id}.`
    : `Este sitio web es operado por ${holder.name}.`
}

/**
 * Cómo escribirle al titular. Con correo, lo cita; sin correo (variable sin cargar) remite al formulario del
 * sitio: nunca se muestra un correo de ejemplo.
 */
export const contactChannel = (holder: LegalHolder) => ({
  /** «escribir a correo» o «usar el formulario de contacto de este sitio». */
  toWrite: holder.email
    ? `escribir a ${holder.email}`
    : 'usar el formulario de contacto de este sitio',
  /** «escribiendo a correo» o «usando el formulario de contacto de este sitio». */
  writing: holder.email
    ? `escribiendo a ${holder.email}`
    : 'usando el formulario de contacto de este sitio',
  /** «a correo» o «por el formulario de contacto de este sitio», para «envía tu consulta …». */
  sendTo: holder.email ? `a ${holder.email}` : 'por el formulario de contacto de este sitio'
})

/**
 * Dirección de notificación judicial y teléfono, para identificar al proveedor (Ley 1480, art. 50, literal a).
 * Cada dato se incluye solo si está cargado; sin ninguno devuelve cadena vacía.
 */
export const legalContactSentence = (holder: LegalHolder) => {
  const parts = [
    holder.address && `Dirección de notificación judicial: ${holder.address}.`,
    holder.phone && `Teléfono: ${holder.phone}.`
  ].filter(Boolean)
  return parts.join(' ')
}

/** Dirección, teléfono y correo del titular, cada uno solo si está cargado; sin ninguno, cadena vacía. */
export const legalIdentityContact = (holder: LegalHolder) =>
  [legalContactSentence(holder), holder.email && `Correo: ${holder.email}.`]
    .filter(Boolean)
    .join(' ')

/** Ciudad con el país al final, sin duplicarlo si la variable ya lo incluye ("Medellín, Colombia"). */
export const cityWithCountry = (city: string) => {
  const value = city.trim()
  return /colombia/i.test(value) ? value : `${value}, Colombia`
}
