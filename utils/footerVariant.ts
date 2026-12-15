export type FooterVariant = 'full' | 'compact' | 'legal'

/** Pie según `definePageMeta({ contact })`: sin valor o desconocido cae al formulario completo. */
export const footerVariant = (contact?: unknown): FooterVariant =>
  contact === 'compact' || contact === 'legal' ? contact : 'full'
