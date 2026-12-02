<script setup lang="ts">
  // Sección del editor: tarjeta con su propio encabezado (h2) y, opcional, una frase que orienta.
  withDefaults(
    defineProps<{
      id: string
      title: string
      description?: string
      tone?: 'default' | 'danger'
      /** `false` deja la sección en media columna (solo desde 1536 px); por defecto ocupa todo el ancho. */
      wide?: boolean
    }>(),
    { wide: true }
  )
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
  </section>
</template>
