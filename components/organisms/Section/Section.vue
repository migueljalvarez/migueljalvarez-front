<script lang="ts" setup>
  import { Heading } from '~/components/atoms'
  import type { SectionProps } from '../organism'

  const props = withDefaults(defineProps<SectionProps>(), {
    title: ''
  })

  const sectionClass = computed(() => ({
    'text-brand-ink': props.background === 'bg-white' && !props.backgroundImage,
    'text-brand-white': !!props.backgroundImage,
    [props.background || '']: true
  }))

  const backgroundStyle = computed(() => {
    if (!props.backgroundImage) return {}
    return {
      backgroundImage: `url(${props.backgroundImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed'
    }
  })
</script>

<template>
  <section :id="id" :class="['w-full h-auto', sectionClass]" :style="backgroundStyle">
    <div class="flex flex-col items-center w-full gap-6">
      <Heading v-if="title" level="h2">{{ title }}</Heading>
      <slot />
    </div>
  </section>
</template>
