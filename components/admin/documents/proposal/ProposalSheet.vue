<script setup lang="ts">
  import AppLogo from '~/components/atoms/AppLogo/AppLogo.vue'
  import { ADJUSTMENT_WINDOW_DAYS, formatAmount, milestoneAmounts } from '~/utils/admin/assessment'
  import { formatDocumentDate, type LegalDocumentRecord } from '~/utils/admin/legalDocuments'
  import type { ProposalView } from '~/utils/admin/proposal'

  // Hoja de la propuesta tal como la recibe el cliente. Solo lee `ProposalView`, sin datos internos.
  const props = defineProps<{
    proposal: ProposalView
    document: LegalDocumentRecord
    /** Contacto del titular, de la configuración en ejecución. Nunca el documento de identidad. */
    holder: { name?: string; email?: string }
  }>()

  const clientDetails = computed(() =>
    [props.proposal.client.company, props.proposal.client.email]
      .filter(Boolean)
      .map(detail => ` · ${detail}`)
      .join('')
  )
  const money = (value: number) => formatAmount(value, props.proposal.currency)
  const amounts = computed(() =>
    milestoneAmounts(
      props.proposal.total,
      props.proposal.milestones.map(item => item.percentage)
    )
  )
  const mark = computed(
    () =>
      ({
        draft: 'Borrador: todavía no es una propuesta en firme',
        voided: 'Documento anulado',
        issued: ''
      })[props.document.status]
  )
</script>

<template>
  <article class="text-sm leading-6 text-brand-ink">
    <p
      v-if="mark"
      class="mb-6 rounded-lg border-2 border-dashed border-brand-error-text p-3 text-center font-semibold uppercase text-brand-error-text"
    >
      {{ mark }}
    </p>

    <header
      class="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-navy pb-4"
    >
      <div>
        <AppLogo :height="40" />
        <p class="mt-2 text-xs text-brand-ink">{{ holder.name || 'Miguel Álvarez' }}</p>
        <p class="text-xs break-all text-brand-muted">
          <template v-if="holder.email">{{ holder.email }} ·</template>
          migueljalvarez.com · Medellín, Colombia
        </p>
      </div>
      <div class="text-right text-xs text-brand-muted">
        <p class="text-sm font-semibold text-brand-ink">Diagnóstico y propuesta</p>
        <p v-if="document.consecutive" class="tabular-nums">{{ document.consecutive }}</p>
        <p v-if="document.issuedAt">{{ formatDocumentDate(document.issuedAt) }}</p>
      </div>
    </header>

    <section class="mt-6">
      <h1 class="text-2xl font-semibold leading-tight break-words">{{ proposal.title }}</h1>
      <p class="mt-1 text-brand-muted">{{ proposal.projectType }}</p>
      <p class="mt-3">
        Para
        <strong class="font-semibold">{{ proposal.client.name }}</strong>
        {{ clientDetails }}
      </p>
    </section>

    <section v-if="proposal.diagnosis" class="mt-6">
      <h2 class="text-lg font-semibold">Diagnóstico</h2>
      <p class="mt-1 whitespace-pre-line">{{ proposal.diagnosis }}</p>
    </section>

    <section v-if="proposal.objective" class="mt-6">
      <h2 class="text-lg font-semibold">Objetivo</h2>
      <p class="mt-1 whitespace-pre-line">{{ proposal.objective }}</p>
    </section>

    <section class="mt-6">
      <h2 class="text-lg font-semibold">Qué vas a recibir</h2>
      <div v-for="(module, index) in proposal.modules" :key="index" class="mt-3 break-inside-avoid">
        <h3 class="text-base leading-6 font-semibold">{{ module.name }}</h3>
        <p v-if="module.description" class="text-brand-muted">{{ module.description }}</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="(item, position) in module.deliverables" :key="position">{{ item }}</li>
        </ul>
      </div>
    </section>

    <section v-if="proposal.terms?.finalDeliverables.length" class="mt-6 break-inside-avoid">
      <h2 class="text-lg font-semibold">Al terminar te entrego</h2>
      <ul class="mt-1 list-disc pl-5">
        <li v-for="(item, index) in proposal.terms.finalDeliverables" :key="index">{{ item }}</li>
      </ul>
    </section>

    <section v-if="proposal.exclusions.length" class="mt-6 break-inside-avoid">
      <h2 class="text-lg font-semibold">Qué no incluye</h2>
      <ul class="mt-1 list-disc pl-5">
        <li v-for="(item, index) in proposal.exclusions" :key="index">{{ item }}</li>
      </ul>
    </section>

    <section v-if="proposal.risks.length" class="mt-6">
      <h2 class="text-lg font-semibold">Riesgos y cómo se previenen</h2>
      <ul class="mt-1 list-disc pl-5">
        <li v-for="(item, index) in proposal.risks" :key="index" class="break-inside-avoid">
          <strong class="font-semibold">{{ item.risk }}</strong>
          <template v-if="item.mitigation">: {{ item.mitigation }}</template>
        </li>
      </ul>
    </section>

    <section class="mt-6 break-inside-avoid">
      <h2 class="text-lg font-semibold">Inversión y tiempos</h2>
      <p class="mt-1 tabular-nums">
        Valor total:
        <strong class="font-semibold">{{ money(proposal.total) }}</strong>
        · Duración estimada: {{ proposal.weeks }} semanas
      </p>
      <table class="mt-3 w-full text-left tabular-nums">
        <caption class="sr-only">Hitos de pago</caption>
        <thead class="border-b border-brand-border text-xs uppercase text-brand-muted">
          <tr>
            <th scope="col" class="py-2 pr-3 font-semibold">Pago</th>
            <th scope="col" class="py-2 pr-3 text-right font-semibold">%</th>
            <th scope="col" class="py-2 text-right font-semibold">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in proposal.milestones"
            :key="index"
            class="border-b border-brand-border"
          >
            <td class="py-2 pr-3">{{ item.label }}</td>
            <td class="py-2 pr-3 text-right">{{ item.percentage }}</td>
            <td class="py-2 text-right">{{ money(amounts[index] ?? 0) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-if="proposal.terms" class="mt-6 break-inside-avoid">
      <h2 class="text-lg font-semibold">Condiciones</h2>
      <ul class="mt-1 list-disc pl-5">
        <li>
          Esta propuesta es válida por {{ proposal.terms.validityDays }} días calendario desde su
          fecha de emisión.
        </li>
        <li v-if="proposal.terms.approvalDays">
          Tienes {{ proposal.terms.approvalDays }} días hábiles para revisar y aprobar cada entrega.
        </li>
        <li v-if="proposal.terms.warrantyDays">
          Ventana de ajustes: {{ ADJUSTMENT_WINDOW_DAYS }} días hábiles desde la entrega final para
          correcciones y ajustes sin costo dentro de lo pactado en esta propuesta. Todo cambio fuera
          de lo pactado se cotiza y se aprueba por escrito antes de empezar. No es una garantía de
          resultados de negocio.
        </li>
        <li v-if="proposal.terms.vatNote">{{ proposal.terms.vatNote }}</li>
      </ul>
    </section>

    <footer
      v-if="document.contentSha256"
      class="mt-8 border-t border-brand-border pt-3 text-xs break-all text-brand-muted"
    >
      {{ document.consecutive }} · Huella del contenido (SHA-256): {{ document.contentSha256 }}
    </footer>
  </article>
</template>
