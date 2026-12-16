<script lang="ts" setup>
  import { Button } from '~/components/atoms'
  import type { AboutContent } from '~/types/about'

  // Botón de la llamada a la acción de "Sobre mí"; se usa debajo de la presentación y al final de la sección.
  const props = defineProps<{ cta: NonNullable<AboutContent['cta']> }>()

  const isInternal = computed(() => props.cta.href.startsWith('/'))
  const isWhatsapp = computed(() => /wa\.me|wa\.link|whatsapp/i.test(props.cta.href))
</script>

<template>
  <Button
    v-track="isWhatsapp ? 'wa_sobre_mi' : undefined"
    :to="isInternal ? cta.href : undefined"
    :href="isInternal ? undefined : cta.href"
    :as="isInternal ? undefined : 'a'"
    :target="isInternal ? undefined : '_blank'"
    :rel="isInternal ? undefined : 'noopener noreferrer'"
    :icon="isWhatsapp ? 'mdi:whatsapp' : undefined"
    class="w-full whitespace-nowrap @2xl:w-auto"
    :theme="isWhatsapp ? 'whatsapp' : 'primary'"
  >
    {{ cta.label }}
  </Button>
</template>
