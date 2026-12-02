import {
  EMPTY_LEGAL_VERSIONS,
  lastUpdated,
  normalizeLegalVersions,
  type LegalVersion,
  type LegalVersions
} from '~/utils/legalVersions'

/**
 * Versiones de una página legal (Privacidad o Términos): la fecha de la última y el historial de cambios, de
 * `GET /api/legal-versions`. Sin versiones cargadas o con la API caída vale `fallbackDate`, la fecha fija del código.
 * Uso: `const { updatedAt, history } = await useLegalVersions('privacy', PRIVACY_UPDATED_AT)`.
 */
export const useLegalVersions = async (page: keyof LegalVersions, fallbackDate: string) => {
  const { data } = await useFetch<LegalVersions>('/api/legal-versions', {
    key: 'legal-versions',
    default: () => ({ privacy: [], terms: [] }) as LegalVersions
  })
  const versions = computed(() => normalizeLegalVersions(data.value ?? EMPTY_LEGAL_VERSIONS))
  const history = computed<LegalVersion[]>(() => versions.value[page])
  const updatedAt = computed(() => lastUpdated(history.value, fallbackDate))
  return { updatedAt, history }
}
