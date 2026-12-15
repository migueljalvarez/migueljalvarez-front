<script setup lang="ts">
  import { Button, Eyebrow } from '~/components/atoms'
  import { CheckList } from '~/components/molecules'
  import { WORK_COMMITMENTS } from '~/data/work'
  import { HOME_COPY } from '~/constants/common'
</script>

<template>
  <section
    aria-labelledby="work-teaser-heading"
    class="mx-auto flex w-full max-w-7xl flex-col gap-4 border-t border-white/15 pt-5 lg:grid lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-6"
  >
    <div class="lg:max-w-52">
      <Eyebrow tone="dark" class="mb-1">{{ HOME_COPY.work.eyebrow }}</Eyebrow>
      <h3 id="work-teaser-heading" class="text-base font-semibold text-brand-text-strong">
        {{ HOME_COPY.work.heading }}
      </h3>
    </div>
    <CheckList
      :items="WORK_COMMITMENTS.slice(0, 3)"
      tone="dark"
      class="grid gap-2 space-y-0 lg:grid-cols-3 lg:gap-5"
    />
    <Button
      v-track="'cta_ver_como_trabajo'"
      to="/como-trabajo"
      theme="primary"
      size="md"
      :on-dark="true"
      class="w-fit"
    >
      {{ HOME_COPY.work.cta }}
    </Button>
  </section>
</template>
