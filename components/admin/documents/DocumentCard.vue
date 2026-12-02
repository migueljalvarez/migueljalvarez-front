<script setup lang="ts">
  import AdminBadge from '~/components/admin/AdminBadge.vue'
  import AdminButton from '~/components/admin/AdminButton.vue'
  import {
    DOCUMENT_STATUS_META,
    documentTypeLabel,
    formatDocumentDate,
    type LegalDocumentRecord
  } from '~/utils/admin/legalDocuments'

  // Un documento del expediente. Las acciones dependen del estado: lo emitido solo se puede anular.
  const props = defineProps<{
    document: LegalDocumentRecord
    clientName?: string
    projectName?: string
    /** Consecutivo del documento de origen. */
    originLabel?: string
    /** Nombre del proyecto que ya nació de esta propuesta, si existe. */
    projectLabel?: string
  }>()
  defineEmits<{ edit: []; issue: []; remove: []; void: []; project: [] }>()

  const status = computed(() => DOCUMENT_STATUS_META[props.document.status])
  const links = computed(() =>
    [
      props.clientName,
      props.projectName,
      props.originLabel && `Origen: ${props.originLabel}`,
      props.projectLabel && `Proyecto: ${props.projectLabel}`
    ]
      .filter(Boolean)
      .join(' · ')
  )
  const name = computed(() => props.document.consecutive ?? props.document.title)
</script>

<template>
  <article
    class="flex w-full min-w-0 flex-col rounded-2xl border border-brand-border bg-brand-surface-card p-4"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <h2 class="text-base font-semibold break-words text-brand-ink">{{ document.title }}</h2>
        <p class="mt-1 text-xs tabular-nums text-brand-muted">
          {{ documentTypeLabel(document.docType) }}
          <template v-if="document.consecutive">· {{ document.consecutive }}</template>
        </p>
      </div>
      <AdminBadge :tone="status.tone" :icon="status.icon">{{ status.label }}</AdminBadge>
    </div>

    <p v-if="links" class="mt-2 text-sm break-words text-brand-ink">{{ links }}</p>
    <p class="mt-1 text-xs leading-5 text-brand-muted">
      <template v-if="document.voidedAt">
        Anulado el {{ formatDocumentDate(document.voidedAt) }}: {{ document.voidReason }}
      </template>
      <template v-else-if="document.issuedAt">
        Emitido el {{ formatDocumentDate(document.issuedAt) }}
      </template>
      <template v-else>Creado el {{ formatDocumentDate(document.createdAt) }}</template>
    </p>

    <div
      v-if="document.status !== 'voided' || document.docType === 'assessment'"
      class="mt-auto flex flex-wrap justify-end gap-2 pt-3"
    >
      <AdminButton
        v-if="
          document.docType === 'assessment' &&
          document.status === 'issued' &&
          document.clientId &&
          !projectLabel
        "
        :aria-label="`Crear proyecto desde ${name}`"
        @click="$emit('project')"
      >
        Crear proyecto
      </AdminButton>
      <AdminButton
        v-if="document.docType === 'assessment'"
        :to="`/admin/documents/proposal?id=${document.id}`"
        :aria-label="`Ver la propuesta ${name}`"
      >
        Ver propuesta
      </AdminButton>
      <template v-if="document.status === 'draft'">
        <AdminButton variant="danger" :aria-label="`Eliminar ${name}`" @click="$emit('remove')">
          Eliminar
        </AdminButton>
        <AdminButton :aria-label="`Editar ${name}`" @click="$emit('edit')">Editar</AdminButton>
        <AdminButton :aria-label="`Emitir ${name}`" @click="$emit('issue')">Emitir</AdminButton>
      </template>
      <AdminButton
        v-else-if="document.status === 'issued'"
        variant="danger"
        :aria-label="`Anular ${name}`"
        @click="$emit('void')"
      >
        Anular
      </AdminButton>
    </div>
  </article>
</template>
