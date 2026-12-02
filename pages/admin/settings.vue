<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import LegalVersionsSection from '~/components/admin/site/LegalVersionsSection.vue'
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

  /** El valor de por defecto con la forma que tiene en el formulario (texto en los enteros). */
  const defaultFormValue = (record: SiteSettingRecord) =>
    record.type === 'boolean' ? Boolean(record.default) : String(record.default)

  const restore = (record: SiteSettingRecord) => {
    form[record.key] = defaultFormValue(record)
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
      title="Ajustes del sitio"
      description="Plazos, anticipo e interruptores que el sitio muestra en sus textos, sus redes sociales y las versiones de Privacidad y Términos. Se cambian aquí una sola vez."
    />

    <AdminNotice :message="status" />
    <AdminSkeleton v-if="loading" :rows="3" height-class="h-24" label="Cargando los parámetros…" />
    <AdminNotice v-else-if="!isReady" tone="error" :message="loadError">
      <AdminButton @click="refresh()">Reintentar</AdminButton>
    </AdminNotice>

    <form v-else class="space-y-4" novalidate @submit.prevent="save">
      <section
        v-for="group in groups"
        :key="group.title"
        :aria-labelledby="`settings-${group.title}`"
        class="rounded-2xl border border-brand-border bg-brand-surface-card"
      >
        <header class="border-b border-brand-border px-4 py-3 md:px-5">
          <h2 :id="`settings-${group.title}`" class="text-base font-semibold text-brand-ink">
            {{ group.title }}
          </h2>
          <p v-if="group.description" class="mt-0.5 text-xs leading-5 text-brand-muted">
            {{ group.description }}
          </p>
        </header>
        <ul class="divide-y divide-brand-border">
          <li
            v-for="record in group.items"
            :key="record.key"
            class="grid gap-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_13rem] md:items-start md:gap-6 md:px-5"
          >
            <div class="min-w-0">
              <p class="text-sm font-medium text-brand-ink">{{ record.label }}</p>
              <p class="mt-0.5 text-xs leading-5 text-brand-muted">
                {{ record.hint }} Por defecto: {{ defaultText(record) }}.
              </p>
            </div>
            <div class="min-w-0">
              <AdminInput
                :id="`setting-${record.key}`"
                v-model="form[record.key]"
                :label="
                  record.type === 'boolean'
                    ? form[record.key]
                      ? 'Activado'
                      : 'Desactivado'
                    : record.label
                "
                :label-hidden="record.type !== 'boolean'"
                :type="record.type === 'boolean' ? 'checkbox' : 'text'"
                :inputmode="record.type === 'integer' ? 'numeric' : undefined"
                :maxlength="record.type === 'integer' ? 4 : undefined"
                autocomplete="off"
                :error="errors[record.key]"
              />
              <button
                v-if="form[record.key] !== defaultFormValue(record)"
                type="button"
                class="mt-1 min-h-8 rounded px-1 text-xs font-medium text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                :aria-label="`Restablecer ${record.label} a su valor por defecto`"
                @click="restore(record)"
              >
                Restablecer
              </button>
            </div>
          </li>
        </ul>
      </section>

      <AdminNotice tone="error" :message="formError" />
      <div class="flex justify-end">
        <AdminButton type="submit" variant="primary" :loading="saving" loading-label="Guardando…">
          Guardar cambios
        </AdminButton>
      </div>
    </form>

    <SocialLinksSection />
    <LegalVersionsSection />
  </div>
</template>
