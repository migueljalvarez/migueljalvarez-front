<script lang="ts" setup>
  import { computed } from 'vue'
  import { Card } from '~/components/atoms'
  import { CheckList } from '~/components/molecules'
  import { describeOfferPrice } from '~/utils/pricing'
  import type { ServiceOfferCardProps } from '../organism'

  // Oferta con un precio «desde» o con niveles (cada uno con su precio, «desde» o fijo).
  const props = defineProps<ServiceOfferCardProps>()

  const referenceOf = ({ regularRef, refDate }: ReturnType<typeof describeOfferPrice>) => {
    if (!regularRef) return ''
    const subject = `${regularRef} de referencia`
    return refDate ? `${subject} · TRM del ${refDate}` : subject
  }

  const price = computed(() => describeOfferPrice(props.offer))
  // Equivalente en dólares, solo de referencia, con la fecha de su TRM.
  const reference = computed(() => referenceOf(price.value))
  const tiers = computed(() =>
    (props.offer.tiers ?? []).map(tier => {
      const described = describeOfferPrice(tier, { from: tier.from === true })
      return { ...tier, price: described, reference: referenceOf(described) }
    })
  )
</script>

<template>
  <Card as="article" elevated class="flex h-full flex-col p-5 md:p-6">
    <h3 class="text-xl leading-tight font-semibold text-brand-ink">{{ offer.title }}</h3>
    <p
      v-if="offer.summary"
      class="mt-3 text-sm leading-6 text-brand-muted md:text-base md:leading-7"
    >
      {{ offer.summary }}
    </p>

    <CheckList v-if="offer.includes.length" :items="offer.includes" class="mt-4" />

    <p v-if="offer.excludes" class="mt-4 text-sm leading-6 text-brand-muted">
      {{ offer.excludes }}
    </p>

    <p v-if="offer.duration" class="mt-4 text-sm text-brand-muted">{{ offer.duration }}</p>

    <div class="mt-auto border-t border-brand-border pt-4">
      <ul v-if="tiers.length" class="space-y-4">
        <li v-for="(tier, index) in tiers" :key="tier.label ?? index">
          <p class="flex flex-wrap items-baseline gap-x-2 text-sm text-brand-muted">
            <span v-if="tier.label" class="font-semibold text-brand-ink">{{ tier.label }}</span>
            <span v-if="tier.from">Desde</span>
            <span class="text-2xl font-semibold text-brand-ink tabular-nums">
              {{ tier.priceText ?? tier.price.regular }}
            </span>
          </p>
          <p v-if="tier.reference" class="mt-1 text-xs text-brand-muted tabular-nums">
            {{ tier.reference }}
          </p>
          <p v-if="tier.detail" class="mt-1 text-sm leading-6 text-brand-muted">
            {{ tier.detail }}
          </p>
        </li>
      </ul>
      <template v-else>
        <p class="sr-only">{{ price.label }}</p>
        <div aria-hidden="true">
          <p
            v-if="price.regular"
            class="flex flex-wrap items-baseline gap-x-1.5 text-sm text-brand-muted"
          >
            <span>Desde</span>
            <span class="text-2xl font-semibold text-brand-ink tabular-nums">
              {{ price.regular }}
            </span>
          </p>
          <p v-else class="text-base font-medium text-brand-ink">{{ unpricedLabel }}</p>
          <p v-if="reference" class="mt-1 text-xs text-brand-muted tabular-nums">
            {{ reference }}
          </p>
        </div>
      </template>
      <p v-if="offer.note" class="mt-4 text-sm leading-6 text-brand-muted">{{ offer.note }}</p>
    </div>
  </Card>
</template>
