<script lang="ts" setup>
  import { computed } from 'vue'
  import { Button, HexMarker } from '~/components/atoms'
  import { contactBenefits, HOME_COPY, WHATSAPP_CTA_LABEL, WHATSAPP_URL } from '~/constants/common'
  import { nextProjectSteps } from '~/utils/portfolioList'

  // Invitación bajo los proyectos; no es un proyecto (no cuenta para el orden ni el SEO).
  const { settings } = useSiteSettings()
  const steps = computed(() => nextProjectSteps(settings.value.freeFirstConsultation))
  // El primer beneficio lleva el plazo del panel; el punto final se añade aquí para no tocar contactBenefits.
  const responseNote = computed(() => `${contactBenefits(settings.value)[0]}.`)
</script>

<template>
  <!-- Los textos viven aquí y no en constants: «cuéntame» ya llega al tope de copyQuality allí. -->
  <aside
    class="flex min-w-0 flex-col gap-5 rounded-2xl border border-solid border-brand-border bg-brand-surface-card p-6 text-brand-ink md:p-8"
    aria-label="Siguiente proyecto"
  >
    <div class="flex flex-col gap-2">
      <p class="text-xs font-semibold uppercase tracking-wider text-logo-blue">
        Siguiente proyecto
      </p>
      <p class="text-2xl font-semibold leading-tight">Tu proyecto puede ser el siguiente</p>
    </div>
    <ol class="flex flex-col gap-4">
      <li v-for="(step, index) in steps" :key="step.title" class="flex items-start gap-3">
        <HexMarker :label="String(index + 1)" compact />
        <div class="min-w-0">
          <p class="text-base font-semibold leading-6">{{ step.title }}</p>
          <p class="text-sm leading-6 text-brand-muted">{{ step.support }}</p>
        </div>
      </li>
    </ol>
    <p class="text-sm leading-6 text-brand-muted">{{ responseNote }}</p>
    <div class="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <Button
        as="a"
        :href="WHATSAPP_URL"
        target="_blank"
        rel="noopener noreferrer"
        theme="whatsapp"
        icon="mdi:whatsapp"
        icon-position="left"
        class="sm:w-fit sm:shrink-0"
      >
        {{ WHATSAPP_CTA_LABEL }}
      </Button>
      <NuxtLink
        to="/como-trabajo"
        class="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-logo-blue underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-logo-blue"
      >
        {{ HOME_COPY.work.cta }}
        <Icon name="mdi:arrow-right" size="16" aria-hidden="true" />
      </NuxtLink>
    </div>
  </aside>
</template>
