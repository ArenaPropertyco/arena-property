<script setup lang="ts">
import type { ImagenDelManual } from '#shared/content/manual-de-marca'

/**
 * Una imagen de ambiente del manual, con su descarga en PNG. Son fotografías
 * generadas, no vectores: por eso solo se ofrecen en PNG. Si el archivo aún no
 * existe se muestra el recuadro vacío en lugar de una imagen rota.
 */
const props = defineProps<{
  imagen: ImagenDelManual
  etiqueta: string
  etiquetaPng: string
  ocupado?: string | null
}>()

const emit = defineEmits<{ descargar: [string] }>()

const fallida = ref(false)
const archivo = computed(() => props.imagen.png.slice(props.imagen.png.lastIndexOf('/') + 1))
</script>

<template>
  <figure
    class="flex flex-col overflow-hidden rounded-2xl border border-default bg-default"
    :data-test="`imagen-${imagen.id}`"
  >
    <div class="aspect-video bg-ink-950">
      <img
        v-if="!fallida"
        :src="imagen.png"
        :alt="etiqueta"
        class="size-full object-cover"
        loading="lazy"
        @error="fallida = true"
      >
    </div>
    <figcaption class="flex flex-wrap items-center justify-between gap-3 p-4">
      <span class="text-sm font-medium text-highlighted">{{ etiqueta }}</span>
      <UButton
        size="xs"
        color="neutral"
        variant="outline"
        icon="i-lucide-image"
        :label="etiquetaPng"
        :loading="ocupado === archivo"
        :disabled="fallida"
        :data-test="`descargar-imagen-${imagen.id}`"
        @click="emit('descargar', imagen.png)"
      />
    </figcaption>
  </figure>
</template>
