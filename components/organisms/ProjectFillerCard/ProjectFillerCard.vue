<script lang="ts" setup>
  import { Button } from '~/components/atoms'
  import { WHATSAPP_URL } from '~/constants/common'

  // Invitación discreta bajo los proyectos; no es un proyecto (no cuenta para el orden ni el SEO).
</script>

<template>
  <aside
    class="flex flex-col gap-3 text-brand-muted sm:flex-row sm:items-center sm:gap-4"
    aria-label="Siguiente proyecto"
  >
    <!-- El texto vive aquí y no en constants: «cuéntame» ya llega al tope de copyQuality allí. -->
    <p class="text-base leading-7">
      Si el tuyo todavía no está aquí, cuéntame el problema por WhatsApp.
    </p>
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
      Hablemos por WhatsApp
    </Button>
  </aside>
</template>
