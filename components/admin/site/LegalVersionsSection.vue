<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminConfirmDialog from '~/components/admin/AdminConfirmDialog.vue'
  import AdminDialog from '~/components/admin/AdminDialog.vue'
  import AdminDialogActions from '~/components/admin/AdminDialogActions.vue'
  import AdminIconButton from '~/components/admin/AdminIconButton.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminSectionHeader from '~/components/admin/AdminSectionHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    buildLegalVersionPayload,
    emptyLegalVersionForm,
    groupLegalVersions,
    LEGAL_NOTE_MAX,
    LEGAL_PAGE_OPTIONS,
    type LegalVersionForm,
    type LegalVersionRecord
  } from '~/utils/admin/legalVersions'
  import { formatLegalDate } from '~/utils/legalVersions'

  // Historial de cambios de Privacidad y Términos: el sitio muestra la fecha de la última versión como «Última
  // actualización» y esta lista al final de cada página. La nota es pública: sin datos personales.
  const api = useAdminApi()
  const { status, announce } = useAdminStatus()

  type Loaded = { items: LegalVersionRecord[] | null; error: string }
  const { data, refresh } = await useLazyAsyncData<Loaded>('admin-legal-versions', async () => {
    try {
      return { items: await api.get<LegalVersionRecord[]>('legal-versions'), error: '' }
    } catch (error) {
      return { items: null, error: toAdminApiError(error).message }
    }
  })
  const records = computed(() => data.value?.items ?? [])
  const loading = computed(() => !data.value)
  const isReady = computed(() => !!data.value?.items)
  const groups = computed(() => groupLegalVersions(records.value))

  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
  const dialogOpen = ref(false)
  const form = reactive<LegalVersionForm>(emptyLegalVersionForm(today()))
  const errors = ref<Partial<Record<keyof LegalVersionForm, string>>>({})
  const formError = ref('')
  const saving = ref(false)

  const openForm = () => {
    Object.assign(form, emptyLegalVersionForm(today()))
    errors.value = {}
    formError.value = ''
    dialogOpen.value = true
  }

  const save = async () => {
    const result = buildLegalVersionPayload(form)
    if ('errors' in result) {
      errors.value = result.errors
      formError.value = 'Revisa los campos marcados.'
      return
    }
    errors.value = {}
    formError.value = ''
    saving.value = true
    try {
      await api.post('legal-versions', result.payload)
      dialogOpen.value = false
      await refresh()
      announce('Versión anotada')
    } catch (error) {
      formError.value = toAdminApiError(error).message
    } finally {
      saving.value = false
    }
  }

  const removal = reactive({
    open: false,
    item: null as LegalVersionRecord | null,
    busy: false,
    error: ''
  })
  const remove = async () => {
    if (!removal.item) return
    removal.busy = true
    removal.error = ''
    try {
      await api.del(`legal-versions/${removal.item.id}`)
      removal.open = false
      await refresh()
      announce('Versión eliminada')
    } catch (error) {
      removal.error = toAdminApiError(error).message
    } finally {
      removal.busy = false
    }
  }
</script>

<template>
  <section id="versiones-legales" class="mt-10 scroll-mt-6" aria-labelledby="legal-versions-title">
    <AdminSectionHeader
      title="Versiones de Privacidad y Términos"
      description="Cada vez que cambies uno de los dos textos, anota aquí la fecha y qué cambió. El sitio muestra la última como «Última actualización» y el historial al final de la página."
    >
      <template #actions>
        <AdminButton variant="primary" @click="openForm">
          <Icon name="mdi:plus" size="20" aria-hidden="true" />
          Anotar una versión
        </AdminButton>
      </template>
    </AdminSectionHeader>

    <AdminNotice tone="success" :message="status" />
    <AdminSkeleton v-if="loading" :rows="2" height-class="h-16" label="Cargando las versiones…" />
    <AdminNotice v-else-if="!isReady" tone="error" :message="data?.error ?? ''">
      <AdminButton @click="refresh()">Reintentar</AdminButton>
    </AdminNotice>

    <div v-else class="grid gap-4 md:grid-cols-2">
      <div
        v-for="group in groups"
        :key="group.page"
        class="rounded-2xl border border-brand-border bg-brand-surface-card"
      >
        <h3 class="border-b border-brand-border px-4 py-3 text-base font-semibold text-brand-ink">
          {{ group.label }}
        </h3>
        <p v-if="!group.items.length" class="px-4 py-3 text-sm text-brand-muted">
          Sin versiones anotadas: el sitio muestra la fecha fija del código.
        </p>
        <ul v-else class="divide-y divide-brand-border">
          <li v-for="item in group.items" :key="item.id" class="flex items-start gap-2 px-4 py-3">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-brand-ink">{{ formatLegalDate(item.date) }}</p>
              <p class="mt-0.5 text-sm leading-6 text-brand-muted">{{ item.note }}</p>
            </div>
            <AdminIconButton
              icon="mdi:trash-can-outline"
              tone="danger"
              :label="`Eliminar la versión del ${formatLegalDate(item.date)} de ${group.label}`"
              @click="Object.assign(removal, { open: true, item, error: '' })"
            />
          </li>
        </ul>
      </div>
    </div>

    <AdminDialog
      :open="dialogOpen"
      title="Anotar una versión"
      description="La nota es pública: escribe en una frase qué cambió, sin datos personales."
      @close="dialogOpen = false"
    >
      <form novalidate @submit.prevent="save">
        <div class="space-y-4">
          <AdminInput
            id="legal-version-page"
            v-model="form.page"
            label="Página"
            type="select"
            :options="LEGAL_PAGE_OPTIONS"
            :error="errors.page"
          />
          <AdminInput
            id="legal-version-date"
            v-model="form.versionDate"
            label="Fecha del cambio"
            type="date"
            :error="errors.versionDate"
          />
          <AdminInput
            id="legal-version-note"
            v-model="form.note"
            label="Qué cambió"
            type="textarea"
            :rows="3"
            counter
            :maxlength="LEGAL_NOTE_MAX"
            :error="errors.note"
          />
        </div>
        <AdminNotice tone="error" :message="formError" gap="top" />
        <AdminDialogActions class="mt-4">
          <AdminButton :disabled="saving" @click="dialogOpen = false">Cancelar</AdminButton>
          <AdminButton type="submit" variant="primary" :loading="saving" loading-label="Guardando…">
            Anotar versión
          </AdminButton>
        </AdminDialogActions>
      </form>
    </AdminDialog>

    <AdminConfirmDialog
      :open="removal.open"
      title="Eliminar versión"
      confirm-label="Eliminar versión"
      loading-label="Eliminando…"
      :busy="removal.busy"
      :error="removal.error"
      @confirm="remove"
      @close="removal.open = false"
    >
      <p v-if="removal.item">
        Vas a eliminar la versión del
        <strong class="font-semibold text-brand-ink">
          {{ formatLegalDate(removal.item.date) }}
        </strong>
        de la lista que ve el público. Esta acción no se puede deshacer.
      </p>
    </AdminConfirmDialog>
  </section>
</template>
