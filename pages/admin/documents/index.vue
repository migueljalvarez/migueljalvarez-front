<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminConfirmDialog from '~/components/admin/AdminConfirmDialog.vue'
  import AdminEmptyState from '~/components/admin/AdminEmptyState.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import DocumentCard from '~/components/admin/documents/DocumentCard.vue'
  import DocumentFormDialog from '~/components/admin/documents/DocumentFormDialog.vue'
  import DocumentVoidDialog from '~/components/admin/documents/DocumentVoidDialog.vue'
  import PaymentProfileDialog from '~/components/admin/payment/PaymentProfileDialog.vue'
  import ProjectFormDialog from '~/components/admin/projects/ProjectFormDialog.vue'
  import { projectPrefill } from '~/utils/admin/assessment'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    DOCUMENT_FILTERS,
    documentTypeLabel,
    filterDocuments,
    type DocumentFilter,
    type LegalDocumentRecord
  } from '~/utils/admin/legalDocuments'
  import { listAllAdminPages, type AdminPage } from '~/utils/admin/pagination'
  import type { ClientRecord, ProjectRecord } from '~/utils/admin/projects'

  definePageMeta({ layout: 'admin' })
  useSeoMeta({ title: 'Documentos | Panel', robots: 'noindex, nofollow' })

  const paymentOpen = ref(false)

  const api = useAdminApi()
  const { status, announce } = useAdminStatus()

  // --- Carga (el error viaja dentro de los datos para que SSR y cliente muestren lo mismo).
  type Loaded = {
    documents: LegalDocumentRecord[] | null
    clients: ClientRecord[]
    projects: ProjectRecord[]
    error: string
  }
  const listAll = <T,>(resource: string) =>
    listAllAdminPages<T>(query => api.get<AdminPage<T>>(resource, query))
  const { data, refresh } = await useLazyAsyncData<Loaded>('admin-legal-documents', async () => {
    try {
      const [documents, clients, projects] = await Promise.all([
        listAll<LegalDocumentRecord>('legal-documents'),
        listAll<ClientRecord>('clients'),
        listAll<ProjectRecord>('projects')
      ])
      return { documents, clients, projects, error: '' }
    } catch (error) {
      return { documents: null, clients: [], projects: [], error: toAdminApiError(error).message }
    }
  })
  const documents = computed(() => data.value?.documents ?? [])
  const clients = computed(() => data.value?.clients ?? [])
  const projects = computed(() => data.value?.projects ?? [])
  const isLoading = computed(() => !data.value)
  const isReady = computed(() => !!data.value?.documents)

  const clientNames = computed(() => new Map(clients.value.map(item => [item.id, item.name])))
  const projectNames = computed(() => new Map(projects.value.map(item => [item.id, item.name])))
  const consecutives = computed(
    () => new Map(documents.value.map(item => [item.id, item.consecutive ?? item.title]))
  )

  // --- Filtro por estado
  const selected = ref<DocumentFilter>('all')
  const rows = computed(() => filterDocuments(documents.value, selected.value))

  // --- Crear y editar
  const formOpen = ref(false)
  const editing = ref<LegalDocumentRecord | null>(null)
  const openForm = (document: LegalDocumentRecord | null) => {
    // Un diagnóstico tiene su propio asistente.
    if (document?.docType === 'assessment') {
      return navigateTo({ path: '/admin/documents/assessment', query: { id: document.id } })
    }
    editing.value = document
    formOpen.value = true
  }
  const onSaved = async (created: boolean) => {
    await refresh()
    formOpen.value = false
    announce(created ? 'Borrador creado.' : 'Borrador actualizado.')
  }

  // --- Crear un proyecto desde una propuesta emitida (el formulario se abre con los datos precargados)
  const projectSource = ref<LegalDocumentRecord | null>(null)
  const projectInitial = computed(() => {
    const source = projectSource.value
    if (!source) return null
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
    return { ...projectPrefill(source.payload, today), clientId: source.clientId ?? '' }
  })
  /** Un proyecto del mismo cliente y con el nombre de la propuesta se toma como ya creado. */
  const existingProject = (source: LegalDocumentRecord) => {
    const name = projectPrefill(source.payload, '2000-01-01')?.name
    return projects.value.find(item => item.clientId === source.clientId && item.name === name)
      ?.name
  }
  const onProjectSaved = async () => {
    projectSource.value = null
    await refresh()
    announce('Proyecto creado.')
  }

  // --- Anular
  const toVoid = ref<LegalDocumentRecord | null>(null)
  const onVoided = async (consecutive: string) => {
    await refresh()
    toVoid.value = null
    announce(`${consecutive} quedó anulado.`)
  }

  // --- Emitir y eliminar (ambos piden confirmación)
  const pending = ref<{ action: 'issue' | 'remove'; document: LegalDocumentRecord } | null>(null)
  const isBusy = ref(false)
  const actionError = ref('')
  const ask = (action: 'issue' | 'remove', document: LegalDocumentRecord) => {
    pending.value = { action, document }
    actionError.value = ''
  }
  const closeAction = () => {
    if (!isBusy.value) pending.value = null
  }
  const confirmAction = async () => {
    if (!pending.value) return
    const { action, document } = pending.value
    isBusy.value = true
    actionError.value = ''
    try {
      let message = `Borrador «${document.title}» eliminado.`
      if (action === 'issue') {
        const issued = await api.post<LegalDocumentRecord>(`legal-documents/${document.id}/issue`)
        message = `Documento emitido como ${issued.consecutive}.`
      } else {
        await api.del(`legal-documents/${document.id}`)
      }
      await refresh()
      pending.value = null
      announce(message)
    } catch (error) {
      actionError.value = toAdminApiError(error).message
    } finally {
      isBusy.value = false
    }
  }
</script>

<template>
  <div>
    <AdminPageHeader
      title="Documentos"
      description="Tu expediente privado de contratos, cobros y actas. Un borrador se puede cambiar; al emitirlo recibe un consecutivo y ya solo se puede anular."
    >
      <template #actions>
        <AdminButton @click="paymentOpen = true">
          <Icon name="mdi:bank-outline" size="20" aria-hidden="true" />
          Datos de cobro
        </AdminButton>
        <AdminButton to="/admin/documents/assessment">Nuevo diagnóstico</AdminButton>
        <AdminButton v-if="documents.length" variant="primary" @click="openForm(null)">
          <Icon name="mdi:plus" size="20" aria-hidden="true" />
          Nuevo documento
        </AdminButton>
      </template>
    </AdminPageHeader>

    <AdminNotice tone="success" :message="status" />

    <AdminSkeleton v-if="isLoading" :rows="3" height-class="h-44" label="Cargando documentos…" />

    <AdminNotice v-else-if="!isReady" tone="error" :message="data?.error">
      <AdminButton @click="refresh()">Reintentar</AdminButton>
    </AdminNotice>

    <AdminEmptyState
      v-else-if="!documents.length"
      icon="mdi:file-sign"
      title="Aún no hay documentos"
      description="Crea el primero como borrador. No gasta consecutivo hasta que lo emitas."
    >
      <AdminButton variant="primary" @click="openForm(null)">
        <Icon name="mdi:plus" size="20" aria-hidden="true" />
        Crear el primero
      </AdminButton>
    </AdminEmptyState>

    <template v-else>
      <div class="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
        <button
          v-for="filter in DOCUMENT_FILTERS"
          :key="filter.value"
          type="button"
          class="min-h-11 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          :class="
            selected === filter.value
              ? 'border-brand-accent bg-brand-accent text-brand-white'
              : 'border-brand-border text-brand-ink hover:bg-brand-surface-soft'
          "
          :aria-pressed="selected === filter.value"
          @click="selected = filter.value"
        >
          {{ filter.label }} ({{ filterDocuments(documents, filter.value).length }})
        </button>
      </div>

      <p v-if="!rows.length" class="text-sm text-brand-muted">No hay documentos con este estado.</p>
      <ul v-else class="grid gap-4 xl:grid-cols-2" aria-label="Documentos">
        <li v-for="document in rows" :key="document.id" class="flex">
          <DocumentCard
            :document="document"
            :client-name="clientNames.get(document.clientId ?? '')"
            :project-name="projectNames.get(document.projectId ?? '')"
            :origin-label="consecutives.get(document.parentId ?? '')"
            :project-label="existingProject(document)"
            @project="projectSource = document"
            @edit="openForm(document)"
            @issue="ask('issue', document)"
            @remove="ask('remove', document)"
            @void="toVoid = document"
          />
        </li>
      </ul>
    </template>

    <DocumentFormDialog
      :open="formOpen"
      :document="editing"
      :clients="clients"
      :projects="projects"
      :documents="documents"
      @close="formOpen = false"
      @saved="onSaved"
    />
    <ProjectFormDialog
      :open="!!projectSource"
      :clients="clients"
      :initial="projectInitial"
      @close="projectSource = null"
      @saved="onProjectSaved"
    />
    <DocumentVoidDialog :document="toVoid" @close="toVoid = null" @voided="onVoided" />

    <AdminConfirmDialog
      :open="!!pending"
      :title="pending?.action === 'issue' ? 'Emitir documento' : 'Eliminar borrador'"
      :confirm-label="pending?.action === 'issue' ? 'Emitir documento' : 'Eliminar borrador'"
      :loading-label="pending?.action === 'issue' ? 'Emitiendo…' : 'Eliminando…'"
      :tone="pending?.action === 'issue' ? 'primary' : 'danger'"
      :busy="isBusy"
      :error="actionError"
      @confirm="confirmAction"
      @close="closeAction"
    >
      <p v-if="pending?.action === 'issue'">
        <strong class="font-semibold text-brand-ink">«{{ pending.document.title }}»</strong>
        recibirá el siguiente consecutivo de
        {{ documentTypeLabel(pending.document.docType).toLowerCase() }}. Después no podrás editarlo
        ni eliminarlo, solo anularlo.
      </p>
      <p v-else-if="pending">
        Vas a eliminar
        <strong class="font-semibold text-brand-ink">«{{ pending.document.title }}»</strong>
        . Esta acción no se puede deshacer.
      </p>
    </AdminConfirmDialog>

    <PaymentProfileDialog
      :open="paymentOpen"
      @close="paymentOpen = false"
      @saved="announce('Datos de cobro guardados')"
    />
  </div>
</template>
