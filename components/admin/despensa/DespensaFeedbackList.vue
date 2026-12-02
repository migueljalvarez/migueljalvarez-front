<script setup lang="ts">
  import AdminBadge from '~/components/admin/AdminBadge.vue'
  import {
    despensaKindLabel,
    despensaKindTone,
    despensaPlatformLabel,
    formatDespensaDate
  } from '~/utils/admin/despensa'
  import type { DespensaFeedbackItem } from '~/utils/despensa'

  // Lista de comentarios, solo lectura. El texto se pinta como texto (nunca como HTML) y conserva los saltos de línea.
  defineProps<{ items: DespensaFeedbackItem[] }>()
</script>

<template>
  <ul class="grid gap-3 xl:grid-cols-2" aria-label="Comentarios">
    <li
      v-for="item in items"
      :key="item.id"
      class="rounded-2xl border border-brand-border bg-brand-surface-card p-4"
    >
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <AdminBadge :tone="despensaKindTone(item.kind)">
          {{ despensaKindLabel(item.kind) }}
        </AdminBadge>
        <time :datetime="item.createdAt" class="text-sm text-brand-muted">
          {{ formatDespensaDate(item.createdAt) }}
        </time>
      </div>
      <p class="mt-2 line-clamp-4 text-sm leading-6 break-words whitespace-pre-wrap text-brand-ink">
        {{ item.message }}
      </p>
      <dl class="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-brand-muted">
        <div class="flex gap-1">
          <dt>Plataforma:</dt>
          <dd class="font-medium text-brand-ink">{{ despensaPlatformLabel(item.platform) }}</dd>
        </div>
        <div class="flex gap-1">
          <dt>Versión:</dt>
          <dd class="font-medium text-brand-ink">{{ item.appVersion ?? 'Sin dato' }}</dd>
        </div>
        <div v-if="item.userRef" class="flex gap-1">
          <dt>Usuario:</dt>
          <dd class="font-medium tabular-nums text-brand-ink">{{ item.userRef }}</dd>
        </div>
      </dl>
    </li>
  </ul>
</template>
