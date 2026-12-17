<script setup lang="ts">
  import AdminInput from '~/components/admin/AdminInput.vue'
  import { toggleBold } from '~/utils/richText'

  // Área de texto con negrita `**así**`: botón «B» y Ctrl/Cmd+B sobre la selección. El valor guardado es
  // texto plano (con los asteriscos), así que el contador cuenta lo mismo que valida la API.
  const props = defineProps<{
    id: string
    label: string
    modelValue: string
    rows?: number
    maxlength?: number
    required?: boolean
    hint?: string
    error?: string
  }>()
  const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

  const root = ref<HTMLElement | null>(null)
  const hintText = computed(() =>
    [props.hint, 'Usa **así** para poner en negrita.'].filter(Boolean).join(' ')
  )

  const applyBold = async () => {
    const area = root.value?.querySelector<HTMLTextAreaElement>(`#${props.id}`)
    if (!area) return
    const edit = toggleBold(props.modelValue, area.selectionStart, area.selectionEnd)
    emit('update:modelValue', edit.value)
    await nextTick()
    area.focus()
    area.setSelectionRange(edit.start, edit.end)
  }

  const onKeydown = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'b') {
      event.preventDefault()
      void applyBold()
    }
  }
</script>

<template>
  <div ref="root" class="space-y-1" @keydown="onKeydown">
    <div class="flex justify-end">
      <button
        type="button"
        aria-label="Negrita"
        title="Negrita (Ctrl+B)"
        class="inline-flex size-11 items-center justify-center rounded-lg border border-brand-border text-base font-bold text-brand-ink transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue motion-reduce:transition-none"
        @click="applyBold"
      >
        <span aria-hidden="true">B</span>
      </button>
    </div>
    <AdminInput
      :id="id"
      :model-value="modelValue"
      type="textarea"
      :rows="rows"
      :label="label"
      :required="required"
      counter
      :maxlength="maxlength"
      :hint="hintText"
      :error="error"
      @update:model-value="emit('update:modelValue', String($event))"
    />
  </div>
</template>
