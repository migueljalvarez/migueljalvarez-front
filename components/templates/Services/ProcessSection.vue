<script lang="ts" setup>
  import { HexMarker } from '~/components/atoms'
  import { SectionHeader } from '~/components/molecules'
  import { Section } from '~/components/organisms'
  import { DEVELOPMENT_PHASES, HOME_COPY } from '~/constants/common'
  import HowWorkTeaser from '~/components/templates/HowWork/HowWorkTeaser.vue'

  const process = HOME_COPY.process
</script>

<template>
  <Section
    id="proceso"
    aria-labelledby="process-heading"
    class="gap-6 bg-brand-surface-panel px-4 py-10 md:gap-6 md:py-8"
  >
    <SectionHeader
      :eyebrow="process.eyebrow"
      :heading="process.heading"
      :description="process.description"
      heading-id="process-heading"
      tone="dark"
      class="mx-auto w-full max-w-7xl"
    />

    <!-- --ct = ancho de las dos primeras columnas y sus huecos; la franja de «Qué recibes» cubre la última. -->
    <div
      class="relative isolate mx-auto w-full max-w-7xl lg:[--ct:372px] lg:after:absolute lg:after:inset-y-0 lg:after:right-0 lg:after:-z-10 lg:after:w-[calc((100%-var(--ct))/2+16px)] lg:after:bg-brand-navy xl:[--ct:432px]"
    >
      <div
        class="hidden gap-x-8 border-b border-white/20 py-2.5 text-xs font-bold tracking-[0.1em] text-brand-text-subtle uppercase lg:grid lg:grid-cols-[56px_220px_1fr_1fr] xl:grid-cols-[56px_280px_1fr_1fr]"
      >
        <span class="col-start-3">{{ process.doLabel }}</span>
        <div class="pr-4">
          <span>{{ process.receiveLabel }}</span>
          <p class="mt-1 text-[13px] leading-5 font-normal tracking-normal normal-case">
            {{ process.receiveNote }}
          </p>
        </div>
      </div>

      <!-- La línea une los centros de los hexágonos (44 px), en móvil y en escritorio. -->
      <ol class="flex flex-col gap-7 lg:gap-0">
        <li
          v-for="(phase, index) in DEVELOPMENT_PHASES"
          :key="phase.title"
          class="relative min-w-0 pl-15 before:absolute before:top-0 before:-bottom-7 before:left-[21px] before:w-0.5 before:bg-white/15 first:before:top-[22px] last:before:bottom-auto last:before:h-[22px] lg:grid lg:before:bottom-0 lg:first:before:top-[46px] lg:last:before:h-[46px] lg:grid-cols-[56px_220px_1fr_1fr] lg:items-start lg:gap-x-8 lg:border-b lg:border-white/10 lg:py-6 lg:pl-0 lg:last:border-b-0 xl:grid-cols-[56px_280px_1fr_1fr]"
        >
          <HexMarker
            :label="String(index + 1).padStart(2, '0')"
            tone="dark"
            class="absolute top-0 left-0 lg:relative"
          />
          <h3
            class="pt-[9px] text-lg leading-[26px] font-bold text-brand-text-strong lg:pt-2 xl:text-xl"
          >
            {{ phase.title }}
          </h3>
          <p class="mt-2 text-base leading-6 text-brand-text-subtle lg:mt-0 lg:leading-[25px]">
            <span
              class="mb-0.5 block text-xs font-bold tracking-[0.1em] text-brand-text-subtle uppercase lg:hidden"
            >
              {{ process.doLabel }}
            </span>
            {{ phase.description }}
          </p>
          <p
            class="mt-3 bg-brand-navy px-3.5 py-3 text-[15px] leading-[22px] text-brand-text-subtle lg:mt-0 lg:bg-transparent lg:p-0 lg:pr-4 lg:leading-[25px]"
          >
            <strong class="font-bold text-brand-text-strong lg:hidden">
              {{ process.receiveShort }}
            </strong>
            {{ phase.receives }}
          </p>
        </li>
      </ol>
    </div>

    <p class="mx-auto w-full max-w-7xl text-sm leading-5 text-brand-text-subtle lg:hidden">
      {{ process.receiveNote }}
    </p>

    <HowWorkTeaser />
  </Section>
</template>
