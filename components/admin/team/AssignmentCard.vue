<script setup lang="ts">
  import AdminIconButton from '~/components/admin/AdminIconButton.vue'
  import AdminHoursProgress from '~/components/admin/AdminHoursProgress.vue'
  import type { AssignmentRecord } from '~/utils/admin/team'

  // Asignación de un colaborador a un proyecto: horas usadas frente a las pactadas (el exceso se avisa).
  defineProps<{ assignment: AssignmentRecord; memberName: string; projectName: string }>()
  const emit = defineEmits<{ edit: []; remove: [] }>()
</script>

<template>
  <article class="rounded-xl border border-brand-border bg-brand-surface-card p-4">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <h3 class="truncate text-base font-semibold text-brand-ink">{{ memberName }}</h3>
        <p class="truncate text-sm text-brand-muted">{{ projectName }}</p>
      </div>
      <div class="flex shrink-0 gap-1">
        <AdminIconButton
          icon="mdi:pencil-outline"
          :label="`Editar las horas pactadas de ${memberName} en ${projectName}`"
          @click="emit('edit')"
        />
        <AdminIconButton
          icon="mdi:trash-can-outline"
          tone="danger"
          :label="`Eliminar la asignación de ${memberName} a ${projectName}`"
          @click="emit('remove')"
        />
      </div>
    </div>
    <AdminHoursProgress
      class="mt-2"
      :used="assignment.usedHours"
      :total="assignment.agreedHours"
      :over="assignment.exceeded"
      :label="`Horas usadas por ${memberName} en ${projectName}`"
      over-label="excede lo pactado"
    />
  </article>
</template>
