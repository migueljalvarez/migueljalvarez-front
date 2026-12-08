<script setup lang="ts">
  import AdminButton from '~/components/admin/AdminButton.vue'
  import AdminNotice from '~/components/admin/AdminNotice.vue'
  import AdminPageHeader from '~/components/admin/AdminPageHeader.vue'

  definePageMeta({ layout: 'admin' })
  useSeoMeta({ title: 'Prueba de cámara | Panel', robots: 'noindex, nofollow' })

  // Prueba desechable: BarcodeDetector del navegador, sin servidor ni base de datos
  type Detector = { detect: (_source: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
  type DetectorClass = new (_options: { formats: string[] }) => Detector
  const STORAGE_KEY = 'admin:scan-test'

  const video = ref<HTMLVideoElement | null>(null)
  const codes = ref<string[]>([])
  const scanning = ref(false)
  const error = ref('')
  const copied = ref(false)
  let stream: MediaStream | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  onMounted(() => {
    // La cabecera que permite la cámara solo llega con carga completa de esta ruta
    const loaded = performance.getEntriesByType('navigation')[0]?.name
    if (loaded && new URL(loaded).pathname !== '/admin/scan') return location.reload()
    codes.value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  })
  onBeforeUnmount(stop)

  function save(next: string[]) {
    codes.value = next
    copied.value = false
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  async function start() {
    error.value = ''
    const Class = (window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector
    if (!Class) {
      error.value = 'Este navegador no lee códigos de barras. Prueba con Chrome en Android.'
      return
    }
    try {
      const detector = new Class({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] })
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      })
      video.value!.srcObject = stream
      await video.value!.play()
      scanning.value = true
      read(detector)
    } catch (cause) {
      stop()
      error.value = `No se pudo abrir la cámara (${(cause as Error).name}).`
    }
  }

  async function read(detector: Detector) {
    try {
      for (const { rawValue } of await detector.detect(video.value!)) {
        if (codes.value.includes(rawValue)) continue
        save([rawValue, ...codes.value])
        navigator.vibrate?.(100)
      }
    } catch (cause) {
      error.value = `No se pudo leer (${(cause as Error).name}).`
    }
    if (scanning.value) timer = setTimeout(() => read(detector), 250)
  }

  function stop() {
    scanning.value = false
    clearTimeout(timer)
    stream?.getTracks().forEach(track => track.stop())
    stream = null
  }

  async function copy() {
    await navigator.clipboard.writeText(codes.value.join('\n'))
    copied.value = true
  }
</script>

<template>
  <div>
    <AdminPageHeader
      title="Prueba de cámara"
      description="Lee códigos de barras y los guarda solo en este navegador. Carga la página con red; después puedes usar el modo avión sin recargar."
    />

    <AdminNotice v-if="error" tone="error" :message="error" />

    <video
      ref="video"
      muted
      playsinline
      class="mb-4 w-full max-w-md rounded-lg"
      :class="{ hidden: !scanning }"
    />

    <div class="mb-4 flex flex-wrap gap-2">
      <AdminButton v-if="!scanning" variant="primary" @click="start">Abrir cámara</AdminButton>
      <AdminButton v-else @click="stop">Detener</AdminButton>
      <AdminButton :disabled="!codes.length" @click="copy">
        {{ copied ? 'Copiado' : 'Copiar lista' }}
      </AdminButton>
      <AdminButton variant="danger" :disabled="!codes.length" @click="save([])">Vaciar</AdminButton>
    </div>

    <p class="mb-2 text-sm text-brand-muted" aria-live="polite">
      Códigos leídos: {{ codes.length }}
    </p>
    <ul class="font-mono text-base text-brand-ink select-all">
      <li v-for="code in codes" :key="code">{{ code }}</li>
    </ul>
  </div>
</template>
