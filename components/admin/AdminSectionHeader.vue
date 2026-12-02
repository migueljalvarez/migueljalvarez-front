<script setup lang="ts">
  // Encabezado de una sección dentro de una pantalla del panel (h2): título, una frase y acciones a la derecha.
  // El de la pantalla (h1) es AdminPageHeader.
  defineProps<{
    title: string
    description?: string
  }>()
</script>

<template>
  <header class="mb-4 flex flex-wrap items-start justify-between gap-3">
    <div class="min-w-0">
      <h2 class="text-xl font-semibold leading-tight text-brand-ink">{{ title }}</h2>
      <p v-if="description" class="mt-1 max-w-2xl text-sm leading-6 text-brand-muted">
        {{ description }}
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
