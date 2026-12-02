/**
 * ¿El dominio del correo puede recibir correo? Consulta el DNS (MX; si no hay, el A/AAAA implícito del RFC 5321).
 * Puro: recibe el resolutor para poder probarlo sin red.
 *
 * Falla en abierto: si el DNS no responde a tiempo o da un error que no es «no existe», se deja pasar. Es
 * preferible un correo dudoso a bloquear a una persona real por un fallo de red.
 */
export type MailDomainResult = 'ok' | 'no-mail' | 'unknown'

/* eslint-disable no-unused-vars */
export type DnsResolver = {
  resolveMx: (host: string) => Promise<{ exchange: string }[]>
  resolve4: (host: string) => Promise<string[]>
  resolve6: (host: string) => Promise<string[]>
}
/* eslint-enable no-unused-vars */

type Options = { timeoutMs?: number; now?: () => number }

const cache = new Map<string, { result: MailDomainResult; expires: number }>()
const CACHE_MS = 60 * 60 * 1000
const CACHE_MAX = 500

const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })),
      ms
    )
    promise.then(
      value => {
        clearTimeout(timer)
        resolve(value)
      },
      error => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })

const codeOf = (error: unknown) => (error as { code?: string } | null)?.code

export const checkMailDomain = async (
  domain: string,
  dns: DnsResolver,
  options: Options = {}
): Promise<MailDomainResult> => {
  const timeoutMs = options.timeoutMs ?? 2500
  const now = options.now ?? Date.now
  const cached = cache.get(domain)
  if (cached && cached.expires > now()) return cached.result

  const remember = (result: MailDomainResult) => {
    if (result !== 'unknown') {
      if (cache.size >= CACHE_MAX) cache.clear()
      cache.set(domain, { result, expires: now() + CACHE_MS })
    }
    return result
  }

  try {
    const records = await withTimeout(dns.resolveMx(domain), timeoutMs)
    // MX nulo (RFC 7505): el dominio declara que no recibe correo.
    const usable = records.filter(record => record.exchange && record.exchange !== '.')
    return remember(usable.length ? 'ok' : 'no-mail')
  } catch (error) {
    const code = codeOf(error)
    if (code === 'ENOTFOUND') return remember('no-mail')
    if (code !== 'ENODATA') return 'unknown'
  }

  // Sin MX: sirve el A o AAAA del dominio como destino implícito.
  try {
    // Solo «sin registros» (ENODATA/ENOTFOUND) cuenta como vacío; un tiempo agotado o SERVFAIL es «unknown».
    const empty = (error: unknown): string[] => {
      const code = codeOf(error)
      if (code === 'ENODATA' || code === 'ENOTFOUND') return []
      throw error
    }
    const [v4, v6] = await withTimeout(
      Promise.all([dns.resolve4(domain).catch(empty), dns.resolve6(domain).catch(empty)]),
      timeoutMs
    )
    return remember(v4.length || v6.length ? 'ok' : 'no-mail')
  } catch {
    return 'unknown'
  }
}

/** Solo para pruebas. */
export const clearMailDomainCache = () => cache.clear()
