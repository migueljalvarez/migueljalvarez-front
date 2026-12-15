<script setup lang="ts">
  import { Card, HexMarker } from '~/components/atoms'
  import { SectionHeader } from '~/components/molecules'
  import { Section } from '~/components/organisms'
  import { EXPERIENCE_CASES, EXPERIENCE_COPY } from '~/data/experience'
</script>

<template>
  <Section
    id="experience"
    class="gap-8 bg-brand-surface-card px-4 py-12 md:gap-10 md:py-16"
    aria-labelledby="experience-heading"
  >
    <div class="mx-auto w-full max-w-7xl">
      <SectionHeader
        :heading="EXPERIENCE_COPY.heading"
        :description="EXPERIENCE_COPY.description"
        heading-id="experience-heading"
      />

      <!-- El primer caso ocupa dos filas a la izquierda; el orden del DOM se conserva para móvil y lectores. -->
      <ul class="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-[3fr_2fr] md:gap-5">
        <li
          v-for="(item, index) in EXPERIENCE_CASES"
          :key="item.id"
          class="flex"
          :class="index === 0 ? 'md:row-span-2' : ''"
        >
          <Card
            v-if="index === 0"
            tone="dark"
            class="flex w-full flex-col justify-center gap-4 p-6 md:p-10"
          >
            <HexMarker label="01" tone="dark" />
            <h3 class="text-2xl font-semibold text-brand-text-strong md:text-3xl">
              {{ item.title }}
            </h3>
            <p class="text-base leading-7 text-brand-text-subtle md:text-lg md:leading-8">
              {{ item.text }}
            </p>
          </Card>
          <Card
            v-else
            tone="light"
            class="grid w-full grid-cols-[2rem_1fr] items-center gap-x-4 gap-y-2 p-5 md:p-6"
          >
            <HexMarker :label="String(index + 1).padStart(2, '0')" compact />
            <h3 class="text-lg font-semibold text-brand-ink">{{ item.title }}</h3>
            <p class="col-span-2 text-sm leading-6 text-brand-muted md:text-base md:leading-7">
              {{ item.text }}
            </p>
          </Card>
        </li>
      </ul>

      <p class="mt-6 flex flex-wrap items-center gap-x-3 text-sm md:text-base">
        <span class="text-brand-muted">{{ EXPERIENCE_COPY.prompt }}</span>
        <NuxtLink
          to="/como-cobro"
          class="inline-flex min-h-11 items-center font-semibold text-brand-blue underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        >
          {{ EXPERIENCE_COPY.cta }}
        </NuxtLink>
      </p>
    </div>
  </Section>
</template>
