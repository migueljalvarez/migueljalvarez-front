<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import {
    ACCOUNT_TYPE_OPTIONS,
    buildPaymentPayload,
    PAYMENT_LIMITS,
    paymentFormFrom,
    type PaymentForm,
    type PaymentProfile
  } from '~/utils/admin/paymentProfile'

  definePageMeta({ layout: 'admin' })
  useSeoMeta({ title: 'Datos de cobro | Panel', robots: 'noindex, nofollow' })

  const api = useAdminApi()
  const { status, announce } = useAdminStatus()

  type Loaded = { profile: PaymentProfile | null; error: string }
  const { data, refresh } = await useLazyAsyncData<Loaded>('admin-payment-profile', async () => {
    try {
      return { profile: await api.get<PaymentProfile>('payment-profile'), error: '' }
    } catch (error) {
      return { profile: null, error: toAdminApiError(error).message }
    }
  })

  const profile = computed(() => data.value?.profile ?? null)
  const loading = computed(() => !data.value)
  const loadError = computed(() => data.value?.error ?? '')

  const form = reactive<PaymentForm>({
    bankName: '',
    accountType: '',
    accountNumber: '',
    accountHolder: '',
    phone: ''
  })
  const errors = ref<Partial<Record<keyof PaymentForm, string>>>({})
  const saving = ref(false)
  const formError = ref('')

  watch(
    profile,
    value => {
      if (value) Object.assign(form, paymentFormFrom(value))
      errors.value = {}
    },
    { immediate: true }
  )

  const save = async () => {
    if (!profile.value) return
    const { payload, errors: found } = buildPaymentPayload(profile.value, form)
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
      const updated = await api.put<PaymentProfile>('payment-profile', payload)
      data.value = { profile: updated, error: '' }
      announce('Datos de cobro guardados')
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
      eyebrow="Gestión"
      title="Datos de cobro"
      description="Banco, cuenta y teléfono que irán en tus cuentas de cobro. Son privados: solo los ves tú con tu sesión y no aparecen en el sitio."
    />

    <AdminNotice :message="status" />
    <AdminSkeleton v-if="loading" :rows="3" height-class="h-16" label="Cargando los datos…" />
    <AdminNotice v-else-if="!profile" tone="error" :message="loadError">
      <AdminButton @click="refresh()">Reintentar</AdminButton>
    </AdminNotice>

    <form
      v-else
      class="rounded-2xl border border-brand-border bg-brand-surface-card p-4 md:p-5"
      novalidate
      @submit.prevent="save"
    >
      <div class="grid gap-4 md:grid-cols-2">
        <AdminInput
          id="payment-bank"
          v-model="form.bankName"
          label="Banco"
          :maxlength="PAYMENT_LIMITS.bankName"
          autocomplete="off"
          :error="errors.bankName"
        />
        <AdminInput
          id="payment-type"
          v-model="form.accountType"
          label="Tipo de cuenta"
          type="select"
          :options="ACCOUNT_TYPE_OPTIONS"
          :error="errors.accountType"
        />
        <AdminInput
          id="payment-number"
          v-model="form.accountNumber"
          label="Número de cuenta"
          inputmode="numeric"
          :maxlength="PAYMENT_LIMITS.accountNumber"
          autocomplete="off"
          hint="Solo dígitos, espacios y guiones."
          :error="errors.accountNumber"
        />
        <AdminInput
          id="payment-holder"
          v-model="form.accountHolder"
          label="Titular de la cuenta"
          :maxlength="PAYMENT_LIMITS.accountHolder"
          autocomplete="off"
          :error="errors.accountHolder"
        />
        <AdminInput
          id="payment-phone"
          v-model="form.phone"
          label="Teléfono"
          inputmode="text"
          :maxlength="PAYMENT_LIMITS.phone"
          autocomplete="off"
          hint="Con indicativo, por ejemplo +57 300 000 0000."
          :error="errors.phone"
        />
      </div>

      <AdminNotice tone="error" :message="formError" gap="top" />
      <div class="mt-4 flex justify-end">
        <AdminButton type="submit" variant="primary" :loading="saving" loading-label="Guardando…">
          Guardar datos
        </AdminButton>
      </div>
    </form>
  </div>
</template>
