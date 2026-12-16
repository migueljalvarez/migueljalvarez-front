<script lang="ts" setup>
  import { computed } from 'vue'
  import { Card } from '~/components/atoms'
  import { CheckList } from '~/components/molecules'
  import { describeOfferPrice } from '~/utils/pricing'
  import type { ServiceOfferCardProps } from '../organism'

  // Oferta con un solo precio «desde».
  const props = defineProps<ServiceOfferCardProps>()

  const price = computed(() => describeOfferPrice(props.offer))
  // Equivalente en dólares, solo de referencia, con la fecha de su TRM.
  const reference = computed(() => {
    const { regularRef, refDate } = price.value
    if (!regularRef) return ''
    const subject = `${regularRef} de referencia`
    return refDate ? `${subject} · TRM del ${refDate}` : subject
  })
</script>

<template>
  <Card as="article" elevated class="flex h-full flex-col p-5 md:p-6">
    <h3 class="text-xl leading-tight font-semibold text-brand-ink">{{ offer.title }}</h3>
    <p class="mt-3 text-sm leading-6 text-brand-muted md:text-base md:leading-7">
      {{ offer.summary }}
    </p>

    <CheckList v-if="offer.includes.length" :items="offer.includes" class="mt-4" />

    <p v-if="offer.duration" class="mt-4 text-sm text-brand-muted">{{ offer.duration }}</p>

    <div class="mt-auto border-t border-brand-border pt-4">
      <p class="sr-only">{{ price.label }}</p>
      <div aria-hidden="true">
        <template v-if="price.regular">
          <p class="flex flex-wrap items-baseline gap-x-1.5 text-sm text-brand-muted">
            <span>Desde</span>
            <span class="text-2xl font-semibold text-brand-ink tabular-nums">
              {{ price.regular }}
            </span>
          </p>
        </template>
        <p v-else class="text-base font-medium text-brand-ink">{{ unpricedLabel }}</p>
        <p v-if="reference" class="mt-1 text-xs text-brand-muted tabular-nums">
          {{ reference }}
        </p>
      </div>
    </div>
  </Card>
</template>
