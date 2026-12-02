/**
 * Lo que espera una acción tuya en el panel: leads nuevos sin responder, testimonios por aprobar y documentos en
 * borrador. Lo usan el menú lateral (contadores) y el Resumen («Requiere tu atención»). Se pide una vez y se
 * vuelve a pedir como mucho cada minuto; una falla deja los contadores ocultos, nunca rompe la pantalla.
 */
export type AdminAttention = {
  newLeads: number
  pendingTestimonials: number
  draftDocuments: number
  /** Ofertas publicadas; `null` si no se pudo saber (no se avisa por una falla). */
  publishedOffers: number | null
}

const MIN_INTERVAL_MS = 60_000

export const useAdminAttention = () => {
  const api = useAdminApi()
  const attention = useState<AdminAttention | null>('admin-attention', () => null)
  const loadedAt = useState<number>('admin-attention-at', () => 0)

  const total = async (path: string, query: Record<string, string | number>) =>
    (await api.get<{ total: number }>(path, { limit: 1, offset: 0, ...query })).total

  const refresh = async (force = false) => {
    if (!force && Date.now() - loadedAt.value < MIN_INTERVAL_MS) return
    loadedAt.value = Date.now()
    try {
      const [newLeads, pendingTestimonials, draftDocuments, publishedOffers] = await Promise.all([
        total('leads', { status: 'nuevo' }),
        total('testimonials', { status: 'respondida' }),
        total('legal-documents', { status: 'draft' }),
        api
          .get<{ isPublished: boolean }[]>('service-offers')
          .then(offers => offers.filter(offer => offer.isPublished).length)
          .catch(() => null)
      ])
      attention.value = { newLeads, pendingTestimonials, draftDocuments, publishedOffers }
    } catch {
      // Sin contadores: el menú y el Resumen funcionan igual.
    }
  }

  return { attention, refresh }
}

/** Contador que lleva cada entrada del menú, por su ruta. */
export const attentionBadge = (to: string, attention: AdminAttention | null): number => {
  if (!attention) return 0
  if (to === '/admin/leads') return attention.newLeads
  if (to === '/admin/testimonials') return attention.pendingTestimonials
  if (to === '/admin/documents') return attention.draftDocuments
  return 0
}
