<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import ClicksCard from '~/components/admin/analytics/ClicksCard.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'
  import AdminSkeleton from '~/components/admin/AdminSkeleton.vue'
  import { toAdminApiError } from '~/utils/adminApiError'
  import { listAllAdminPages } from '~/utils/admin/pagination'
  import { totalDue, formatUsd, type TeamMemberRecord } from '~/utils/admin/team'
  import type { ProjectRecord } from '~/utils/admin/projects'

  definePageMeta({ layout: 'admin' })
  useSeoMeta({ title: 'Resumen | Panel', robots: 'noindex, nofollow' })

  const leadsApi = useAdminLeads()
  const projectsApi = useAdminProjects()
  const teamApi = useAdminTeam()
  const testimonialApi = useAdminTestimonials()

  type MetricResult = { value: string; error: string }
  const metric = (key: string, load: () => Promise<string>) =>
    useLazyAsyncData<MetricResult>(`admin-overview-${key}`, async () => {
      try {
        return { value: await load(), error: '' }
      } catch (error) {
        return { value: '—', error: toAdminApiError(error).message }
      }
    })

  const openLeads = metric('leads', async () => {
    const statuses = ['nuevo', 'contactado', 'reunion', 'propuesta']
    const counts = await Promise.all(
      statuses.map(async status => (await leadsApi.list({ limit: 1, offset: 0, status })).total)
    )
    return String(counts.reduce((total, count) => total + count, 0))
  })

  const activeProjects = metric('active-projects', async () =>
    String((await projectsApi.listProjects({ limit: 1, offset: 0, status: 'en-curso' })).total)
  )

  const upcomingDeadlines = metric('deadlines', async () => {
    const projects = await listAllAdminPages<ProjectRecord>(query =>
      projectsApi.listProjects(query)
    )
    const now = Date.now()
    const count = projects.filter(project => {
      if (project.status === 'entregado' || !project.deadline) return false
      const deadline = new Date(`${project.deadline}T12:00:00`).getTime()
      const days = (deadline - now) / 86_400_000
      return days >= -1 && days <= 14
    }).length
    return String(count)
  })

  const pendingTestimonials = metric('testimonials', async () =>
    String((await testimonialApi.list({ limit: 1, offset: 0, status: 'respondida' })).total)
  )

  const dueToTeam = metric('team-due', async () => {
    const members = await listAllAdminPages<TeamMemberRecord>(query => teamApi.listMembers(query))
    return formatUsd(totalDue(members))
  })

  const stats = computed(() => [
    {
      label: 'Leads abiertos',
      to: '/admin/leads',
      data: openLeads.data.value,
      pending: openLeads.pending.value,
      refresh: openLeads.refresh
    },
    {
      label: 'Proyectos activos',
      to: '/admin/projects',
      data: activeProjects.data.value,
      pending: activeProjects.pending.value,
      refresh: activeProjects.refresh
    },
    {
      label: 'Deadlines en 14 días',
      to: '/admin/projects',
      data: upcomingDeadlines.data.value,
      pending: upcomingDeadlines.pending.value,
      refresh: upcomingDeadlines.refresh
    },
    {
      label: 'Testimonios por aprobar',
      to: '/admin/testimonials',
      data: pendingTestimonials.data.value,
      pending: pendingTestimonials.pending.value,
      refresh: pendingTestimonials.refresh
    },
    {
      label: 'Por pagar al equipo',
      to: '/admin/team',
      data: dueToTeam.data.value,
      pending: dueToTeam.pending.value,
      refresh: dueToTeam.refresh
    }
  ])

  // «Requiere tu atención»: solo lo que tiene algo pendiente; si no hay nada, un mensaje de que todo está al día.
  const { attention, refresh: refreshAttention } = useAdminAttention()
  onMounted(() => void refreshAttention(true))
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const toDo = computed(() => {
    const items: { text: string; to: string; icon: string }[] = []
    const current = attention.value
    if (current?.newLeads)
      items.push({
        text: `Responder ${plural(current.newLeads, 'lead nuevo', 'leads nuevos')}`,
        to: '/admin/leads',
        icon: 'mdi:account-search-outline'
      })
    if (current?.pendingTestimonials)
      items.push({
        text: `Aprobar ${plural(current.pendingTestimonials, 'testimonio', 'testimonios')}`,
        to: '/admin/testimonials',
        icon: 'mdi:message-star-outline'
      })
    if (current?.draftDocuments)
      items.push({
        text: `Revisar ${plural(current.draftDocuments, 'documento en borrador', 'documentos en borrador')}`,
        to: '/admin/documents',
        icon: 'mdi:file-document-edit-outline'
      })
    if (current && current.publishedOffers === 0)
      items.push({
        text: 'Publicar una oferta: Cómo cobro muestra servicios de respaldo sin precio',
        to: '/admin/offers',
        icon: 'mdi:tag-text-outline'
      })
    const deadlines = Number(upcomingDeadlines.data.value?.value)
    if (deadlines > 0)
      items.push({
        text: `${plural(deadlines, 'proyecto con deadline', 'proyectos con deadline')} en 14 días`,
        to: '/admin/projects',
        icon: 'mdi:calendar-clock-outline'
      })
    const due = dueToTeam.data.value?.value
    if (due && due !== '—' && !/^(US)?\$?\s*0([.,]0+)?$/.test(due.trim()))
      items.push({ text: `Pagar al equipo: ${due}`, to: '/admin/team', icon: 'mdi:cash-clock' })
    return items
  })
  const attentionReady = computed(() => attention.value !== null)
</script>

<template>
  <div>
    <AdminPageHeader
      title="Resumen"
      description="Indicadores actuales para que veas de un vistazo qué requiere tu atención. Cada dato se carga por separado."
    />

    <ul class="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5" aria-label="Indicadores">
      <li v-for="stat in stats" :key="stat.label" class="min-w-0">
        <NuxtLink
          :to="stat.to"
          class="block min-h-24 rounded-2xl border border-brand-border bg-brand-surface-card p-4 shadow-[0_8px_22px_var(--color-brand-shadow-card)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
          :aria-busy="stat.pending"
        >
          <AdminSkeleton
            v-if="stat.pending"
            :rows="1"
            height-class="h-8"
            :label="`Cargando ${stat.label.toLocaleLowerCase()}…`"
          />
          <template v-else>
            <p class="text-2xl font-semibold tabular-nums text-brand-ink">
              {{ stat.data?.value ?? '—' }}
            </p>
            <p class="mt-1 text-sm text-brand-muted">{{ stat.label }}</p>
          </template>
        </NuxtLink>
        <AdminNotice
          v-if="!stat.pending && stat.data?.error"
          tone="error"
          :message="stat.data.error"
          gap="top"
        >
          <AdminButton @click="stat.refresh()">Reintentar</AdminButton>
        </AdminNotice>
      </li>
    </ul>

    <section class="mt-6" aria-labelledby="attention-heading">
      <h2 id="attention-heading" class="text-lg font-semibold text-brand-ink">
        Requiere tu atención
      </h2>
      <AdminSkeleton
        v-if="!attentionReady"
        class="mt-4"
        :rows="2"
        height-class="h-12"
        label="Cargando lo pendiente…"
      />
      <p
        v-else-if="!toDo.length"
        class="mt-4 rounded-2xl border border-brand-border bg-brand-surface-card px-4 py-3 text-sm text-brand-muted"
      >
        Todo al día: no hay nada esperando una acción tuya.
      </p>
      <ul
        v-else
        class="mt-4 divide-y divide-brand-border rounded-2xl border border-brand-border bg-brand-surface-card"
      >
        <li v-for="item in toDo" :key="item.text">
          <NuxtLink
            :to="item.to"
            class="flex min-h-11 items-center gap-3 px-4 py-2 text-sm font-medium text-brand-ink transition hover:bg-brand-surface-soft focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue"
          >
            <Icon :name="item.icon" size="20" class="shrink-0 text-brand-blue" aria-hidden="true" />
            <span class="min-w-0 flex-1">{{ item.text }}</span>
            <Icon name="mdi:chevron-right" size="20" class="text-brand-muted" aria-hidden="true" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <ClicksCard />
  </div>
</template>
