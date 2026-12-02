<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminConfirmDialog from '~/components/admin/AdminConfirmDialog.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import AssessmentClientStep from '~/components/admin/documents/assessment/AssessmentClientStep.vue'
  import AssessmentImportDialog from '~/components/admin/documents/assessment/AssessmentImportDialog.vue'
  import AssessmentModulesStep from '~/components/admin/documents/assessment/AssessmentModulesStep.vue'
  import AssessmentReviewStep from '~/components/admin/documents/assessment/AssessmentReviewStep.vue'
  import AssessmentTermsStep from '~/components/admin/documents/assessment/AssessmentTermsStep.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    ASSESSMENT_STEPS,
    assessmentPayloadSchema,
    buildPayload,
    emptyAssessment,
    formFromPayload,
    payloadLimitError,
    stepErrors,
    type AssessmentForm
  } from '~/utils/admin/assessment'
  import { NO_LINK, type LegalDocumentRecord } from '~/utils/admin/legalDocuments'
  import { listAllAdminPages, type AdminPage } from '~/utils/admin/pagination'
  import type { ClientRecord } from '~/utils/admin/projects'
  import type { RateRecord } from '~/utils/admin/rates'
  import type { TrmRecord } from '~/utils/admin/team'

  definePageMeta({ layout: 'admin', crumb: 'Diagnóstico y propuesta' })
  useSeoMeta({ title: 'Diagnóstico | Panel', robots: 'noindex, nofollow' })

  const api = useAdminApi()
  const route = useRoute()
  const router = useRouter()
  const { status, announce } = useAdminStatus()
  const documentId = ref(String(route.query.id ?? ''))

  type StoredDocument = LegalDocumentRecord & { payload: unknown }
  type Loaded = {
    ready: boolean
    document: StoredDocument | null
    clients: ClientRecord[]
    rates: RateRecord[]
    trm: number
    error: string
  }
  const listAll = <T,>(resource: string) =>
    listAllAdminPages<T>(query => api.get<AdminPage<T>>(resource, query))
  const { data, refresh } = await useLazyAsyncData<Loaded>(
    `admin-assessment-${documentId.value || 'new'}`,
    async () => {
      const empty = { document: null, clients: [], rates: [], trm: 0 }
      try {
        const [document, clients, rates, trm] = await Promise.all([
          documentId.value ? api.get<StoredDocument>(`legal-documents/${documentId.value}`) : null,
          listAll<ClientRecord>('clients'),
          listAll<RateRecord>('rates'),
          // Sin TRM registrada la API responde 404: se escribe a mano.
          api.get<TrmRecord>('trm').catch(() => null)
        ])
        return {
          ready: true,
          document,
          clients,
          rates,
          trm: trm?.copPerUsd ?? 0,
          error: ''
        }
      } catch (error) {
        return { ...empty, ready: false, error: toAdminApiError(error).message }
      }
    }
  )

  const form = ref<AssessmentForm>(emptyAssessment())
  const clientId = ref(NO_LINK)
  const savedSnapshot = ref('')
  const snapshot = () => JSON.stringify([form.value, clientId.value])
  const isDirty = computed(() => !!savedSnapshot.value && snapshot() !== savedSnapshot.value)
  const isLocked = computed(() => !!data.value?.document && data.value.document.status !== 'draft')
  const isUnreadable = ref(false)

  // El formulario se llena una sola vez, cuando llegan los datos.
  watch(
    data,
    loaded => {
      if (!loaded?.ready || savedSnapshot.value) return
      if (loaded.document) {
        const parsed = assessmentPayloadSchema.safeParse(loaded.document.payload)
        isUnreadable.value = !parsed.success
        if (parsed.success) form.value = formFromPayload(parsed.data)
        clientId.value = loaded.document.clientId ?? NO_LINK
      } else if (loaded.trm) {
        form.value.trm = String(loaded.trm)
      }
      savedSnapshot.value = snapshot()
    },
    { immediate: true }
  )

  // --- Pasos
  const step = ref(0)
  const errors = ref<Record<string, string>>({})
  const focusError = async () => {
    await nextTick()
    document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus()
  }
  /** Avanzar valida los pasos intermedios; retroceder siempre se puede. */
  const goTo = async (target: number) => {
    for (let index = step.value; index < target; index += 1) {
      const found = stepErrors(form.value, index)
      if (Object.keys(found).length) {
        step.value = index
        errors.value = found
        return focusError()
      }
    }
    errors.value = {}
    step.value = target
    window.scrollTo({ top: 0 })
  }

  // --- Importar
  const importOpen = ref(false)
  const pendingImport = ref<AssessmentForm | null>(null)
  const onImported = (imported: AssessmentForm) => {
    // Con cambios sin guardar se pide confirmación y el diálogo de importar sigue abierto.
    if (isDirty.value) {
      pendingImport.value = imported
      return
    }
    applyImport(imported)
  }
  const applyImport = (imported: AssessmentForm) => {
    pendingImport.value = null
    form.value = { ...imported, trm: imported.trm || String(data.value?.trm || '') }
    clientId.value = NO_LINK
    importOpen.value = false
    step.value = 0
    errors.value = {}
    announce('JSON importado. Revisa cada paso antes de guardar.')
  }

  // --- Guardar como borrador
  const isSaving = ref(false)
  const saveError = ref('')
  const save = async () => {
    saveError.value = ''
    for (const index of [0, 1, 2]) {
      const found = stepErrors(form.value, index)
      if (Object.keys(found).length) {
        step.value = index
        errors.value = found
        return focusError()
      }
    }
    const limitError = payloadLimitError(form.value)
    if (limitError) {
      saveError.value = limitError
      return
    }
    isSaving.value = true
    const body = {
      title: `Diagnóstico · ${form.value.title.trim()}`.slice(0, 200),
      clientId: clientId.value === NO_LINK ? null : clientId.value,
      payload: buildPayload(form.value)
    }
    try {
      if (documentId.value) await api.patch(`legal-documents/${documentId.value}`, body)
      else {
        const created = await api.post<LegalDocumentRecord>('legal-documents', {
          docType: 'assessment',
          ...body
        })
        documentId.value = created.id
        await router.replace({ query: { id: created.id } })
      }
      savedSnapshot.value = snapshot()
      announce('Borrador guardado.')
    } catch (error) {
      saveError.value = toAdminApiError(error).message
    } finally {
      isSaving.value = false
    }
  }

  // --- No perder lo escrito sin guardar
  onBeforeRouteLeave(
    () => !isDirty.value || window.confirm('Hay cambios sin guardar. ¿Salir de todos modos?')
  )
  const warnUnload = (event: BeforeUnloadEvent) => {
    if (isDirty.value) event.preventDefault()
  }
  onMounted(() => window.addEventListener('beforeunload', warnUnload))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', warnUnload))
</script>

<template>
  <div class="max-w-3xl">
    <AdminPageHeader
      eyebrow="Gestión"
      title="Diagnóstico y propuesta"
      description="Arma la propuesta por pasos y guárdala como borrador. Se emite desde Documentos."
    >
      <template #actions>
        <AdminButton
          v-if="documentId && !isDirty"
          :to="`/admin/documents/proposal?id=${documentId}`"
        >
          Ver propuesta
        </AdminButton>
        <AdminButton v-if="data?.ready && !isLocked" @click="importOpen = true">
          Importar JSON
        </AdminButton>
      </template>
    </AdminPageHeader>

    <AdminNotice tone="success" :message="status" />

    <AdminSkeleton v-if="!data" :rows="3" height-class="h-32" label="Cargando propuesta…" />

    <AdminNotice v-else-if="!data.ready" tone="error" :message="data.error">
      <AdminButton @click="refresh()">Reintentar</AdminButton>
    </AdminNotice>

    <AdminNotice
      v-else-if="isLocked || isUnreadable"
      tone="error"
      :message="
        isLocked
          ? 'Esta propuesta ya fue emitida y no se puede cambiar.'
          : 'El contenido de este borrador no se puede leer con el asistente.'
      "
    >
      <AdminButton to="/admin/documents">Ir a Documentos</AdminButton>
    </AdminNotice>

    <template v-else>
      <ol class="mb-6 flex flex-wrap gap-2" aria-label="Pasos">
        <li v-for="(label, index) in ASSESSMENT_STEPS" :key="label">
          <button
            type="button"
            class="min-h-11 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            :class="
              step === index
                ? 'border-brand-accent bg-brand-accent text-brand-white'
                : 'border-brand-border text-brand-ink hover:bg-brand-surface-soft'
            "
            :aria-current="step === index ? 'step' : undefined"
            @click="goTo(index)"
          >
            {{ index + 1 }}. {{ label }}
          </button>
        </li>
      </ol>

      <form novalidate @submit.prevent="step < 3 ? goTo(step + 1) : save()">
        <AssessmentClientStep
          v-if="step === 0"
          v-model="form"
          v-model:client-id="clientId"
          :clients="data.clients"
          :errors="errors"
        />
        <AssessmentModulesStep v-else-if="step === 1" v-model="form" :errors="errors" />
        <AssessmentTermsStep
          v-else-if="step === 2"
          v-model="form"
          :errors="errors"
          :rates="data.rates"
        />
        <AssessmentReviewStep v-else :form="form" />

        <AdminNotice tone="error" :message="saveError" gap="top" />
        <div class="mt-6 flex flex-wrap justify-end gap-2">
          <AdminButton v-if="step > 0" @click="goTo(step - 1)">Anterior</AdminButton>
          <AdminButton
            v-if="step < 3 && documentId"
            :loading="isSaving"
            loading-label="Guardando…"
            @click="save"
          >
            Guardar borrador
          </AdminButton>
          <AdminButton v-if="step < 3" type="submit" variant="primary">Siguiente</AdminButton>
          <AdminButton
            v-else
            type="submit"
            variant="primary"
            :loading="isSaving"
            loading-label="Guardando…"
          >
            Guardar borrador
          </AdminButton>
        </div>
      </form>
    </template>

    <AdminConfirmDialog
      :open="!!pendingImport"
      title="Reemplazar lo escrito"
      confirm-label="Reemplazar"
      @confirm="pendingImport && applyImport(pendingImport)"
      @close="pendingImport = null"
    >
      <p>El JSON importado reemplaza todo lo que escribiste y no se puede deshacer.</p>
    </AdminConfirmDialog>
    <AssessmentImportDialog :open="importOpen" @close="importOpen = false" @imported="onImported" />
  </div>
</template>
