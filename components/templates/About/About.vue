<script lang="ts" setup>
  import { Card } from '~/components/atoms'
  import RichText from '~/components/atoms/RichText/RichText'
  import {
    ChipList,
    ImageCarousel,
    InfoCard,
    SectionHeader,
    StatList
  } from '~/components/molecules'
  import { ABOUT_SECTORS, ABOUT_SECTORS_TITLE } from '~/constants/aboutSectors'
  import { HOME_COPY } from '~/constants/common'
  import type { AboutContent } from '~/types/about'
  import { splitIntroParagraphs } from '~/utils/aboutParagraphs'

  // "Sobre mí": encabezado con divisor y dos tarjetas lado a lado (texto 7/12 y foto 5/12 desde `@4xl`;
  // apiladas debajo). Texto: cargo → frase de presentación → cifras → cómo trabajo (con la cita encima).
  // Foto: carrusel, nombre y ubicación, herramientas y "Fuera del trabajo". Cierre con la disponibilidad
  // (sin botón de WhatsApp en la sección). La cita (`quote`) abre la tarjeta «Mi criterio», sobre su texto.
  // Sin fotos, el carrusel muestra el placeholder de marca (si hay cargo o nombre; si no, se omite la tarjeta).
  // Solo recibe datos (la home los carga con `useAbout`; el panel pasa los del formulario). Todo bloque
  // sin datos se omite. El diseño responde al ancho del contenedor (`@container`).
  // `compact` (la home): sin "Fuera del trabajo" y con menos aire; el panel los conserva.
  const props = withDefaults(defineProps<{ content: AboutContent; compact?: boolean }>(), {
    compact: false
  })

  const place = computed(() =>
    [props.content.location, props.content.workMode].filter(Boolean).join(' · ')
  )
  const interests = computed(() => props.content.interests ?? [])
  const hasProfile = computed(() => !!props.content.name || !!place.value)
  // Sin fotos, la tarjeta se mantiene (con el placeholder de marca) solo si hay quién la presente:
  // cargo o nombre. Sin ninguno sería un recuadro vacío y la tarjeta de texto ocupa todo el ancho.
  const showPhotoCard = computed(
    () => props.content.images.length > 0 || !!props.content.name || !!props.content.role
  )
  const hasBeyondWork = computed(
    () => !props.compact && (!!props.content.beyondWork || interests.value.length > 0)
  )
  // Texto plano con negrita `**así**` (RichText, sin HTML): una línea en blanco separa dos párrafos y
  // la negrita se interpreta por párrafo, así que un `**` abierto no afecta al siguiente.
  const introParagraphs = computed(() => splitIntroParagraphs(props.content.intro))
</script>

<template>
  <section
    id="about"
    class="@container relative w-full overflow-hidden bg-brand-surface px-4 text-brand-ink"
    :class="compact ? 'py-8 md:py-10' : 'py-12 md:py-16'"
  >
    <div
      class="relative z-10 mx-auto flex w-full max-w-7xl flex-col"
      :class="compact ? 'gap-5 md:gap-6' : 'gap-8 md:gap-10'"
    >
      <SectionHeader
        :eyebrow="content.eyebrow"
        :heading="content.heading"
        class="border-b border-brand-border"
        :class="compact ? 'pb-4' : 'pb-6 md:pb-8'"
      />

      <div
        class="grid min-w-0 grid-cols-1 gap-6 @4xl:grid-cols-12"
        :class="{ '@4xl:items-start': compact }"
      >
        <Card
          class="flex min-w-0 flex-col"
          :class="[
            compact ? 'gap-4 p-5' : 'gap-6 p-5 md:p-8',
            showPhotoCard ? '@4xl:col-span-7' : '@4xl:col-span-12'
          ]"
        >
          <div>
            <p
              v-if="content.role"
              class="mb-3 text-xs font-semibold tracking-[0.14em] text-logo-blue uppercase"
            >
              {{ content.role }}
            </p>
            <p
              v-if="content.tagline"
              class="font-display text-2xl leading-tight font-semibold text-balance text-brand-ink md:text-[1.75rem] md:leading-9"
            >
              {{ content.tagline }}
            </p>
            <p
              v-for="(paragraph, index) in introParagraphs"
              :key="index"
              class="max-w-[68ch]"
              :class="
                index === 0
                  ? [
                      'font-display text-lg leading-[1.55] font-medium text-brand-ink @2xl:text-xl',
                      content.tagline ? 'mt-3.5' : ''
                    ]
                  : 'mt-2.5 text-sm leading-6 text-brand-muted @2xl:text-base @2xl:leading-7'
              "
            >
              <RichText :text="paragraph" />
            </p>
            <div class="mt-3.5">
              <p class="mb-2 text-xs font-semibold tracking-[0.08em] text-brand-helper uppercase">
                {{ ABOUT_SECTORS_TITLE }}
              </p>
              <ChipList :items="[...ABOUT_SECTORS]" :label="ABOUT_SECTORS_TITLE" />
            </div>
          </div>
          <StatList v-if="content.stats.length" :items="content.stats" />
          <InfoCard v-if="content.howIWork" :title="HOME_COPY.about.howIWorkTitle">
            <template v-if="content.quote" #lead>
              <blockquote
                class="m-0 mb-2.5 border-l-[3px] border-brand-blue pl-3 font-display text-base leading-6 font-semibold tracking-[-0.01em] text-brand-accent-text"
              >
                “{{ content.quote }}”
              </blockquote>
            </template>
            <RichText :text="content.howIWork" />
          </InfoCard>
        </Card>

        <Card v-if="showPhotoCard" class="flex min-w-0 flex-col gap-5 p-5 @4xl:col-span-5 md:p-6">
          <ImageCarousel :images="content.images" />
          <div
            v-if="hasProfile"
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
          >
            <p v-if="content.name" class="font-display text-lg leading-tight font-semibold">
              {{ content.name }}
            </p>
            <p
              v-if="place"
              class="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface px-3 py-1.5 text-xs font-medium text-brand-muted @lg:text-sm"
            >
              <Icon
                name="mdi:map-marker"
                size="16"
                class="shrink-0 text-brand-blue"
                aria-hidden="true"
              />
              {{ place }}
            </p>
          </div>
          <div v-if="content.tools.length" class="min-w-0">
            <h3 class="mb-3 text-lg leading-tight font-semibold text-brand-ink">
              {{ HOME_COPY.about.toolsTitle }}
            </h3>
            <ChipList :items="content.tools" :label="HOME_COPY.about.toolsTitle" />
          </div>
          <div v-if="hasBeyondWork" class="flex flex-col gap-4 border-t border-brand-border pt-5">
            <InfoCard v-if="content.beyondWork" :title="HOME_COPY.about.beyondWorkTitle">
              {{ content.beyondWork }}
            </InfoCard>
            <ChipList
              v-if="interests.length"
              :items="interests"
              :label="HOME_COPY.about.beyondWorkTitle"
            />
          </div>
        </Card>
      </div>

      <div v-if="content.tools.length && !showPhotoCard">
        <h3 class="mb-3 text-lg font-semibold leading-tight text-brand-ink">
          {{ HOME_COPY.about.toolsTitle }}
        </h3>
        <ChipList :items="content.tools" :label="HOME_COPY.about.toolsTitle" />
      </div>

      <Card v-if="content.availability" :class="compact ? 'p-4' : 'p-5 md:p-6'">
        <p
          class="flex min-w-0 items-center gap-2 text-sm leading-6 font-medium text-brand-ink md:text-base"
        >
          <span class="size-2.5 shrink-0 rounded-full bg-brand-whatsapp" aria-hidden="true" />
          {{ content.availability }}
        </p>
      </Card>
    </div>
  </section>
</template>
