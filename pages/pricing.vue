<script setup lang="ts">
  import PricingContent from '~/components/templates/Pricing/PricingContent.vue'
  import { pricingTerms, pricingTermsCop } from '~/data/pricing'

  const { offers } = await useServiceOffers()
  const { settings } = useSiteSettings()

  definePageMeta({ path: '/como-cobro' })

  usePageSeo({
    title: 'Cómo cobro: precios de mis servicios',
    description:
      'Servicios acotados con precio «desde»: consultoría, diagnóstico, revisión de código y descubrimiento. Sabes cuánto cuesta cada paso antes de empezar.',
    path: '/como-cobro'
  })
  useBreadcrumbJsonLd([{ name: 'Cómo cobro', path: '/como-cobro' }])
</script>

<template>
  <div>
    <PricingContent
      :offers="offers"
      :terms="
        offers.some(offer => offer.priceFromCop !== undefined)
          ? pricingTermsCop(settings)
          : pricingTerms(settings)
      "
    />
  </div>
</template>
