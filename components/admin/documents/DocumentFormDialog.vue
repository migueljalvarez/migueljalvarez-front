<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminDialog from '~/components/admin/AdminDialog.vue'
  import AdminDialogActions from '~/components/admin/AdminDialogActions.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    DOCUMENT_TITLE_MAX,
    DOCUMENT_TYPES,
    NO_LINK,
    documentFormDefaults,
    documentFormSchema,
    parentOptions,
    documentTypeLabel,
    type LegalDocumentRecord
  } from '~/utils/admin/legalDocuments'
  import type { ClientRecord, ProjectRecord } from '~/utils/admin/projects'

  // Alta o edición de un borrador. El tipo no cambia después: define el consecutivo.
  const props = defineProps<{
    open: boolean
    document?: LegalDocumentRecord | null
    clients: ClientRecord[]
    projects: ProjectRecord[]
    /** Todos los documentos, para elegir el de origen entre los emitidos. */
    documents: LegalDocumentRecord[]
  }>()
  const emit = defineEmits<{ close: []; saved: [created: boolean] }>()

  const api = useAdminApi()
  const form = useAdminForm(documentFormSchema, () => documentFormDefaults(props.document ?? null))
  const saveError = ref('')
  const isSaving = ref(false)

  watch(
    () => props.open,
    open => {
      if (!open) return
      form.reset()
      saveError.value = ''
    },
    { immediate: true }
  )

  // El diagnóstico se crea desde su asistente.
  const typeOptions = DOCUMENT_TYPES.filter(type => type.value !== 'assessment').map(type => ({
    value: type.value,
    label: type.label
  }))
  const clientOptions = computed(() => [
    { value: NO_LINK, label: 'Sin cliente' },
    ...props.clients.map(client => ({ value: client.id, label: client.name }))
  ])
  const originOptions = computed(() => [
    { value: NO_LINK, label: 'Sin origen' },
    ...parentOptions(props.documents, props.document?.id)
  ])
  const projectOptions = computed(() => [
    { value: NO_LINK, label: 'Sin proyecto' },
    ...props.projects
      .filter(
        project => form.values.clientId === NO_LINK || project.clientId === form.values.clientId
      )
      .map(project => ({ value: project.id, label: project.name }))
  ])
  // Si el proyecto elegido no es del cliente elegido, se quita.
  watch(
    () => form.values.clientId,
    () => {
      if (!projectOptions.value.some(option => option.value === form.values.projectId)) {
        form.values.projectId = NO_LINK
      }
    }
  )

  const close = () => {
    if (!isSaving.value) emit('close')
  }

  const submit = async () => {
    saveError.value = ''
    const parsed = form.validate()
    if (!parsed) {
      await nextTick()
      document.querySelector<HTMLElement>('dialog[open] [aria-invalid="true"]')?.focus()
      return
    }
    isSaving.value = true
    try {
      const { docType, ...changes } = parsed
      if (props.document) await api.patch(`legal-documents/${props.document.id}`, changes)
      else await api.post('legal-documents', { docType, ...changes })
      emit('saved', !props.document)
    } catch (error) {
      saveError.value = toAdminApiError(error).message
    } finally {
      isSaving.value = false
    }
  }
</script>

<template>
  <AdminDialog
    :open="open"
    :title="props.document ? 'Editar borrador' : 'Nuevo documento'"
    description="Se guarda como borrador. El consecutivo se asigna solo al emitirlo."
    @close="close"
  >
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <p v-if="props.document" class="text-sm text-brand-ink">
        <span class="font-medium">Tipo:</span>
        {{ documentTypeLabel(props.document.docType) }}
      </p>
      <AdminInput
        v-else
        id="document-type"
        v-model="form.values.docType"
        label="Tipo de documento"
        type="select"
        :options="typeOptions"
        required
        :error="form.errors.value.docType"
      />
      <AdminInput
        id="document-title"
        v-model="form.values.title"
        label="Nombre"
        required
        :maxlength="DOCUMENT_TITLE_MAX"
        autocomplete="off"
        hint="Para reconocerlo en la lista, p. ej. «Anticipo del sitio web»."
        :error="form.errors.value.title"
      />
      <AdminInput
        id="document-client"
        v-model="form.values.clientId"
        label="Cliente"
        type="select"
        :options="clientOptions"
        :error="form.errors.value.clientId"
      />
      <AdminInput
        id="document-project"
        v-model="form.values.projectId"
        label="Proyecto"
        type="select"
        :options="projectOptions"
        :error="form.errors.value.projectId"
      />
      <AdminInput
        id="document-origin"
        v-model="form.values.parentId"
        label="Documento de origen"
        type="select"
        :options="originOptions"
        hint="Solo los emitidos. Para un contrato, la propuesta; para un cobro, el contrato."
        :error="form.errors.value.parentId"
      />
      <AdminNotice tone="error" :message="saveError" gap="top" />
      <AdminDialogActions>
        <AdminButton :disabled="isSaving" @click="close">Cancelar</AdminButton>
        <AdminButton type="submit" variant="primary" :loading="isSaving" loading-label="Guardando…">
          {{ props.document ? 'Guardar cambios' : 'Crear borrador' }}
        </AdminButton>
      </AdminDialogActions>
    </form>
  </AdminDialog>
</template>
