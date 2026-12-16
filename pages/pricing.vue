<script setup lang="ts">
  import PricingContent from '~/components/templates/Pricing/PricingContent.vue'
  import { PRICING_CATALOG } from '~/data/pricing'
  import { applyApiPrices } from '~/utils/pricing'

  const { offers: apiOffers } = await useServiceOffers()
  // Catálogo nuevo con el precio de la API por slug; las ofertas viejas del panel no coinciden y se ignoran.
  const offers = computed(() => applyApiPrices(PRICING_CATALOG, apiOffers.value))

  definePageMeta({ path: '/como-cobro' })

  usePageSeo({
    title: 'Cómo cobro: precios de mis servicios',
    description:
      'Primera consulta gratis, consulta de pago, diagnóstico técnico y definir tu proyecto, con precios en pesos. Sabes cuánto cuesta cada paso antes de empezar.',
    path: '/como-cobro'
  })
  useBreadcrumbJsonLd([{ name: 'Cómo cobro', path: '/como-cobro' }])
</script>

<template>
  <div>
    <PricingContent :offers="offers" />
  </div>
</template>
