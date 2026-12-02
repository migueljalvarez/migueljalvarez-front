<script setup lang="ts">
  // Sección del editor: tarjeta con su propio encabezado (h2) y, opcional, una frase que orienta.
  // `collapsible` la deja plegable (nativo `<details>`): empieza abierta o cerrada según `startOpen`, se abre sola
  // si `forceOpen` (p. ej. tiene un error) y cuando el índice de secciones lleva a ella.
  const props = withDefaults(
    defineProps<{
      id: string
      title: string
      description?: string
      tone?: 'default' | 'danger'
      /** `false` deja la sección en media columna (solo desde 1536 px); por defecto ocupa todo el ancho. */
      wide?: boolean
      collapsible?: boolean
      startOpen?: boolean
      forceOpen?: boolean
    }>(),
    { wide: true, startOpen: true }
  )

  const isOpen = ref(!props.collapsible || props.startOpen)
  watch(
    () => props.forceOpen,
    force => {
      if (force) isOpen.value = true
    },
    { immediate: true }
  )

  const onOpenRequest = (event: Event) => {
    if ((event as CustomEvent<string>).detail === props.id) isOpen.value = true
  }
  onMounted(() => window.addEventListener('admin-section-open', onOpenRequest))
  onBeforeUnmount(() => window.removeEventListener('admin-section-open', onOpenRequest))
</script>

<template>
  <section
    :id="id"
    :aria-labelledby="`${id}-title`"
    class="scroll-mt-6 rounded-2xl border bg-brand-surface-card p-4 md:p-5"
    :class="[
      tone === 'danger' ? 'border-brand-error-border' : 'border-brand-border',
      wide ? '2xl:col-span-2' : ''
    ]"
  >
    <details
      v-if="collapsible"
      :open="isOpen"
      @toggle="isOpen = ($event.target as HTMLDetailsElement).open"
    >
      <summary
        class="-m-1 flex min-h-11 cursor-pointer list-none items-start justify-between gap-3 rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue [&::-webkit-details-marker]:hidden"
      >
        <span class="min-w-0">
          <h2
            :id="`${id}-title`"
            tabindex="-1"
            class="text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
            :class="tone === 'danger' ? 'text-brand-error-text' : 'text-brand-ink'"
          >
            {{ title }}
          </h2>
          <span
            v-if="description"
            class="mt-1 block max-w-2xl text-sm leading-6 font-normal text-brand-muted"
          >
            {{ description }}
          </span>
        </span>
        <Icon
          name="mdi:chevron-down"
          size="22"
          class="mt-1 shrink-0 text-brand-muted transition-transform motion-reduce:transition-none"
          :class="isOpen ? 'rotate-180' : ''"
          aria-hidden="true"
        />
      </summary>
      <div class="mt-4">
        <slot />
      </div>
    </details>

    <template v-else>
      <h2
        :id="`${id}-title`"
        tabindex="-1"
        class="text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
        :class="tone === 'danger' ? 'text-brand-error-text' : 'text-brand-ink'"
      >
        {{ title }}
      </h2>
      <p v-if="description" class="mt-1 max-w-2xl text-sm leading-6 text-brand-muted">
        {{ description }}
      </p>
      <div class="mt-4">
        <slot />
      </div>
    </template>
  </section>
</template>
