<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import {
    ADJUSTMENT_WINDOW_DAYS,
    MILESTONE_PRESETS,
    STANDARD_EXCLUSIONS,
    currencyFor,
    estimate,
    formatAmount,
    milestonesFromPreset,
    type AssessmentForm
  } from '~/utils/admin/assessment'
  import type { RateRecord } from '~/utils/admin/rates'

  // Paso 3: exclusiones, riesgos, precio, hitos de pago y avisos para el contrato.
  const props = defineProps<{ errors: Record<string, string>; rates: RateRecord[] }>()
  const form = defineModel<AssessmentForm>({ required: true })

  const adjustmentWindow = computed({
    get: () => Boolean(form.value.warrantyDays),
    set: on => {
      form.value.warrantyDays = on ? String(ADJUSTMENT_WINDOW_DAYS) : ''
    }
  })
  const currency = computed(() => currencyFor(form.value.country))
  const totals = computed(() => estimate(form.value))
  const money = (value: number | null) =>
    value === null ? 'faltan datos' : formatAmount(value, currency.value)

  const rateOptions = computed(() =>
    props.rates.map(rate => ({ value: rate.id, label: `${rate.service} (USD ${rate.rateUsd}/h)` }))
  )
  const selectRate = (id: string | number | boolean) => {
    const rate = props.rates.find(item => item.id === id)
    if (rate) form.value.hourlyRateUsd = String(rate.rateUsd)
  }

  const toggleExclusion = (item: string, checked: string | number | boolean) => {
    form.value.standardExclusions = STANDARD_EXCLUSIONS.filter(option =>
      option === item ? checked === true : form.value.standardExclusions.includes(option)
    )
  }
  const useSuggested = () => {
    form.value.price = String(totals.value.suggestedPrice ?? '')
  }
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <fieldset class="space-y-4">
      <legend class="mb-2 text-lg font-semibold text-brand-ink">Precio</legend>
      <div class="grid gap-4 sm:grid-cols-2">
        <AdminInput
          v-if="rates.length"
          id="assessment-rate-pick"
          model-value=""
          label="Usar una tarifa del panel"
          type="select"
          :options="rateOptions"
          @update:model-value="selectRate"
        />
        <AdminInput
          id="assessment-hourly"
          v-model="form.hourlyRateUsd"
          label="Tu hora (USD)"
          inputmode="decimal"
          autocomplete="off"
        />
        <AdminInput
          id="assessment-support-cost"
          v-model="form.supportCostUsd"
          label="Costo por hora de apoyo (USD)"
          inputmode="decimal"
          autocomplete="off"
          hint="Lo que pagas a colaboradores; sirve para el margen."
        />
        <AdminInput
          v-if="form.country === 'CO'"
          id="assessment-trm"
          v-model="form.trm"
          label="TRM (COP por USD)"
          inputmode="decimal"
          autocomplete="off"
        />
      </div>

      <div class="rounded-xl bg-brand-surface-soft p-4 text-sm leading-6" aria-live="polite">
        <p class="tabular-nums text-brand-ink">
          Precio sugerido por horas: {{ money(totals.suggestedPrice) }}
        </p>
        <p class="tabular-nums text-brand-muted">
          Costo de apoyo: {{ money(totals.supportCost) }} · Margen con tu precio:
          {{ money(totals.margin) }}
        </p>
        <AdminButton v-if="totals.suggestedPrice" variant="ghost" @click="useSuggested">
          Usar el precio sugerido
        </AdminButton>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AdminInput
          id="assessment-price"
          v-model="form.price"
          :label="`Valor total (${currency})`"
          inputmode="decimal"
          autocomplete="off"
          required
          :error="errors.price"
        />
        <AdminInput
          id="assessment-weeks"
          v-model="form.weeks"
          label="Semanas estimadas"
          inputmode="decimal"
          autocomplete="off"
          required
          :error="errors.weeks"
        />
      </div>
    </fieldset>

    <fieldset class="space-y-4">
      <legend class="mb-2 text-lg font-semibold text-brand-ink">Hitos de pago</legend>
      <div class="flex flex-wrap gap-2">
        <AdminButton
          v-for="preset in MILESTONE_PRESETS"
          :key="preset.value"
          @click="form.milestones = milestonesFromPreset(preset.value)"
        >
          {{ preset.label }}
        </AdminButton>
      </div>
      <div
        v-for="(milestone, index) in form.milestones"
        :key="index"
        class="grid grid-cols-[2fr_1fr] gap-4"
      >
        <AdminInput
          :id="`assessment-milestone-${index}-label`"
          v-model="milestone.label"
          :label="`Hito ${index + 1}`"
          :maxlength="150"
        />
        <AdminInput
          :id="`assessment-milestone-${index}-percentage`"
          v-model="milestone.percentage"
          label="Porcentaje"
          inputmode="decimal"
        />
      </div>
      <AdminNotice tone="error" :message="errors.milestones" />
    </fieldset>

    <fieldset class="space-y-4">
      <legend class="mb-2 text-lg font-semibold text-brand-ink">Qué no incluye</legend>
      <div>
        <AdminInput
          v-for="(item, index) in STANDARD_EXCLUSIONS"
          :id="`assessment-exclusion-${index}`"
          :key="item"
          type="checkbox"
          :label="item"
          :model-value="form.standardExclusions.includes(item)"
          @update:model-value="toggleExclusion(item, $event)"
        />
      </div>
      <AdminInput
        id="assessment-exclusions"
        v-model="form.extraExclusions"
        label="Otras exclusiones"
        type="textarea"
        :rows="3"
        hint="Una por línea."
      />
    </fieldset>

    <fieldset class="space-y-4">
      <legend class="mb-2 text-lg font-semibold text-brand-ink">Riesgos</legend>
      <div
        v-for="(item, index) in form.risks"
        :key="index"
        class="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <AdminInput :id="`assessment-risk-${index}`" v-model="item.risk" label="Riesgo" />
        <AdminInput
          :id="`assessment-mitigation-${index}`"
          v-model="item.mitigation"
          label="Cómo se previene"
        />
        <AdminButton
          variant="danger"
          :aria-label="`Quitar el riesgo ${index + 1}`"
          @click="form.risks.splice(index, 1)"
        >
          Quitar
        </AdminButton>
      </div>
      <AdminButton @click="form.risks.push({ risk: '', mitigation: '' })">
        <Icon name="mdi:plus" size="20" aria-hidden="true" />
        Agregar riesgo
      </AdminButton>
    </fieldset>

    <fieldset class="space-y-4">
      <legend class="mb-2 text-lg font-semibold text-brand-ink">Condiciones</legend>
      <div class="grid gap-4 sm:grid-cols-3">
        <AdminInput
          id="assessment-validity"
          v-model="form.validityDays"
          label="Vigencia (días)"
          inputmode="numeric"
          required
          :error="errors.validityDays"
        />
        <AdminInput
          id="assessment-warranty"
          v-model="adjustmentWindow"
          type="checkbox"
          :label="`Ventana de ajustes (${ADJUSTMENT_WINDOW_DAYS} días hábiles)`"
        />
        <AdminInput
          id="assessment-approval"
          v-model="form.approvalDays"
          label="Aprobación (días hábiles)"
          inputmode="numeric"
        />
      </div>
      <AdminInput
        id="assessment-vat-note"
        v-model="form.showVatNote"
        type="checkbox"
        label="Indicar «No responsable de IVA»"
        hint="Actívalo solo cuando lo hayas confirmado con tu contador o la DIAN."
      />
      <AdminInput
        id="assessment-final-deliverables"
        v-model="form.finalDeliverables"
        label="Entregables finales"
        type="textarea"
        :rows="4"
        hint="Uno por línea. Quita los que no apliquen, p. ej. en una consultoría."
      />
    </fieldset>

    <fieldset class="space-y-2">
      <legend class="mb-2 text-lg font-semibold text-brand-ink">Para el contrato</legend>
      <AdminInput
        id="assessment-subcontracting"
        v-model="form.requiresSubcontracting"
        type="checkbox"
        label="Requiere subcontratar"
      />
      <AdminInput
        v-if="form.requiresSubcontracting"
        id="assessment-roles"
        v-model="form.subcontractorRoles"
        label="Roles a subcontratar"
        type="textarea"
        :rows="2"
        hint="Uno por línea."
      />
      <AdminInput
        id="assessment-licenses"
        v-model="form.requiresLicenses"
        type="checkbox"
        label="Requiere licencias de terceros"
      />
    </fieldset>
  </div>
</template>
