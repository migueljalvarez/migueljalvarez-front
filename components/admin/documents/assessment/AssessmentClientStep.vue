<script setup lang="ts">
  import AdminInput from '~/components/admin/AdminInput.vue'
  import { COUNTRIES, PROJECT_TYPES, type AssessmentForm } from '~/utils/admin/assessment'
  import type { ClientRecord } from '~/utils/admin/projects'

  // Paso 1: a quién va la propuesta y qué tipo de proyecto es.
  const props = defineProps<{ clients: ClientRecord[]; errors: Record<string, string> }>()
  const form = defineModel<AssessmentForm>({ required: true })
  const clientId = defineModel<string>('clientId', { required: true })

  const clientOptions = computed(() => [
    { value: 'none', label: 'Prospecto sin registrar' },
    ...props.clients.map(client => ({ value: client.id, label: client.name }))
  ])
  const selectClient = (value: string | number | boolean) => {
    clientId.value = String(value)
    const client = props.clients.find(item => item.id === value)
    if (!client) return
    Object.assign(form.value, {
      clientName: client.name,
      company: client.company,
      email: client.email
    })
  }
</script>

<template>
  <div class="space-y-4">
    <AdminInput
      id="assessment-client"
      :model-value="clientId"
      label="Cliente registrado"
      type="select"
      :options="clientOptions"
      hint="Al elegirlo se completan sus datos."
      @update:model-value="selectClient"
    />
    <div class="grid gap-4 sm:grid-cols-2">
      <AdminInput
        id="assessment-clientName"
        v-model="form.clientName"
        label="Nombre del contacto"
        required
        :maxlength="150"
        autocomplete="off"
        :error="errors.clientName"
      />
      <AdminInput
        id="assessment-company"
        v-model="form.company"
        label="Empresa"
        :maxlength="150"
        autocomplete="off"
      />
      <AdminInput
        id="assessment-email"
        v-model="form.email"
        label="Correo"
        type="email"
        :maxlength="150"
        autocomplete="off"
        :error="errors.email"
      />
      <AdminInput
        id="assessment-country"
        v-model="form.country"
        label="Dónde está el cliente"
        type="select"
        :options="[...COUNTRIES]"
        required
      />
    </div>
    <AdminInput
      id="assessment-title"
      v-model="form.title"
      label="Nombre del proyecto"
      required
      :maxlength="150"
      autocomplete="off"
      :error="errors.title"
    />
    <AdminInput
      id="assessment-type"
      v-model="form.projectType"
      label="Tipo de proyecto"
      type="select"
      :options="[...PROJECT_TYPES]"
      required
    />
    <AdminInput
      id="assessment-diagnosis"
      v-model="form.diagnosis"
      label="Diagnóstico"
      type="textarea"
      :rows="4"
      :maxlength="2000"
      hint="Qué pasa hoy y qué recomiendas, en pocas líneas."
    />
    <AdminInput
      id="assessment-objective"
      v-model="form.objective"
      label="Objetivo del negocio"
      type="textarea"
      :rows="2"
      :maxlength="2000"
    />
  </div>
</template>
