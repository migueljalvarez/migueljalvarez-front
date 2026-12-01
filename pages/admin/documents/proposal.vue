<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import ProposalSheet from '~/components/admin/documents/proposal/ProposalSheet.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import type { LegalDocumentRecord } from '~/utils/admin/legalDocuments'
  import { proposalView } from '~/utils/admin/proposal'

  // Sin el menú del panel: lo que se ve aquí es lo que se imprime o se guarda como PDF.
  definePageMeta({ layout: false })

  const api = useAdminApi()
  const { holder } = await useLegalHolder()
  const id = String(useRoute().query.id ?? '')

  type StoredDocument = LegalDocumentRecord & { payload: unknown }
  type Loaded = { document: StoredDocument | null; error: string }
  const { data, refresh } = await useLazyAsyncData<Loaded>(`admin-proposal-${id}`, async () => {
    if (!id) return { document: null, error: 'Falta indicar qué documento mostrar.' }
    try {
      return { document: await api.get<StoredDocument>(`legal-documents/${id}`), error: '' }
    } catch (error) {
      return { document: null, error: toAdminApiError(error).message }
    }
  })
  const proposal = computed(() =>
    data.value?.document?.docType === 'assessment'
      ? proposalView(data.value.document.payload)
      : null
  )

  // El título es el nombre que el navegador propone para el PDF.
  useSeoMeta({
    title: () =>
      proposal.value
        ? `${data.value?.document?.consecutive ?? 'Borrador'} - ${proposal.value.title}`
        : 'Propuesta | Panel',
    robots: 'noindex, nofollow'
  })

  const print = () => window.print()

  // Las reglas de impresión solo viven mientras esta página está abierta.
  const PRINT_CSS =
    '@page { size: A4; margin: 16mm } @media print { html, body { background: var(--color-brand-white) !important } }'
  let printStyle: HTMLStyleElement | null = null
  onMounted(() => {
    printStyle = document.createElement('style')
    printStyle.textContent = PRINT_CSS
    document.head.append(printStyle)
  })
  onBeforeUnmount(() => printStyle?.remove())
</script>

<template>
  <main
    class="min-h-screen bg-brand-surface-soft p-4 md:p-8 print:min-h-0 print:bg-brand-white print:p-0"
  >
    <div class="mx-auto mb-4 flex max-w-3xl flex-wrap justify-between gap-2 print:hidden">
      <AdminButton to="/admin/documents">Volver a Documentos</AdminButton>
      <AdminButton v-if="proposal" variant="primary" @click="print">
        <Icon name="mdi:printer-outline" size="20" aria-hidden="true" />
        Imprimir o guardar PDF
      </AdminButton>
    </div>

    <div class="mx-auto max-w-3xl">
      <AdminSkeleton v-if="!data" :rows="3" height-class="h-32" label="Cargando propuesta…" />
      <AdminNotice v-else-if="!data.document" tone="error" :message="data.error">
        <AdminButton @click="refresh()">Reintentar</AdminButton>
      </AdminNotice>
      <AdminNotice
        v-else-if="!proposal"
        tone="error"
        message="Este documento no tiene una propuesta que mostrar."
      />
      <div
        v-else
        class="rounded-2xl border border-brand-border bg-brand-white p-5 md:p-10 print:rounded-none print:border-0 print:p-0"
      >
        <ProposalSheet :proposal="proposal" :document="data.document" :holder="holder" />
      </div>
    </div>
  </main>
</template>
