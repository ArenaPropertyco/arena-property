<script setup lang="ts">
import type { LogoDeMarca } from '#shared/content/manual-de-marca'

/**
 * Un logotipo oficial sobre su escenario: fondo claro para las versiones de color y
 * negro, fondo oscuro para la blanca, que es donde se ve. Muestra el PNG (el mismo
 * que se descarga) y ofrece los dos formatos; el nombre y las etiquetas llegan ya
 * traducidos y la descarga la hace la página.
 */
const props = defineProps<{
  logo: LogoDeMarca
  nombre: string
  etiquetaSvg: string
  etiquetaPng: string
  /** El archivo que se está bajando, para marcar su botón como ocupado. */
  ocupado?: string | null
}>()

const emit = defineEmits<{ descargar: [string] }>()

const oscuro = computed(() => props.logo.tono === 'blanco')
const archivoDe = (url: string) => url.slice(url.lastIndexOf('/') + 1)
</script>

<template>
  <article
    class="flex flex-col overflow-hidden rounded-2xl border border-default bg-default"
    :data-test="`logo-${logo.id}`"
  >
    <div
      class="flex min-h-48 items-center justify-center p-6"
      :class="oscuro ? 'bg-ink-950' : 'bg-arena-100'"
    >
      <img
        :src="logo.png"
        :width="logo.ancho"
        :height="logo.alto"
        :alt="nombre"
        class="max-h-36 w-auto max-w-full object-contain"
        loading="lazy"
      >
    </div>
    <div class="flex flex-wrap items-center justify-between gap-3 p-4">
      <h3 class="text-sm font-medium text-highlighted">
        {{ nombre }}
      </h3>
      <div class="flex gap-2">
        <UButton
          size="xs"
          color="neutral"
          variant="outline"
          icon="i-lucide-file-code-2"
          :label="etiquetaSvg"
          :loading="ocupado === archivoDe(logo.svg)"
          :data-test="`descargar-${logo.id}-svg`"
          @click="emit('descargar', logo.svg)"
        />
        <UButton
          size="xs"
          color="neutral"
          variant="outline"
          icon="i-lucide-image"
          :label="etiquetaPng"
          :loading="ocupado === archivoDe(logo.png)"
          :data-test="`descargar-${logo.id}-png`"
          @click="emit('descargar', logo.png)"
        />
      </div>
    </div>
  </article>
</template>
