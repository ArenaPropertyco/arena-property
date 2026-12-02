<script setup lang="ts">
import type { TipografiaDeMarca } from '#shared/content/manual-de-marca'

/**
 * Una muestra tipográfica: la etiqueta de la familia, un ejemplo grande puesto en
 * esa familia y su descripción. La familia sale del manifiesto y se aplica en línea
 * porque es justo el dato que se muestra.
 */
defineProps<{
  tipografia: TipografiaDeMarca
  etiqueta: string
  muestra: string
  descripcion: string
}>()
</script>

<template>
  <div
    class="space-y-2 border-b border-default py-8 first:pt-0 last:border-b-0"
    :data-test="`tipografia-${tipografia.id}`"
  >
    <span class="block font-mono text-xs uppercase tracking-widest text-success">{{ etiqueta }}</span>
    <p
      class="break-words leading-tight text-highlighted"
      :class="tipografia.id === 'titulares' ? 'text-5xl font-medium sm:text-7xl' : tipografia.id === 'texto' ? 'text-2xl font-medium sm:text-3xl' : 'text-lg sm:text-xl'"
      :style="{ fontFamily: tipografia.familia }"
    >
      {{ muestra }}
    </p>
    <p class="max-w-3xl font-mono text-xs text-muted">
      {{ descripcion }}
    </p>
  </div>
</template>
