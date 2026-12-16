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
    class="gap-6 bg-brand-surface-panel px-4 py-10 md:gap-6 md:py-8"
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
      class="relative mx-auto flex w-full max-w-7xl flex-col gap-5 before:absolute before:top-[22px] before:bottom-[22px] before:left-[21px] before:w-0.5 before:bg-white/15 xl:grid xl:grid-cols-6 xl:gap-4 xl:before:top-[21px] xl:before:right-[22px] xl:before:bottom-auto xl:before:left-[22px] xl:before:h-0.5 xl:before:w-auto"
    >
      <li
        v-for="(phase, index) in DEVELOPMENT_PHASES"
        :key="phase.title"
        class="relative min-w-0 pl-15 xl:grid xl:grid-cols-[auto_1fr] xl:content-start xl:gap-x-2.5 xl:gap-y-1 xl:pl-0"
      >
        <HexMarker
          :label="String(index + 1).padStart(2, '0')"
          tone="dark"
          class="absolute top-0 left-0 xl:static xl:row-span-2"
        />
        <!-- En xl el fondo del título tapa la línea que cruza por el centro de los hexágonos. -->
        <h3
          class="pt-2.5 text-sm font-semibold text-brand-text-strong xl:relative xl:w-fit xl:self-center xl:bg-brand-surface-panel xl:py-0 xl:pr-2 xl:leading-5"
        >
          {{ phase.title }}
        </h3>
        <p
          class="mt-1 text-sm leading-5 text-brand-text-subtle xl:col-start-2 xl:mt-0 xl:text-[13px]"
        >
          {{ phase.description }}
        </p>
      </li>
    </ol>

    <HowWorkTeaser />
  </Section>
</template>
