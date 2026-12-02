import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettings,
  type SiteSettings
} from '~/utils/siteSettings'

/**
 * Carga los parámetros del sitio una vez por petición, en el servidor y antes de pintar, para que los textos de
 * Privacidad, Términos, Precios y la portada salgan completos en el HTML (sin salto al hidratar). Una falla no
 * rompe nada: valen los valores por defecto.
 */
export default defineNuxtPlugin(async () => {
  const state = useState<SiteSettings>('site-settings', () => ({ ...DEFAULT_SITE_SETTINGS }))
  await callOnce('site-settings', async () => {
    try {
      state.value = normalizeSiteSettings(await $fetch('/api/site-settings'))
    } catch {
      state.value = { ...DEFAULT_SITE_SETTINGS }
    }
  })
})
