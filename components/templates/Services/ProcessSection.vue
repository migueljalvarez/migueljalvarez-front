<script lang="ts" setup>
  import { HexMarker } from '~/components/atoms'
  import { SectionHeader } from '~/components/molecules'
  import { Section } from '~/components/organisms'
  import { DEVELOPMENT_PHASES, HOME_COPY } from '~/constants/common'
  import HowWorkTeaser from '~/components/templates/HowWork/HowWorkTeaser.vue'
</script>

<template>
  <Section
    id="proceso"
    aria-labelledby="process-heading"
    class="gap-8 bg-brand-surface-panel px-4 py-12 md:gap-10 md:py-16"
  >
    <SectionHeader
      :heading="HOME_COPY.process.heading"
      :description="HOME_COPY.process.description"
      heading-id="process-heading"
      tone="dark"
      class="mx-auto w-full max-w-7xl"
    />

    <!-- La línea une los centros de los marcadores (44 px): vertical en móvil, horizontal en xl. -->
    <ol
      class="relative mx-auto flex w-full max-w-7xl flex-col gap-7 before:absolute before:top-[22px] before:bottom-[22px] before:left-[21px] before:w-0.5 before:bg-brand-border-strong xl:grid xl:grid-cols-6 xl:gap-0 xl:before:inset-x-[22px] xl:before:top-[21px] xl:before:bottom-auto xl:before:left-auto xl:before:h-0.5 xl:before:w-auto"
    >
      <li
        v-for="(phase, index) in DEVELOPMENT_PHASES"
        :key="phase.title"
        class="relative min-w-0 pl-15 xl:pr-6 xl:pl-0"
      >
        <HexMarker
          :label="String(index + 1).padStart(2, '0')"
          tone="dark"
          class="absolute top-0 left-0"
        />
        <h3 class="pt-2.5 text-base font-semibold text-brand-text-strong xl:pt-14">
          {{ phase.title }}
        </h3>
        <p class="mt-2 text-sm leading-6 text-brand-text-subtle">{{ phase.description }}</p>
      </li>
    </ol>

    <HowWorkTeaser />
  </Section>
</template>
