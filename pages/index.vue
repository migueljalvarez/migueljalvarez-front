<script setup lang="ts">
  import Main from '~/components/templates/Main/Main.vue'
  import { Section } from '~/components/organisms'
  import { META, MY_SOCIAL_MEDIA } from '~/constants/common'
  import { serializeJsonLd } from '~/utils/jsonLd'
  import { lazySection } from '~/utils/lazySection'

  // Solo el hero es crítico; el resto se hidrata al acercarse (ver utils/lazySection.ts).
  const Services = lazySection(() => import('~/components/templates/Services/Services.vue'))
  const ProcessSection = lazySection(
    () => import('~/components/templates/Services/ProcessSection.vue')
  )
  const ExperienceSection = lazySection(
    () => import('~/components/templates/Experience/ExperienceSection.vue')
  )
  const PortfolioSection = lazySection(
    () => import('~/components/templates/Portfolio/PortfolioSection.vue')
  )
  const About = lazySection(() => import('~/components/templates/About/About.vue'))

  definePageMeta({ layout: 'default', keepalive: true })

  usePageSeo({
    title: META.HOME_TITLE,
    description: META.DESCRIPTION,
    path: '/',
    imageAlt: 'Miguel Álvarez, desarrollo de software y soluciones digitales'
  })
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: serializeJsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Person',
              '@id': `${useSiteUrl()}/#person`,
              name: 'Miguel Álvarez',
              jobTitle: 'Desarrollador de software',
              url: useSiteUrl(),
              image: `${useSiteUrl()}/og-image-v3.jpg`,
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Medellín',
                addressCountry: 'CO'
              },
              sameAs: MY_SOCIAL_MEDIA.map(item => item.link)
            },
            {
              '@type': 'ProfessionalService',
              '@id': `${useSiteUrl()}/#service`,
              name: 'Miguel Álvarez - Desarrollo de Software',
              description: META.DESCRIPTION,
              url: useSiteUrl(),
              founder: { '@id': `${useSiteUrl()}/#person` },
              areaServed: [
                { '@type': 'Country', name: 'Colombia' },
                { '@type': 'Place', name: 'Latinoamérica' }
              ],
              availableLanguage: 'es'
            }
          ]
        })
      }
    ]
  })
  const { homeCards: portfolioProjects } = await usePortfolio()
  const { about } = await useAbout()
</script>

<template>
  <div>
    <Main :content="about" />

    <Services />
    <ExperienceSection />
    <Section id="portfolio-background" class="gap-4 bg-brand-surface px-4 py-12 md:py-16">
      <div class="mx-auto w-full max-w-7xl">
        <PortfolioSection title="Portafolio" :projects="portfolioProjects" />
      </div>
    </Section>
    <ProcessSection />
    <About :content="about" compact />
  </div>
</template>
