<script setup lang="ts">
  import AdminIconButton from '~/components/admin/AdminIconButton.vue'
  import type { ClientRecord } from '~/utils/admin/projects'

  // Tarjeta de un cliente con su número de proyectos.
  defineProps<{ client: ClientRecord }>()
  const emit = defineEmits<{ edit: []; remove: [] }>()
</script>

<template>
  <article
    class="flex items-start justify-between gap-2 rounded-xl border border-brand-border bg-brand-surface-card p-4"
  >
    <div class="min-w-0">
      <h3 class="truncate text-base font-semibold text-brand-ink">{{ client.name }}</h3>
      <p v-if="client.company" class="truncate text-sm text-brand-muted">{{ client.company }}</p>
      <p v-if="client.email" class="truncate text-xs text-brand-muted">{{ client.email }}</p>
      <p class="mt-1 text-xs text-brand-muted">
        {{ client.projectsCount === 1 ? '1 proyecto' : `${client.projectsCount} proyectos` }}
      </p>
    </div>
    <div class="flex shrink-0 gap-1">
      <AdminIconButton
        icon="mdi:pencil-outline"
        :label="`Editar ${client.name}`"
        @click="emit('edit')"
      />
      <AdminIconButton
        icon="mdi:trash-can-outline"
        tone="danger"
        :label="`Eliminar ${client.name}`"
        @click="emit('remove')"
      />
    </div>
  </article>
</template>
