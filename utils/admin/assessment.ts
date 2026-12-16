import { z } from 'zod'

/**
 * Lógica pura (sin Nuxt) del asistente de diagnóstico y propuesta. El resultado se guarda como `payload` de un
 * documento `assessment`. `internalEstimation` y `internalHoursByRole` son de uso interno: ningún documento que
 * vea el cliente debe mostrarlos.
 */

export const PROJECT_TYPES = [
  { value: 'MVP', label: 'MVP' },
  { value: 'CUSTOM_SOFTWARE', label: 'Desarrollo a medida' },
  { value: 'REFACTOR_AUDIT', label: 'Refactorización o auditoría' },
  { value: 'CONSULTING', label: 'Consultoría' }
] as const
export type ProjectType = (typeof PROJECT_TYPES)[number]['value']

export const COUNTRIES = [
  { value: 'CO', label: 'Colombia (pesos)' },
  { value: 'INT', label: 'Exterior (dólares)' }
] as const
export type Country = (typeof COUNTRIES)[number]['value']

export const COMPLEXITIES = [
  { value: 'LOW', label: 'Baja' },
  { value: 'MEDIUM', label: 'Media' },
  { value: 'HIGH', label: 'Alta' }
] as const
export type Complexity = (typeof COMPLEXITIES)[number]['value']

export const currencyFor = (country: Country) => (country === 'CO' ? 'COP' : 'USD')

export const STANDARD_EXCLUSIONS = [
  'Costos de infraestructura en la nube y dominios, a cargo del cliente.',
  'Licencias de terceros y servicios o APIs de pago.',
  'Carga de datos históricos y redacción de contenidos.'
]

export const MILESTONE_PRESETS = [
  {
    value: '50-50',
    label: '50 % / 50 %',
    milestones: [
      { label: 'Anticipo a la firma', percentage: 50 },
      { label: 'Contra entrega final', percentage: 50 }
    ]
  },
  {
    value: '40-30-30',
    label: '40 % / 30 % / 30 %',
    milestones: [
      { label: 'Anticipo a la firma', percentage: 40 },
      { label: 'Entrega intermedia', percentage: 30 },
      { label: 'Contra entrega final', percentage: 30 }
    ]
  }
]

/** Ventana de ajustes: plazo fijo (texto de Lex); se guarda en `warrantyDays`, que solo la enciende. */
export const ADJUSTMENT_WINDOW_DAYS = 10

/** Condiciones que se proponen por defecto. Se guardan dentro de cada propuesta y se pueden ajustar. */
export const DEFAULT_TERMS = {
  validityDays: 15,
  warrantyDays: ADJUSTMENT_WINDOW_DAYS,
  approvalDays: 5,
  finalDeliverables: [
    'Código fuente en un repositorio Git a nombre del cliente.',
    'Documentación técnica básica de despliegue y variables de entorno.',
    'Aplicación desplegada y funcionando en producción.'
  ]
}
/** Solo se imprime si se marca en la propuesta, cuando ya está confirmado. */
export const VAT_NOTE = 'No responsable de IVA.'

export type ModuleForm = {
  name: string
  description: string
  complexity: Complexity
  /** Un entregable por línea. */
  deliverables: string
  leadHours: string
  designHours: string
  supportHours: string
  qaHours: string
}

export const emptyModule = (): ModuleForm => ({
  name: '',
  description: '',
  complexity: 'MEDIUM',
  deliverables: '',
  leadHours: '',
  designHours: '',
  supportHours: '',
  qaHours: ''
})

const block = (
  name: string,
  description: string,
  complexity: Complexity,
  deliverables: string[]
): ModuleForm => ({
  ...emptyModule(),
  name,
  description,
  complexity,
  deliverables: deliverables.join('\n')
})

/** Bloques preconfigurados. No traen horas: eso es una estimación tuya y se escribe en cada propuesta. */
export const MODULE_CATALOG: ModuleForm[] = [
  block(
    'Acceso y roles',
    'Inicio de sesión, recuperación de contraseña y permisos por rol.',
    'MEDIUM',
    ['Inicio y cierre de sesión', 'Recuperación de contraseña', 'Permisos por rol']
  ),
  block(
    'Panel administrativo',
    'Pantallas internas para consultar y gestionar la información.',
    'MEDIUM',
    ['Listados con búsqueda y filtros', 'Formularios para crear, editar y eliminar']
  ),
  block('Pasarela de pagos', 'Cobro en línea con un proveedor de pagos.', 'HIGH', [
    'Pago en línea en entorno de pruebas y producción',
    'Registro del estado de cada pago'
  ]),
  block(
    'API e integraciones',
    'Servicios para conectar el producto con otros sistemas.',
    'MEDIUM',
    ['Endpoints documentados', 'Integración con el sistema acordado']
  ),
  block('Despliegue', 'Puesta en producción con dominio, certificado y respaldos.', 'LOW', [
    'Aplicación publicada en producción',
    'Guía de despliegue y variables de entorno'
  ])
]

export type AssessmentForm = {
  source: 'WIZARD' | 'JSON_IMPORT'
  clientName: string
  company: string
  email: string
  country: Country
  title: string
  projectType: ProjectType
  diagnosis: string
  objective: string
  modules: ModuleForm[]
  standardExclusions: string[]
  extraExclusions: string
  risks: { risk: string; mitigation: string }[]
  weeks: string
  milestones: { label: string; percentage: string }[]
  price: string
  hourlyRateUsd: string
  supportCostUsd: string
  trm: string
  requiresSubcontracting: boolean
  subcontractorRoles: string
  requiresLicenses: boolean
  showVatNote: boolean
  validityDays: string
  warrantyDays: string
  approvalDays: string
  /** Uno por línea. */
  finalDeliverables: string
}

const defaultTermFields = () => ({
  validityDays: String(DEFAULT_TERMS.validityDays),
  warrantyDays: String(DEFAULT_TERMS.warrantyDays),
  approvalDays: String(DEFAULT_TERMS.approvalDays),
  finalDeliverables: DEFAULT_TERMS.finalDeliverables.join('\n')
})

const presetMilestones = (value: string) =>
  (
    MILESTONE_PRESETS.find(preset => preset.value === value) ?? MILESTONE_PRESETS[0]!
  ).milestones.map(item => ({ label: item.label, percentage: String(item.percentage) }))

export const milestonesFromPreset = presetMilestones

export const emptyAssessment = (): AssessmentForm => ({
  source: 'WIZARD',
  clientName: '',
  company: '',
  email: '',
  country: 'CO',
  title: '',
  projectType: 'MVP',
  diagnosis: '',
  objective: '',
  modules: [],
  standardExclusions: [...STANDARD_EXCLUSIONS],
  extraExclusions: '',
  risks: [],
  weeks: '',
  milestones: presetMilestones('50-50'),
  price: '',
  hourlyRateUsd: '',
  supportCostUsd: '',
  trm: '',
  requiresSubcontracting: false,
  subcontractorRoles: '',
  requiresLicenses: false,
  showVatNote: false,
  ...defaultTermFields()
})

/**
 * Dinero (valor total, TRM): «1.500.000», «4.123,45» o «25.5». El punto solo es separador de miles si no
 * empieza por 0 y cada grupo tiene tres cifras; con coma, los puntos son siempre de miles.
 */
export const parseAmount = (text: string): number => {
  const clean = text.trim().replace(/\s/g, '')
  const thousands = clean.includes(',') || /^[1-9]\d{0,2}(\.\d{3})+$/.test(clean)
  const value = Number((thousands ? clean.replace(/\./g, '') : clean).replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : 0
}

/** Cantidades con decimales (horas, semanas, porcentajes, días, tarifas): el punto y la coma son decimales. */
export const parseNumber = (text: string): number => {
  const value = Number(text.trim().replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : 0
}

export const linesFrom = (text: string) =>
  text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)

export type Estimate = {
  ownHours: number
  supportHours: number
  /** En la moneda de la propuesta; `null` si falta la tarifa (o la TRM, en pesos). */
  suggestedPrice: number | null
  supportCost: number | null
  margin: number | null
}

export const estimate = (form: AssessmentForm): Estimate => {
  const sum = (pick: (_module: ModuleForm) => string[]) =>
    form.modules.reduce(
      (total, module) => total + pick(module).reduce((sub, text) => sub + parseNumber(text), 0),
      0
    )
  const ownHours = sum(module => [module.leadHours])
  const supportHours = sum(module => [module.designHours, module.supportHours, module.qaHours])

  const inCop = form.country === 'CO'
  const exchange = inCop ? parseAmount(form.trm) : 1
  const round = (value: number) => (inCop ? Math.round(value / 1000) * 1000 : Math.round(value))

  const rate = parseNumber(form.hourlyRateUsd)
  const supportRate = parseNumber(form.supportCostUsd)
  const suggestedPrice =
    rate && exchange ? round((ownHours + supportHours) * rate * exchange) : null
  const supportCost =
    exchange && (supportRate || !supportHours) ? round(supportHours * supportRate * exchange) : null
  const price = parseAmount(form.price)
  const margin = price && supportCost !== null ? price - supportCost : null
  return { ownHours, supportHours, suggestedPrice, supportCost, margin }
}

export const formatAmount = (value: number, currency: 'COP' | 'USD') =>
  `${currency} ${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(value)}`

/** Reparte el total según los porcentajes; el último hito absorbe el redondeo. */
export const milestoneAmounts = (total: number, percentages: number[]) => {
  let assigned = 0
  return percentages.map((percentage, index) => {
    const amount =
      index === percentages.length - 1 ? total - assigned : Math.round((total * percentage) / 100)
    assigned += amount
    return amount
  })
}

export const ASSESSMENT_STEPS = ['Cliente y proyecto', 'Módulos', 'Condiciones', 'Revisión']

/** Errores del paso indicado (0 a 2), por id de campo. Sin errores = objeto vacío. */
export const stepErrors = (form: AssessmentForm, step: number): Record<string, string> => {
  const errors: Record<string, string> = {}
  if (step === 0) {
    if (!form.clientName.trim()) errors.clientName = 'Escribe el nombre del contacto.'
    if (form.email.trim() && !z.email().safeParse(form.email.trim()).success) {
      errors.email = 'Escribe un correo válido, p. ej. nombre@dominio.co.'
    }
    if (!form.title.trim()) errors.title = 'Escribe un nombre corto para el proyecto.'
    else if (form.title.trim().length > 150) errors.title = 'Máximo 150 caracteres.'
  }
  if (step === 1) {
    if (!form.modules.length) errors.modules = 'Agrega al menos un módulo.'
    form.modules.forEach((module, index) => {
      if (!module.name.trim()) errors[`module-${index}-name`] = 'Escribe el nombre del módulo.'
      if (!linesFrom(module.deliverables).length) {
        errors[`module-${index}-deliverables`] = 'Escribe al menos un entregable verificable.'
      }
    })
  }
  if (step === 2) {
    if (!parseAmount(form.price)) errors.price = 'Escribe el valor total de la propuesta.'
    if (!parseNumber(form.weeks)) errors.weeks = 'Escribe las semanas estimadas.'
    const total = form.milestones.reduce((sum, item) => sum + parseNumber(item.percentage), 0)
    if (!parseNumber(form.validityDays)) {
      errors.validityDays = 'Escribe cuántos días vale la propuesta.'
    }
    if (Math.abs(total - 100) > 0.001) {
      errors.milestones = `Los hitos deben sumar 100 % (hoy suman ${Math.round(total * 1000) / 1000} %).`
    }
  }
  return errors
}

export const buildPayload = (form: AssessmentForm) => {
  const price = parseAmount(form.price)
  const amounts = milestoneAmounts(
    price,
    form.milestones.map(item => parseNumber(item.percentage))
  )
  return {
    version: 1,
    source: form.source,
    clientInfo: {
      name: form.clientName.trim(),
      company: form.company.trim(),
      country: form.country,
      email: form.email.trim()
    },
    projectSummary: {
      title: form.title.trim(),
      projectType: form.projectType,
      executiveDiagnosis: form.diagnosis.trim(),
      businessObjective: form.objective.trim()
    },
    modules: form.modules.map(module => ({
      name: module.name.trim(),
      description: module.description.trim(),
      complexity: module.complexity,
      deliverables: linesFrom(module.deliverables),
      internalHoursByRole: {
        leadSoftwareEngineer: parseNumber(module.leadHours),
        uiUxDesigner: parseNumber(module.designHours),
        supportDeveloper: parseNumber(module.supportHours),
        qaSpecialist: parseNumber(module.qaHours)
      }
    })),
    exclusions: [...form.standardExclusions, ...linesFrom(form.extraExclusions)],
    risksAndMitigations: form.risks
      .map(item => ({ risk: item.risk.trim(), mitigation: item.mitigation.trim() }))
      .filter(item => item.risk || item.mitigation),
    timelineAndPricing: {
      estimatedWeeks: parseNumber(form.weeks),
      currency: currencyFor(form.country),
      totalPrice: price,
      paymentMilestones: form.milestones.map((item, index) => ({
        label: item.label.trim(),
        percentage: parseNumber(item.percentage),
        amount: amounts[index]!
      }))
    },
    terms: {
      validityDays: parseNumber(form.validityDays),
      warrantyDays: parseNumber(form.warrantyDays) ? ADJUSTMENT_WINDOW_DAYS : 0,
      approvalDays: parseNumber(form.approvalDays),
      finalDeliverables: linesFrom(form.finalDeliverables),
      vatNote: form.showVatNote ? VAT_NOTE : ''
    },
    legalFlags: {
      requiresSubcontracting: form.requiresSubcontracting,
      suggestedSubcontractorRoles: linesFrom(form.subcontractorRoles),
      requiresThirdPartyLicenses: form.requiresLicenses
    },
    internalEstimation: {
      hourlyRateUsd: parseNumber(form.hourlyRateUsd),
      supportHourlyCostUsd: parseNumber(form.supportCostUsd),
      trm: parseAmount(form.trm)
    }
  }
}

const text = (max = 2000) => z.string().trim().max(max).default('')
const amount = z.coerce.number().min(0).max(1_000_000_000_000).default(0)

/** Forma que se acepta al importar un JSON o al abrir un borrador guardado. */
export const assessmentPayloadSchema = z.object({
  source: z.string().optional(),
  clientInfo: z.object({
    name: text(150),
    company: text(150),
    country: z.enum(['CO', 'INT']).default('CO'),
    email: text(254)
  }),
  projectSummary: z.object({
    title: text(150),
    projectType: z.enum(['MVP', 'CUSTOM_SOFTWARE', 'REFACTOR_AUDIT', 'CONSULTING']).default('MVP'),
    executiveDiagnosis: text(),
    businessObjective: text()
  }),
  modules: z
    .array(
      z.object({
        name: text(150),
        description: text(),
        complexity: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
        deliverables: z.array(z.string().max(500)).max(30).default([]),
        internalHoursByRole: z
          .object({
            leadSoftwareEngineer: amount,
            uiUxDesigner: amount,
            supportDeveloper: amount,
            qaSpecialist: amount
          })
          .prefault({})
      })
    )
    .max(30),
  exclusions: z.array(z.string().max(500)).max(30).default([]),
  risksAndMitigations: z
    .array(z.object({ risk: text(500), mitigation: text(500) }))
    .max(20)
    .default([]),
  timelineAndPricing: z
    .object({
      estimatedWeeks: amount,
      totalPrice: amount,
      paymentMilestones: z
        .array(z.object({ label: text(150), percentage: amount }))
        .max(10)
        .default([])
    })
    .prefault({}),
  // Opcional: las propuestas guardadas antes de las condiciones (o importadas) no lo traen.
  terms: z
    .object({
      validityDays: amount,
      warrantyDays: amount,
      approvalDays: amount,
      finalDeliverables: z.array(z.string().max(500)).max(20).default([]),
      vatNote: text(200)
    })
    .optional(),
  legalFlags: z
    .object({
      requiresSubcontracting: z.boolean().default(false),
      suggestedSubcontractorRoles: z.array(z.string().max(150)).max(20).default([]),
      requiresThirdPartyLicenses: z.boolean().default(false)
    })
    .prefault({}),
  internalEstimation: z
    .object({ hourlyRateUsd: amount, supportHourlyCostUsd: amount, trm: amount })
    .prefault({})
})

/** Suma `days` días a una fecha YYYY-MM-DD (en UTC, sin desfases de zona horaria). */
const addDays = (isoDate: string, days: number) => {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/**
 * Valores iniciales de un proyecto a partir de una propuesta: nombre, tarifa en USD, horas presupuestadas (las
 * tuyas y las de apoyo) y un plazo de las semanas estimadas desde `today`. Lo que falte queda vacío para que
 * lo complete quien lo crea. `null` si el contenido no es una propuesta.
 */
export const projectPrefill = (payload: unknown, today: string) => {
  const parsed = assessmentPayloadSchema.safeParse(payload)
  if (!parsed.success) return null
  const { projectSummary, modules, timelineAndPricing, internalEstimation } = parsed.data
  const hours = modules.reduce((total, module) => {
    const byRole = module.internalHoursByRole
    return (
      total +
      byRole.leadSoftwareEngineer +
      byRole.uiUxDesigner +
      byRole.supportDeveloper +
      byRole.qaSpecialist
    )
  }, 0)
  const weeks = timelineAndPricing.estimatedWeeks
  return {
    name: projectSummary.title,
    rateUsd: internalEstimation.hourlyRateUsd ? String(internalEstimation.hourlyRateUsd) : '',
    budgetHours: hours ? String(hours) : '',
    startDate: today,
    deadline: weeks ? addDays(today, Math.ceil(weeks * 7)) : ''
  }
}

/** Los límites de lectura también se comprueban al guardar: todo borrador guardado se puede reabrir. */
export const payloadLimitError = (form: AssessmentForm): string => {
  const result = assessmentPayloadSchema.safeParse(buildPayload(form))
  if (result.success) return ''
  const path = result.error.issues[0]!.path.join(' › ')
  return `Revisa «${path}»: el texto es demasiado largo o hay demasiados elementos.`
}

const optional = (value: number) => (value ? String(value) : '')

export const formFromPayload = (
  payload: z.output<typeof assessmentPayloadSchema>
): AssessmentForm => {
  const { clientInfo, projectSummary, timelineAndPricing, legalFlags, internalEstimation } = payload
  return {
    source: payload.source === 'WIZARD' ? 'WIZARD' : 'JSON_IMPORT',
    clientName: clientInfo.name,
    company: clientInfo.company,
    email: clientInfo.email,
    country: clientInfo.country,
    title: projectSummary.title,
    projectType: projectSummary.projectType,
    diagnosis: projectSummary.executiveDiagnosis,
    objective: projectSummary.businessObjective,
    modules: payload.modules.map(module => ({
      name: module.name,
      description: module.description,
      complexity: module.complexity,
      deliverables: module.deliverables.join('\n'),
      leadHours: optional(module.internalHoursByRole.leadSoftwareEngineer),
      designHours: optional(module.internalHoursByRole.uiUxDesigner),
      supportHours: optional(module.internalHoursByRole.supportDeveloper),
      qaHours: optional(module.internalHoursByRole.qaSpecialist)
    })),
    standardExclusions: STANDARD_EXCLUSIONS.filter(item => payload.exclusions.includes(item)),
    extraExclusions: payload.exclusions
      .filter(item => !STANDARD_EXCLUSIONS.includes(item))
      .join('\n'),
    risks: payload.risksAndMitigations,
    weeks: optional(timelineAndPricing.estimatedWeeks),
    milestones: timelineAndPricing.paymentMilestones.length
      ? timelineAndPricing.paymentMilestones.map(item => ({
          label: item.label,
          percentage: String(item.percentage)
        }))
      : presetMilestones('50-50'),
    price: optional(timelineAndPricing.totalPrice),
    hourlyRateUsd: optional(internalEstimation.hourlyRateUsd),
    supportCostUsd: optional(internalEstimation.supportHourlyCostUsd),
    trm: optional(internalEstimation.trm),
    requiresSubcontracting: legalFlags.requiresSubcontracting,
    subcontractorRoles: legalFlags.suggestedSubcontractorRoles.join('\n'),
    requiresLicenses: legalFlags.requiresThirdPartyLicenses,
    showVatNote: Boolean(payload.terms?.vatNote),
    ...(payload.terms
      ? {
          validityDays: optional(payload.terms.validityDays),
          warrantyDays: payload.terms.warrantyDays ? String(ADJUSTMENT_WINDOW_DAYS) : '',
          approvalDays: optional(payload.terms.approvalDays),
          finalDeliverables: payload.terms.finalDeliverables.join('\n')
        }
      : defaultTermFields())
  }
}

export type ImportResult = { ok: true; form: AssessmentForm } | { ok: false; error: string }

/** Lee un JSON pegado (acepta que venga envuelto en ```). */
export const importAssessment = (raw: string): ImportResult => {
  let data: unknown
  try {
    data = JSON.parse(
      raw
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```$/, '')
    )
  } catch {
    return { ok: false, error: 'El texto no es un JSON válido.' }
  }
  const parsed = assessmentPayloadSchema.safeParse(data)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!
    return {
      ok: false,
      error: `El JSON no tiene la forma esperada en «${issue.path.join('.') || 'raíz'}».`
    }
  }
  return { ok: true, form: { ...formFromPayload(parsed.data), source: 'JSON_IMPORT' } }
}
