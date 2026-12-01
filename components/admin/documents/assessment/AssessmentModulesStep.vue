<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import {
    COMPLEXITIES,
    MODULE_CATALOG,
    emptyModule,
    estimate,
    type AssessmentForm,
    type ModuleForm
  } from '~/utils/admin/assessment'

  // Paso 2: módulos del catálogo o propios, con sus entregables y las horas internas.
  defineProps<{ errors: Record<string, string> }>()
  const form = defineModel<AssessmentForm>({ required: true })

  const add = (module: ModuleForm) => form.value.modules.push({ ...module })
  const remove = (index: number) => form.value.modules.splice(index, 1)
  const totals = computed(() => estimate(form.value))
  const HOUR_FIELDS = [
    { key: 'leadHours', label: 'Tus horas' },
    { key: 'designHours', label: 'Diseño UI/UX' },
    { key: 'supportHours', label: 'Apoyo de desarrollo' },
    { key: 'qaHours', label: 'QA' }
  ] as const
</script>

<template>
  <div class="space-y-4">
    <fieldset>
      <legend class="mb-2 text-sm font-medium text-brand-ink">Agregar módulo</legend>
      <div class="flex flex-wrap gap-2">
        <AdminButton v-for="block in MODULE_CATALOG" :key="block.name" @click="add(block)">
          <Icon name="mdi:plus" size="20" aria-hidden="true" />
          {{ block.name }}
        </AdminButton>
        <AdminButton @click="add(emptyModule())">
          <Icon name="mdi:plus" size="20" aria-hidden="true" />
          Módulo propio
        </AdminButton>
      </div>
      <p class="mt-2 text-xs text-brand-muted">
        Las horas del catálogo son un punto de partida: ajústalas en cada propuesta.
      </p>
    </fieldset>

    <AdminNotice tone="error" :message="errors.modules" />

    <fieldset
      v-for="(module, index) in form.modules"
      :key="index"
      class="space-y-4 rounded-2xl border border-brand-border bg-brand-surface-card p-5 md:p-6"
    >
      <legend class="sr-only">Módulo {{ index + 1 }}</legend>
      <div class="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <AdminInput
          :id="`assessment-module-${index}-name`"
          v-model="module.name"
          label="Módulo"
          required
          :maxlength="150"
          autocomplete="off"
          :error="errors[`module-${index}-name`]"
        />
        <AdminInput
          :id="`assessment-module-${index}-complexity`"
          v-model="module.complexity"
          label="Complejidad"
          type="select"
          :options="[...COMPLEXITIES]"
        />
      </div>
      <AdminInput
        :id="`assessment-module-${index}-description`"
        v-model="module.description"
        label="Descripción"
        type="textarea"
        :rows="2"
      />
      <AdminInput
        :id="`assessment-module-${index}-deliverables`"
        v-model="module.deliverables"
        label="Entregables (los ve el cliente)"
        type="textarea"
        :rows="3"
        required
        hint="Uno por línea, como productos que se pueden verificar, nunca como horas."
        :error="errors[`module-${index}-deliverables`]"
      />
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminInput
          v-for="field in HOUR_FIELDS"
          :id="`assessment-module-${index}-${field.key}`"
          :key="field.key"
          v-model="module[field.key]"
          :label="field.label"
          inputmode="decimal"
          autocomplete="off"
        />
      </div>
      <div class="flex justify-end">
        <AdminButton
          variant="danger"
          :aria-label="`Quitar el módulo ${module.name || index + 1}`"
          @click="remove(index)"
        >
          Quitar módulo
        </AdminButton>
      </div>
    </fieldset>

    <p v-if="form.modules.length" class="text-sm tabular-nums text-brand-muted" aria-live="polite">
      Horas internas: {{ totals.ownHours }} tuyas y {{ totals.supportHours }} de apoyo.
    </p>
  </div>
</template>
