import { EMPTY_LEGAL_HOLDER, normalizeLegalHolder } from '~/utils/legalHolder'

/**
 * Correo público de contacto (el mismo de Privacidad y Términos, de `GET /api/legal`). Vacío si la variable no está
 * cargada: en ese caso no se muestra nada. Es perezoso para no bloquear la página que lo usa.
 */
export const useContactEmail = () => {
  const { data } = useLazyFetch('/api/legal', {
    key: 'legal-holder',
    default: () => ({ ...EMPTY_LEGAL_HOLDER })
  })
  return computed(() => normalizeLegalHolder(data.value).email)
}
