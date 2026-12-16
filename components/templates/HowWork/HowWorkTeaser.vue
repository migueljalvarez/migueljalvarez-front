<script setup lang="ts">
  import { Button } from '~/components/atoms'
  import { CheckList } from '~/components/molecules'
  import { WORK_COMMITMENTS } from '~/data/work'
  import { HOME_COPY } from '~/constants/common'
</script>

<template>
  <section
    aria-labelledby="work-teaser-heading"
    class="mx-auto flex w-full max-w-7xl flex-col gap-4 border-t border-white/15 pt-5 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-x-6"
  >
    <h3
      id="work-teaser-heading"
      class="text-base font-semibold text-brand-text-strong lg:col-start-1"
    >
      {{ HOME_COPY.work.heading }}
    </h3>
    <CheckList
      :items="WORK_COMMITMENTS.slice(0, 3)"
      tone="dark"
      class="grid gap-2.5 space-y-0 lg:col-start-1"
    />
    <Button
      v-track="'cta_ver_como_trabajo'"
      to="/como-trabajo"
      theme="primary"
      size="md"
      :on-dark="true"
      class="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-fit lg:self-end"
    >
      {{ HOME_COPY.work.cta }}
    </Button>
  </section>
</template>
