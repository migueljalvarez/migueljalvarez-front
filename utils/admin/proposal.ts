import { PROJECT_TYPES, assessmentPayloadSchema } from './assessment.ts'

/**
 * Datos de la propuesta imprimible. Es la única puerta hacia lo que ve el cliente: aquí no pasan las horas, las
 * tarifas, el margen, la complejidad ni las marcas para el contrato.
 */
export const proposalView = (payload: unknown) => {
  const parsed = assessmentPayloadSchema.safeParse(payload)
  if (!parsed.success) return null
  const { clientInfo, projectSummary, modules, timelineAndPricing } = parsed.data
  return {
    client: { name: clientInfo.name, company: clientInfo.company, email: clientInfo.email },
    currency: clientInfo.country === 'CO' ? ('COP' as const) : ('USD' as const),
    title: projectSummary.title,
    projectType: PROJECT_TYPES.find(type => type.value === projectSummary.projectType)?.label ?? '',
    diagnosis: projectSummary.executiveDiagnosis,
    objective: projectSummary.businessObjective,
    modules: modules.map(module => ({
      name: module.name,
      description: module.description,
      deliverables: module.deliverables
    })),
    exclusions: parsed.data.exclusions,
    risks: parsed.data.risksAndMitigations,
    weeks: timelineAndPricing.estimatedWeeks,
    total: timelineAndPricing.totalPrice,
    milestones: timelineAndPricing.paymentMilestones,
    terms: parsed.data.terms ?? null
  }
}
export type ProposalView = NonNullable<ReturnType<typeof proposalView>>
