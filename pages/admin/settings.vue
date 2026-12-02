<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import PoliciesSection from '~/components/admin/policies/PoliciesSection.vue'
  import SocialLinksSection from '~/components/admin/social/SocialLinksSection.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    buildSettingsPayload,
    defaultText,
    groupSettings,
    settingsFormFrom,
    type SiteSettingRecord,
    type SiteSettingsForm
  } from '~/utils/admin/siteSettings'

  definePageMeta({ layout: 'admin' })
  useSeoMeta({ title: 'Ajustes del sitio | Panel', robots: 'noindex, nofollow' })

  const api = useAdminApi()
  const { status, announce } = useAdminStatus()

  type Loaded = { items: SiteSettingRecord[] | null; error: string }
  const { data, refresh } = await useLazyAsyncData<Loaded>('admin-site-settings', async () => {
    try {
      return { items: await api.get<SiteSettingRecord[]>('site-settings'), error: '' }
    } catch (error) {
      return { items: null, error: toAdminApiError(error).message }
    }
  })

  const records = computed(() => data.value?.items ?? [])
  const loading = computed(() => !data.value)
  const loadError = computed(() => data.value?.error ?? '')
  const isReady = computed(() => !!data.value?.items)
  const groups = computed(() => groupSettings(records.value))

  const form = reactive<SiteSettingsForm>({})
  const errors = ref<Record<string, string>>({})
  const saving = ref(false)
  const formError = ref('')

  const loadForm = () => {
    for (const key of Object.keys(form)) delete form[key]
    Object.assign(form, settingsFormFrom(records.value))
    errors.value = {}
  }
  watch(records, loadForm, { immediate: true })

  const restore = (record: SiteSettingRecord) => {
    form[record.key] = record.type === 'boolean' ? Boolean(record.default) : String(record.default)
    delete errors.value[record.key]
  }

  const save = async () => {
    const { payload, errors: found } = buildSettingsPayload(records.value, form)
    errors.value = found
    formError.value = ''
    if (Object.keys(found).length) {
      formError.value = 'Revisa los campos marcados.'
      return
    }
    if (!Object.keys(payload).length) {
      formError.value = 'No hay cambios para guardar.'
      return
    }
    saving.value = true
    try {
      const updated = await api.patch<SiteSettingRecord[]>('site-settings', payload)
      data.value = { items: updated, error: '' }
      announce('Parámetros guardados')
    } catch (error) {
      formError.value = toAdminApiError(error).message
    } finally {
      saving.value = false
    }
  }
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="Contenido del sitio"
      title="Ajustes del sitio"
      description="Plazos, anticipo e interruptores que el sitio muestra en sus textos, sus redes sociales y tus acuerdos de trabajo. Se cambian aquí una sola vez."
    />

    <AdminNotice :message="status" />
    <AdminSkeleton v-if="loading" :rows="3" height-class="h-24" label="Cargando los parámetros…" />
    <AdminNotice v-else-if="!isReady" tone="error" :message="loadError">
      <AdminButton @click="refresh()">Reintentar</AdminButton>
    </AdminNotice>

    <form v-else class="space-y-6" novalidate @submit.prevent="save">
      <section
        v-for="group in groups"
        :key="group.title"
        :aria-labelledby="`settings-${group.title}`"
        class="rounded-2xl border border-brand-border bg-brand-surface-card p-4 md:p-5"
      >
        <h2 :id="`settings-${group.title}`" class="text-lg font-semibold text-brand-ink">
          {{ group.title }}
        </h2>
        <p v-if="group.description" class="mt-1 text-sm leading-6 text-brand-muted">
          {{ group.description }}
        </p>
        <div class="mt-4 grid gap-4 md:grid-cols-2">
          <div v-for="record in group.items" :key="record.key" class="min-w-0">
            <AdminInput
              :id="`setting-${record.key}`"
              v-model="form[record.key]"
              :label="record.label"
              :type="record.type === 'boolean' ? 'checkbox' : 'text'"
              :inputmode="record.type === 'integer' ? 'numeric' : undefined"
              :maxlength="record.type === 'integer' ? 3 : undefined"
              autocomplete="off"
              :hint="`${record.hint} Por defecto: ${defaultText(record)}.`"
              :error="errors[record.key]"
            />
            <button
              v-if="
                form[record.key] !==
                settingsFormFrom([{ ...record, value: record.default }])[record.key]
              "
              type="button"
              class="mt-1 min-h-11 rounded-lg px-1 text-sm font-medium text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              :aria-label="`Restablecer ${record.label} a su valor por defecto`"
              @click="restore(record)"
            >
              Restablecer
            </button>
          </div>
        </div>
      </section>

      <AdminNotice tone="error" :message="formError" />
      <div class="flex justify-end">
        <AdminButton type="submit" variant="primary" :loading="saving" loading-label="Guardando…">
          Guardar cambios
        </AdminButton>
      </div>
    </form>

    <SocialLinksSection />
    <PoliciesSection />
  </div>
</template>
