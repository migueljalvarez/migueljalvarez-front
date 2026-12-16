<script setup lang="ts">
  import { Button, Card } from '~/components/atoms'
  import { CheckList, SectionHeader } from '~/components/molecules'
  import { Section, ServiceOfferCard } from '~/components/organisms'
  import { WHATSAPP_URL } from '~/constants/common'
  import {
    PRICING_ADJUST,
    PRICING_CONFIDENTIALITY,
    PRICING_COP_NOTICE,
    PRICING_COPY,
    PRICING_CREDIT,
    PRICING_GUIDE,
    PRICING_PAY,
    PRICING_PROMISE,
    PRICING_REINFORCED,
    TERMS_LINK
  } from '~/data/pricing'
  import type { PricingContentProps } from '../template'

  /** Catálogo con el precio de cada nivel (API con respaldo en pesos); el resto es texto de marca. */
  const props = defineProps<PricingContentProps>()
  const hasReference = computed(() =>
    props.offers.some(offer => offer.tiers?.some(tier => tier.priceFromUsd !== undefined))
  )
  const linkClass =
    'rounded-lg font-medium text-logo-blue underline underline-offset-4 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue'
</script>

<template>
  <Section id="como-cobro" class="gap-8 bg-brand-surface px-4 py-12 md:gap-10 md:py-16">
    <div class="mx-auto w-full max-w-7xl">
      <SectionHeader
        :heading="PRICING_COPY.heading"
        :description="PRICING_COPY.description"
        level="h1"
        class="max-w-3xl"
      />
      <p class="mt-3 max-w-3xl text-sm leading-6 text-brand-muted">{{ PRICING_COPY.note }}</p>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <h2 class="text-2xl font-semibold text-brand-ink">{{ PRICING_COPY.offersHeading }}</h2>
      <ul class="mt-5 grid gap-4 md:grid-cols-2 md:gap-5" aria-label="Servicios y precios">
        <li
          v-for="(offer, index) in offers"
          :key="offer.id"
          class="min-w-0"
          :class="{ 'md:col-span-2': offers.length % 2 === 1 && index === offers.length - 1 }"
        >
          <ServiceOfferCard :offer="offer" :unpriced-label="PRICING_COPY.unpriced" />
        </li>
      </ul>
      <p class="mt-4 max-w-3xl text-sm leading-6 text-brand-muted">
        {{ PRICING_COPY.hours }}
        <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
      </p>
      <p v-if="hasReference" class="mt-3 max-w-3xl text-sm leading-6 text-brand-muted">
        {{ PRICING_COP_NOTICE }}
      </p>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <h2 class="text-2xl font-semibold text-brand-ink">{{ PRICING_GUIDE.title }}</h2>
      <Card as="div" class="mt-5 p-5 md:p-6">
        <ul class="divide-y divide-brand-border">
          <li
            v-for="item in PRICING_GUIDE.items"
            :key="item.question"
            class="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:gap-3"
          >
            <span class="text-sm leading-6 text-brand-muted sm:basis-1/2">
              {{ item.question }}
            </span>
            <span class="text-sm leading-6 font-semibold text-brand-ink">
              <span aria-hidden="true">→</span>
              {{ item.answer }}
            </span>
          </li>
        </ul>
      </Card>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <h2 class="text-2xl font-semibold text-brand-ink">{{ PRICING_PAY.title }}</h2>
      <Card as="div" class="mt-5 p-5 md:p-6">
        <CheckList :items="PRICING_PAY.lines" />
        <p class="mt-4 text-sm">
          <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
        </p>
      </Card>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <h2 class="text-2xl font-semibold text-brand-ink">{{ PRICING_CREDIT.title }}</h2>
      <Card as="div" class="mt-5 p-5 md:p-6">
        <p class="text-sm leading-6 text-brand-muted">{{ PRICING_CREDIT.intro }}</p>
        <CheckList :items="PRICING_CREDIT.items" class="mt-4" />
        <p class="mt-4 text-sm leading-6 text-brand-muted">
          {{ PRICING_CREDIT.note }}
          <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
        </p>
        <p class="mt-4 rounded-xl bg-brand-surface p-4 text-sm leading-6 text-brand-ink">
          {{ PRICING_CREDIT.example }}
        </p>
      </Card>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <h2 class="text-2xl font-semibold text-brand-ink">{{ PRICING_ADJUST.title }}</h2>
      <p class="mt-3 max-w-3xl text-sm leading-6 text-brand-muted">
        {{ PRICING_ADJUST.body }}
        <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
      </p>
      <div class="mt-5 grid gap-4 md:grid-cols-2 md:gap-5">
        <Card as="article" class="p-5 md:p-6">
          <h3 class="text-lg font-semibold text-brand-ink">{{ PRICING_ADJUST.ajusteTitle }}</h3>
          <CheckList :items="PRICING_ADJUST.ajuste" class="mt-3" />
        </Card>
        <Card as="article" class="p-5 md:p-6">
          <h3 class="text-lg font-semibold text-brand-ink">{{ PRICING_ADJUST.cambioTitle }}</h3>
          <CheckList
            :items="PRICING_ADJUST.cambio"
            class="mt-3"
            icon="mdi:arrow-right-circle-outline"
          />
        </Card>
      </div>
      <p class="mt-4 max-w-3xl text-sm leading-6 text-brand-muted">{{ PRICING_ADJUST.scope }}</p>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <h2 class="text-2xl font-semibold text-brand-ink">{{ PRICING_REINFORCED.title }}</h2>
      <Card as="div" class="mt-5 p-5 md:p-6">
        <p class="max-w-4xl text-sm leading-6 text-brand-muted">
          {{ PRICING_REINFORCED.body }}
          <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
        </p>
      </Card>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <div class="grid gap-4 md:grid-cols-2 md:gap-5">
        <Card as="article" class="p-5 md:p-6">
          <h2 class="text-lg font-semibold text-brand-ink">{{ PRICING_PROMISE.title }}</h2>
          <p class="mt-3 text-sm leading-6 text-brand-muted">
            {{ PRICING_PROMISE.body }}
            <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
          </p>
        </Card>
        <Card as="article" class="p-5 md:p-6">
          <h2 class="text-lg font-semibold text-brand-ink">{{ PRICING_CONFIDENTIALITY.title }}</h2>
          <p class="mt-3 text-sm leading-6 text-brand-muted">
            {{ PRICING_CONFIDENTIALITY.body }}
            <NuxtLink :to="TERMS_LINK.to" :class="linkClass">{{ TERMS_LINK.label }}</NuxtLink>
          </p>
        </Card>
      </div>
    </div>

    <div class="mx-auto w-full max-w-7xl">
      <aside
        class="flex flex-col gap-6 rounded-2xl bg-surface-inverse p-7 text-brand-text-strong md:flex-row md:items-center md:justify-between md:p-12"
        aria-labelledby="pricing-cta-heading"
      >
        <div class="max-w-xl">
          <h2 id="pricing-cta-heading" class="text-2xl font-semibold leading-tight md:text-3xl">
            {{ PRICING_COPY.ctaHeading }}
          </h2>
          <p class="mt-3 text-base leading-7 text-brand-text-soft">{{ PRICING_COPY.ctaText }}</p>
        </div>
        <Button
          v-track="{ id: 'wa_como_trabajo' }"
          as="a"
          :href="WHATSAPP_URL"
          target="_blank"
          rel="noopener noreferrer"
          theme="whatsapp"
          size="lg"
          icon="mdi:whatsapp"
          icon-position="left"
          :on-dark="true"
          class="md:shrink-0"
        >
          Hablemos por WhatsApp
        </Button>
      </aside>
    </div>
  </Section>
</template>
