<script setup lang="ts">
  import { Header } from '~/components/molecules'
  import { LegalFooter } from '~/components/organisms'
  import ContactCompact from '~/components/templates/ContactCompact/ContactCompact.vue'
  import { footerVariant } from '~/utils/footerVariant'
  import { lazySection } from '~/utils/lazySection'

  // El formulario (y su validación) se hidrata al acercarse al pie; el HTML ya viene del SSR.
  const Contact = lazySection(() => import('~/components/templates/Contact/Contact.vue'))

  // Cada página elige su pie con definePageMeta({ contact: 'compact' | 'legal' }); sin valor, el completo.
  const route = useRoute()
  const variant = computed(() => footerVariant(route.meta.contact))
</script>
<template>
  <div class="layout">
    <Header />
    <main class="overflow-hidden pt-24">
      <slot />
      <ContactCompact v-if="variant === 'compact'" :copy="route.meta.contactCopy" />
      <section v-else-if="variant === 'legal'" class="bg-brand-surface-contrast px-4 py-8">
        <div class="mx-auto w-full max-w-7xl"><LegalFooter /></div>
      </section>
      <Contact v-else />
    </main>
  </div>
</template>
