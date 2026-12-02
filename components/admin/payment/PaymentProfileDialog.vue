<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminDialog from '~/components/admin/AdminDialog.vue'
  import AdminDialogActions from '~/components/admin/AdminDialogActions.vue'
  import AdminInput from '~/components/admin/AdminInput.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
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

  // Banco, cuenta y teléfono para las cuentas de cobro. Privados: viven en la API y solo se ven con sesión.
  // Se piden al abrir el diálogo, así no pesan en la lista de documentos.
  const props = defineProps<{ open: boolean }>()
  const emit = defineEmits<{ close: []; saved: [] }>()

  const api = useAdminApi()

  const profile = ref<PaymentProfile | null>(null)
  const loading = ref(false)
  const loadError = ref('')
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

  const load = async () => {
    loading.value = true
    loadError.value = ''
    formError.value = ''
    errors.value = {}
    try {
      profile.value = await api.get<PaymentProfile>('payment-profile')
      Object.assign(form, paymentFormFrom(profile.value))
    } catch (error) {
      profile.value = null
      loadError.value = toAdminApiError(error).message
    } finally {
      loading.value = false
    }
  }

  watch(
    () => props.open,
    isOpen => {
      if (isOpen) void load()
    }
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
      emit('close')
      return
    }
    saving.value = true
    try {
      profile.value = await api.put<PaymentProfile>('payment-profile', payload)
      emit('saved')
      emit('close')
    } catch (error) {
      formError.value = toAdminApiError(error).message
    } finally {
      saving.value = false
    }
  }
</script>

<template>
  <AdminDialog
    :open="open"
    title="Datos de cobro"
    description="Banco, cuenta y teléfono que irán en tus cuentas de cobro. Son privados: solo los ves tú con tu sesión y no aparecen en el sitio."
    size="lg"
    @close="emit('close')"
  >
    <AdminSkeleton v-if="loading" :rows="3" height-class="h-16" label="Cargando los datos…" />
    <AdminNotice v-else-if="!profile" tone="error" :message="loadError">
      <AdminButton @click="load()">Reintentar</AdminButton>
    </AdminNotice>

    <form v-else novalidate @submit.prevent="save">
      <div class="grid gap-4 sm:grid-cols-2">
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
          :maxlength="PAYMENT_LIMITS.phone"
          autocomplete="off"
          hint="Con indicativo, por ejemplo +57 300 000 0000."
          :error="errors.phone"
        />
      </div>
      <AdminNotice tone="error" :message="formError" gap="top" />
      <AdminDialogActions class="mt-4">
        <AdminButton :disabled="saving" @click="emit('close')">Cancelar</AdminButton>
        <AdminButton type="submit" variant="primary" :loading="saving" loading-label="Guardando…">
          Guardar datos
        </AdminButton>
      </AdminDialogActions>
    </form>
  </AdminDialog>
</template>
