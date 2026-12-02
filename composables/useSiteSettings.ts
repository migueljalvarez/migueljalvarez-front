import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettings,
  type SiteSettings
} from '~/utils/siteSettings'

/**
 * Parámetros del sitio (plazos, anticipo e interruptores) que se insertan en los textos. Los carga una sola vez
 * el plugin `site-settings` (en el servidor, antes de pintar la página) y viajan en el payload: aquí solo se leen,
 * sin esperar nada. Si la carga falló, valen sus valores por defecto.
 * Uso: `const { settings } = useSiteSettings()`.
 */
export const useSiteSettings = () => {
  const state = useState<SiteSettings>('site-settings', () => ({ ...DEFAULT_SITE_SETTINGS }))
  const settings = computed(() => normalizeSiteSettings(state.value))
  return { settings }
}
