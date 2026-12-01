<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminDialog from '~/components/admin/AdminDialog.vue'
  import AdminDialogActions from '~/components/admin/AdminDialogActions.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    VOID_REASON_MAX,
    voidReasonSchema,
    type LegalDocumentRecord
  } from '~/utils/admin/legalDocuments'

  // Anular un documento emitido: pide el motivo, que queda registrado junto al consecutivo.
  const props = defineProps<{ document: LegalDocumentRecord | null }>()
  const emit = defineEmits<{ close: []; voided: [consecutive: string] }>()

  const api = useAdminApi()
  const form = useAdminForm(voidReasonSchema, () => ({ reason: '' }))
  const saveError = ref('')
  const isSaving = ref(false)

  watch(
    () => props.document?.id,
    () => {
      form.reset()
      saveError.value = ''
    }
  )

  const close = () => {
    if (!isSaving.value) emit('close')
  }

  const submit = async () => {
    const target = props.document
    if (!target) return
    saveError.value = ''
    const parsed = form.validate()
    if (!parsed) {
      await nextTick()
      document.querySelector<HTMLElement>('dialog[open] [aria-invalid="true"]')?.focus()
      return
    }
    isSaving.value = true
    try {
      await api.post(`legal-documents/${target.id}/void`, parsed)
      emit('voided', target.consecutive ?? target.title)
    } catch (error) {
      saveError.value = toAdminApiError(error).message
    } finally {
      isSaving.value = false
    }
  }
</script>

<template>
  <AdminDialog
    :open="!!props.document"
    :title="`Anular ${props.document?.consecutive ?? ''}`"
    description="El documento se conserva como anulado y su número no se vuelve a usar."
    @close="close"
  >
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <AdminInput
        id="document-void-reason"
        v-model="form.values.reason"
        label="Motivo"
        type="textarea"
        :rows="3"
        required
        counter
        :maxlength="VOID_REASON_MAX"
        :error="form.errors.value.reason"
      />
      <AdminNotice tone="error" :message="saveError" gap="top" />
      <AdminDialogActions>
        <AdminButton :disabled="isSaving" @click="close">Cancelar</AdminButton>
        <AdminButton
          type="submit"
          variant="danger-solid"
          :loading="isSaving"
          loading-label="Anulando…"
        >
          Anular documento
        </AdminButton>
      </AdminDialogActions>
    </form>
  </AdminDialog>
</template>
