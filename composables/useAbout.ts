import { ABOUT_FALLBACK } from '~/constants/common'
import type { AboutContent } from '~/types/about'
import { fillYearsToken, yearsSince } from '~/utils/siteSettings'

/**
 * Sección "Sobre mí" de la home. Se carga durante el SSR desde `/api/about` (API con respaldo en el
 * código), así que llega ya en el HTML, sin parpadeo.
 */
export const useAbout = async () => {
  // Los composables de Nuxt se llaman antes del primer `await`: después se pierde el contexto de la app.
  const { settings } = useSiteSettings()
  const { data } = await useFetch<AboutContent>('/api/about', {
    key: 'about',
    default: () => ABOUT_FALLBACK
  })
  // «{años}» en los textos se calcula desde el año de inicio de Ajustes del sitio.
  const about = computed(() =>
    fillYearsToken(data.value ?? ABOUT_FALLBACK, yearsSince(settings.value.careerStartYear))
  )
  return { about }
}
