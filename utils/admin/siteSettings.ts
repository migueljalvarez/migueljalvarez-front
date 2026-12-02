/**
 * Parámetros del sitio del panel (/admin/settings): plazos, anticipo e interruptores que el sitio inserta en sus
 * textos. Lógica pura y sin Nuxt, para probarla. La API es la que manda: valida de nuevo, pero aquí se avisa antes.
 */

export type SiteSettingRecord = {
  key: string
  label: string
  hint: string
  type: 'integer' | 'boolean'
  min?: number
  max?: number
  default: number | boolean
  value: number | boolean
  isDefault: boolean
  updatedAt: string | null
}

/** Valor de cada campo en el formulario: texto para los enteros (lo que se escribe) y booleano para los interruptores. */
export type SiteSettingsForm = Record<string, string | boolean>

/** Cómo se agrupan en pantalla. Un parámetro nuevo de la API que no esté aquí sale en «Otros». */
export const SETTING_GROUPS: { title: string; description: string; keys: string[] }[] = [
  {
    title: 'Contacto',
    description: 'Lo que prometes al responder un mensaje.',
    keys: ['responseHours', 'freeFirstConsultation']
  },
  {
    title: 'Cobro',
    description: 'Condiciones de pago que se muestran en Cómo cobro.',
    keys: ['depositPercent']
  },
  {
    title: 'Plazos de la política de datos',
    description:
      'Plazos legales para responder consultas y reclamos de los titulares (Ley 1581). Cámbialos solo si la norma cambia.',
    keys: ['queryDays', 'queryExtensionDays', 'claimDays', 'claimExtensionDays']
  },
  {
    title: 'Trayectoria',
    description: 'De aquí salen los «años haciendo software» que muestra el sitio.',
    keys: ['careerStartYear']
  },
  {
    title: 'Estado del negocio',
    description: 'Interruptores que cambian avisos y textos del sitio.',
    keys: ['availableForProjects', 'sellsOnline']
  }
]

export type SettingsGroup = {
  title: string
  description: string
  items: SiteSettingRecord[]
}

/** Agrupa los parámetros que llegan de la API; lo que no tenga grupo va a «Otros». */
export const groupSettings = (records: SiteSettingRecord[]): SettingsGroup[] => {
  const byKey = new Map(records.map(record => [record.key, record]))
  const used = new Set<string>()
  const groups: SettingsGroup[] = SETTING_GROUPS.map(group => {
    const items = group.keys.flatMap(key => {
      const record = byKey.get(key)
      if (!record) return []
      used.add(key)
      return [record]
    })
    return { title: group.title, description: group.description, items }
  }).filter(group => group.items.length)
  const others = records.filter(record => !used.has(record.key))
  if (others.length) groups.push({ title: 'Otros', description: '', items: others })
  return groups
}

/** Estado inicial del formulario: lo que vale hoy cada parámetro. */
export const settingsFormFrom = (records: SiteSettingRecord[]): SiteSettingsForm =>
  Object.fromEntries(
    records.map(record => [
      record.key,
      record.type === 'boolean' ? Boolean(record.value) : String(record.value)
    ])
  )

type Parsed = { ok: true; value: number } | { ok: false; message: string }

/** Un entero escrito a mano: sin decimales, sin texto y dentro del rango. */
export const parseSettingInteger = (text: string, min: number, max: number): Parsed => {
  const clean = text.trim()
  if (!clean) return { ok: false, message: 'Escribe un número.' }
  if (!/^\d+$/.test(clean)) return { ok: false, message: 'Escribe un número entero, sin signos.' }
  const value = Number(clean)
  if (value < min || value > max) return { ok: false, message: `Debe estar entre ${min} y ${max}.` }
  return { ok: true, value }
}

export type SettingsPayload = {
  /** Solo lo que cambió. `null` devuelve el parámetro a su valor por defecto. */
  payload: Record<string, number | boolean | null>
  errors: Record<string, string>
}

/** Compara el formulario con lo guardado y arma el cuerpo del PATCH con los cambios, o los errores. */
export const buildSettingsPayload = (
  records: SiteSettingRecord[],
  form: SiteSettingsForm
): SettingsPayload => {
  const payload: SettingsPayload['payload'] = {}
  const errors: SettingsPayload['errors'] = {}
  for (const record of records) {
    const raw = form[record.key]
    let next: number | boolean
    if (record.type === 'boolean') {
      next = Boolean(raw)
    } else {
      const parsed = parseSettingInteger(String(raw ?? ''), record.min ?? 0, record.max ?? 0)
      if (!parsed.ok) {
        errors[record.key] = parsed.message
        continue
      }
      next = parsed.value
    }
    if (next === record.value) continue
    // Volver al valor por defecto borra el parámetro guardado en vez de repetirlo.
    payload[record.key] = next === record.default ? null : next
  }
  return { payload, errors }
}

/** Texto del valor por defecto, para el campo («24», «Sí», «No»). */
export const defaultText = (record: SiteSettingRecord) =>
  record.type === 'boolean' ? (record.default ? 'Sí' : 'No') : String(record.default)
