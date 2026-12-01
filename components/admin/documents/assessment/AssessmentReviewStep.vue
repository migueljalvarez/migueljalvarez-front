<script setup lang="ts">
  import {
    buildPayload,
    estimate,
    formatAmount,
    type AssessmentForm
  } from '~/utils/admin/assessment'

  // Paso 4: lo que verá el cliente, separado de las cifras internas.
  const props = defineProps<{ form: AssessmentForm }>()

  const payload = computed(() => buildPayload(props.form))
  const totals = computed(() => estimate(props.form))
  const money = (value: number) => formatAmount(value, payload.value.timelineAndPricing.currency)
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-2xl border border-brand-border bg-brand-surface-card p-5 md:p-6">
      <h2 class="text-xl font-semibold text-brand-ink">Lo que verá el cliente</h2>
      <p class="mt-2 text-sm break-words text-brand-muted">
        {{ payload.projectSummary.title }} · {{ payload.clientInfo.name }}
      </p>
      <ul class="mt-4 space-y-3">
        <li v-for="(module, index) in payload.modules" :key="index">
          <h3 class="text-lg font-semibold break-words text-brand-ink">{{ module.name }}</h3>
          <ul class="mt-1 list-disc pl-5 text-sm leading-6 text-brand-ink">
            <li v-for="item in module.deliverables" :key="item">{{ item }}</li>
          </ul>
        </li>
      </ul>
      <h3 class="mt-6 text-lg font-semibold text-brand-ink">No incluye</h3>
      <ul class="mt-1 list-disc pl-5 text-sm leading-6 text-brand-ink">
        <li v-for="item in payload.exclusions" :key="item">{{ item }}</li>
      </ul>
      <h3 class="mt-6 text-lg font-semibold tabular-nums text-brand-ink">
        {{ money(payload.timelineAndPricing.totalPrice) }} ·
        {{ payload.timelineAndPricing.estimatedWeeks }} semanas
      </h3>
      <ul class="mt-1 text-sm leading-6 tabular-nums text-brand-ink">
        <li v-for="(item, index) in payload.timelineAndPricing.paymentMilestones" :key="index">
          {{ item.label }} ({{ item.percentage }} %): {{ money(item.amount) }}
        </li>
      </ul>
    </section>

    <section class="rounded-2xl border border-dashed border-brand-border p-5 md:p-6">
      <h2 class="text-lg font-semibold text-brand-ink">Solo para ti</h2>
      <p class="mt-2 text-sm leading-6 tabular-nums text-brand-muted">
        {{ totals.ownHours }} horas tuyas y {{ totals.supportHours }} de apoyo. Margen:
        {{ totals.margin === null ? 'faltan datos' : money(totals.margin) }}.
      </p>
    </section>
  </div>
</template>
