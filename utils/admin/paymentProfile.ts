/**
 * Datos de cobro del titular (banco, cuenta y teléfono) para la cuenta de cobro. PRIVADOS: viven en la API y solo
 * se ven con sesión de administrador; nunca van en el repositorio ni en una página pública. Lógica pura y sin Nuxt.
 */

export type AccountType = 'ahorros' | 'corriente' | 'otra'

export type PaymentProfile = {
  bankName: string | null
  accountType: AccountType | null
  accountNumber: string | null
  accountHolder: string | null
  phone: string | null
  updatedAt: string | null
}

/** Cada campo del formulario es texto; vacío significa «sin dato». */
export type PaymentForm = {
  bankName: string
  accountType: string
  accountNumber: string
  accountHolder: string
  phone: string
}

export const ACCOUNT_TYPE_OPTIONS = [
  { value: '', label: 'Sin definir' },
  { value: 'ahorros', label: 'Ahorros' },
  { value: 'corriente', label: 'Corriente' },
  { value: 'otra', label: 'Otra' }
]

export const PAYMENT_LIMITS = { bankName: 80, accountHolder: 120, accountNumber: 30, phone: 20 }

const ACCOUNT_NUMBER = /^[0-9][0-9 -]{2,28}[0-9]$/
const PHONE = /^\+?[0-9][0-9 ()-]{5,18}[0-9]$/

const FIELDS = ['bankName', 'accountType', 'accountNumber', 'accountHolder', 'phone'] as const

export const paymentFormFrom = (profile: PaymentProfile): PaymentForm => ({
  bankName: profile.bankName ?? '',
  accountType: profile.accountType ?? '',
  accountNumber: profile.accountNumber ?? '',
  accountHolder: profile.accountHolder ?? '',
  phone: profile.phone ?? ''
})

const fieldError = (field: (typeof FIELDS)[number], value: string): string => {
  if (!value) return ''
  if (field === 'bankName' && value.length > PAYMENT_LIMITS.bankName)
    return `Máximo ${PAYMENT_LIMITS.bankName} caracteres.`
  if (field === 'accountHolder' && value.length > PAYMENT_LIMITS.accountHolder)
    return `Máximo ${PAYMENT_LIMITS.accountHolder} caracteres.`
  if (field === 'accountNumber' && !ACCOUNT_NUMBER.test(value))
    return 'Solo dígitos, espacios y guiones (entre 4 y 30 caracteres).'
  if (field === 'phone' && !PHONE.test(value))
    return 'Escribe un teléfono con dígitos, por ejemplo +57 300 000 0000.'
  return ''
}

export type PaymentPayload = {
  /** Solo lo que cambió; `null` borra el dato. */
  payload: Partial<Record<(typeof FIELDS)[number], string | null>>
  errors: Partial<Record<(typeof FIELDS)[number], string>>
}

/** Compara el formulario con lo guardado y arma el cuerpo del PUT con los cambios, o los errores. */
export const buildPaymentPayload = (profile: PaymentProfile, form: PaymentForm): PaymentPayload => {
  const payload: PaymentPayload['payload'] = {}
  const errors: PaymentPayload['errors'] = {}
  for (const field of FIELDS) {
    const value = form[field].trim()
    const error = fieldError(field, value)
    if (error) {
      errors[field] = error
      continue
    }
    if (value !== (profile[field] ?? '')) payload[field] = value === '' ? null : value
  }
  return { payload, errors }
}

/** Texto del número con los últimos 4 dígitos visibles, para mostrarlo sin exponerlo entero («•••• 1234»). */
export const maskAccount = (number: string | null) => {
  const digits = (number ?? '').replace(/\D/g, '')
  return digits.length >= 4 ? `•••• ${digits.slice(-4)}` : ''
}
