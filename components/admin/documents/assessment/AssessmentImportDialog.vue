<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminDialog from '~/components/admin/AdminDialog.vue'
  import AdminDialogActions from '~/components/admin/AdminDialogActions.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import { importAssessment, type AssessmentForm } from '~/utils/admin/assessment'

  // Pegar el JSON de una propuesta: reemplaza lo escrito en el asistente.
  const props = defineProps<{ open: boolean }>()
  const emit = defineEmits<{ close: []; imported: [form: AssessmentForm] }>()

  const raw = ref('')
  const error = ref('')
  watch(
    () => props.open,
    () => {
      raw.value = ''
      error.value = ''
    }
  )
  const submit = () => {
    const result = importAssessment(raw.value)
    if (result.ok) emit('imported', result.form)
    else error.value = result.error
  }
</script>

<template>
  <AdminDialog
    :open="open"
    title="Importar JSON"
    description="Reemplaza lo que hayas escrito en el asistente. Revisa cada paso antes de guardar."
    @close="emit('close')"
  >
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <AdminInput
        id="assessment-json"
        v-model="raw"
        label="JSON de la propuesta"
        type="textarea"
        :rows="10"
        :error="error"
      />
      <AdminDialogActions>
        <AdminButton @click="emit('close')">Cancelar</AdminButton>
        <AdminButton type="submit" variant="primary">Importar</AdminButton>
      </AdminDialogActions>
    </form>
  </AdminDialog>
</template>
