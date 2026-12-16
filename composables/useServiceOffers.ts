import type { ServiceOfferView } from '~/types/pricing'

/** Ofertas del panel; `/como-cobro` toma de ellas el precio de cada nivel y, si faltan, el respaldo de `data/pricing.ts`. */
export const useServiceOffers = async () => {
  const { data } = await useFetch<ServiceOfferView[]>('/api/service-offers', {
    key: 'service-offers',
    default: () => []
  })
  return { offers: computed(() => data.value ?? []) }
}
