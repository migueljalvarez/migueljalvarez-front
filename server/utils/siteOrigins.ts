import type { H3Event } from 'h3'

// Orígenes propios aceptados: el de la petición y la URL pública configurada.
export const siteOrigins = (event: H3Event): string[] => [
  getRequestURL(event, { xForwardedHost: true, xForwardedProto: true }).origin,
  String(useRuntimeConfig(event).public.baseUrl || '')
]
