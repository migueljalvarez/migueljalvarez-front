<script setup lang="ts">
  import LegalDocument from '~/components/templates/LegalDocument/LegalDocument.vue'
  import { getPrivacySections, PRIVACY_UPDATED_AT } from '~/data/privacy'

  definePageMeta({ path: '/privacidad', contact: 'compact' })

  useBreadcrumbJsonLd([{ name: 'Política de tratamiento de datos', path: '/privacidad' }])
  usePageSeo({
    title: 'Política de tratamiento de datos',
    description:
      'Cómo trato los datos personales que compartes a través del formulario de contacto: finalidades, derechos y cómo ejercerlos.',
    path: '/privacidad'
  })

  const { holder } = await useLegalHolder()
  const { settings } = useSiteSettings()
  const sections = computed(() => getPrivacySections(holder.value, settings.value))
</script>

<template>
  <LegalDocument
    eyebrow="Privacidad"
    title="Política de tratamiento de datos personales"
    nav-label="Contenido de la política"
    :updated-at="PRIVACY_UPDATED_AT"
    :sections="sections"
  />
</template>
