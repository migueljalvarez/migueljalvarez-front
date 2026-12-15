/**
 * ¿La petición viene de nuestro propio sitio? Los navegadores envían `Origin` en los POST: si trae un origen que
 * no es el nuestro, otra página está usando nuestro formulario. Sin `Origin` (herramientas, servidor a servidor)
 * se mira `Referer`; sin ninguno de los dos se deja pasar y mandan las demás defensas (token y límites).
 */
export const isAllowedOrigin = (
  origin: string | undefined,
  referer: string | undefined,
  allowed: string[]
): boolean => {
  const normalized = new Set(allowed.filter(Boolean).map(value => value.replace(/\/+$/, '')))
  if (origin) return normalized.has(origin.replace(/\/+$/, ''))
  if (referer) {
    try {
      return normalized.has(new URL(referer).origin)
    } catch {
      return false
    }
  }
  return true
}

// Para el conteo de clics se exige además que venga al menos uno de los dos encabezados.
export const isTrackOriginAllowed = (
  origin: string | undefined,
  referer: string | undefined,
  allowed: string[]
): boolean => Boolean(origin || referer) && isAllowedOrigin(origin, referer, allowed)
